import { createHmac, randomInt, randomBytes, timingSafeEqual } from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import UserModel, { hashPassword, type IUser } from '../models/User';
import { requireActiveEmployment, requireStaffPanelAccess, staffAccessDenied } from '../utils/authorizationScope';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/generateToken';
import { sendEmail, verifyEmailTemplate, forgotPasswordTemplate } from '../utils/email';
import { uploadImage, deleteImage } from '../services/cloudinaryService';
import { getAuth } from '../config/firebase';

// ─── Constants ────────────────────────────────────────────────────────────────
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 30 * 60 * 1000; // 30 minutes

// ─── Cookie Options ────────────────────────────────────────────────────────────
// 'lax' protects against CSRF for same-site requests while still working for
// normal navigation. Use 'none' only if API and frontend are on different domains.
const accessCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 15 * 60 * 1000, // 15 minutes
};

const refreshCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// ─── Helper: clear auth cookies ───────────────────────────────────────────────
const clearAuthCookies = (res: Response) => {
    res.clearCookie('accessToken', accessCookieOptions);
    res.clearCookie('refreshToken', refreshCookieOptions);
};

// ─── POST /api/auth/register ───────────────────────────────────────────────────
export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return next(new AppError('Please provide name, email, and password.', 400));
    }

    const existing = await UserModel.findOne({ email });
    if (existing) return next(new AppError('An account with this email already exists.', 409));

    const otp = String(randomInt(100000, 1000000));

    const user = await UserModel.create({
        name,
        email,
        password,
        otp,
        otpPurpose: 'verify',
        otpExpires: Date.now() + 10 * 60 * 1000, // 10 min
    });

    await sendEmail({
        to: email,
        subject: 'Verify your email – Restaurant App',
        html: verifyEmailTemplate(name, otp),
    });

    res.status(201).json({
        success: true,
        message: 'Registered successfully! Please check your email to verify your account.',
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        },
    });
});

// ─── POST /api/auth/verify-email ──────────────────────────────────────────────
export const verifyEmail = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp } = req.body;
    const verified = await UserModel.findOneAndUpdate({
        email, verify_email: false, otp, otpPurpose: 'verify', otpExpires: { $gt: new Date() },
    }, { $set: { verify_email: true, otp: null, otpExpires: null, refresh_token: '' }, $unset: { otpPurpose: 1 } });
    if (!verified) return next(new AppError('Invalid or expired OTP.', 400));

    res.status(200).json({
        success: true,
        message: 'Email verified successfully.',
        data: null,
    });
});

export const resendVerification = asyncHandler(async (req, res) => {
    const otp = String(randomInt(100000, 1000000));
    const user = await UserModel.findOneAndUpdate({ email: req.body.email, verify_email: false, status: 'Active' },
        { $set: { otp, otpPurpose: 'verify', otpExpires: new Date(Date.now() + 10 * 60_000) } });
    if (user) await sendEmail({ to: user.email, subject: 'Verify your email – Restaurant App',
        html: verifyEmailTemplate(user.name, otp) });
    res.json({ success: true, message: 'If this account needs verification, a code has been sent.', data: null });
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppError('Please provide email and password.', 400));
    }

    const user = await UserModel.findOne({ email }).select('+password');
    if (!user) return next(new AppError('Invalid email or password.', 401));

    const staffPortal = req.body.portal === 'staff';
    if (!staffPortal && user.status !== 'Active') return next(new AppError('Account unavailable.', 401));
    if (!staffPortal && !user.verify_email) return next(new AppError('Please verify your email before logging in.', 401));

    // ─── Account lockout check ─────────────────────────────────────────────
    if (user.lockUntil && user.lockUntil > new Date()) {
        const minutesLeft = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
        return next(
            new AppError(
                `Account temporarily locked due to too many failed attempts. Try again in ${minutesLeft} minute(s).`,
                423
            )
        );
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
        // ─── Track failed attempts ─────────────────────────────────────────
        const attempts = (user.failedLoginAttempts || 0) + 1;
        const updateData: { failedLoginAttempts: number; lockUntil?: Date } = { failedLoginAttempts: attempts };

        if (attempts >= MAX_FAILED_ATTEMPTS) {
            updateData.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
            updateData.failedLoginAttempts = 0; // reset counter after locking
            await UserModel.findByIdAndUpdate(user._id, updateData);
            return next(
                new AppError(
                    `Account locked for 30 minutes after ${MAX_FAILED_ATTEMPTS} failed attempts.`,
                    423
                )
            );
        }

        await UserModel.findByIdAndUpdate(user._id, updateData);
        return next(new AppError('Invalid email or password.', 401));
    }

    if (staffPortal) {
        await requireStaffPanelAccess(user);
        if (!user.verify_email) return sendStaffLoginCode(user, res);
    } else {
        await requireActiveEmployment(user);
    }
    await finishPasswordLogin(user, res);
});

function credentialMatch(user: IUser) {
    return { _id: user._id, email: user.email, password: user.password, role: user.role,
        restaurantId: user.restaurantId ?? null, branchId: user.branchId ?? null, status: 'Active',
        sessionVersion: user.sessionVersion || { $in: [null, 0] } };
}

function staffChallenge(user: IUser) {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is required for staff verification.');
    return createHmac('sha256', secret).update(JSON.stringify(['staff-login', user._id, user.email,
        user.password, user.sessionVersion ?? 0, user.otp, user.otpExpires])).digest('hex');
}

async function sendStaffLoginCode(user: IUser, res: Response, resend = false) {
    const otp = String(randomInt(100000, 1000000));
    const issued = await UserModel.findOneAndUpdate({
        ...credentialMatch(user), verify_email: { $ne: true },
        ...(resend && { otpPurpose: 'staff-login', otp: user.otp, otpExpires: user.otpExpires }),
    }, { $set: { otpPurpose: 'staff-login', otp, otpExpires: new Date(Date.now() + 10 * 60_000) } },
    { new: true }).select('+password');
    if (!issued) throw new AppError('Account changed. Please sign in again.', 409);
    await sendEmail({ to: issued.email, subject: 'Verify your staff sign-in', html: verifyEmailTemplate(issued.name, otp) });
    res.status(resend ? 200 : 401).json({ success: resend, code: 'STAFF_EMAIL_VERIFICATION_REQUIRED',
        message: 'Enter the verification code sent to your email.', data: { challenge: staffChallenge(issued) } });
}

async function pendingStaffLogin(email: string, challenge: string) {
    const user = await UserModel.findOne({ email, otpPurpose: 'staff-login', verify_email: { $ne: true },
        otpExpires: { $gt: new Date() } }).select('+password');
    if (!user || !timingSafeEqual(Buffer.from(challenge, 'hex'), Buffer.from(staffChallenge(user), 'hex'))) {
        throw new AppError('Verification expired or replaced. Please sign in again.', 400);
    }
    await requireStaffPanelAccess(user);
    return user;
}

export const resendStaffLoginCode = asyncHandler(async (req, res) => {
    const user = await pendingStaffLogin(req.body.email, req.body.challenge);
    await sendStaffLoginCode(user, res, true);
});

export const verifyStaffLogin = asyncHandler(async (req, res) => {
    const user = await pendingStaffLogin(req.body.email, req.body.challenge);
    if (user.otp !== req.body.otp) throw new AppError('Invalid verification code.', 400);
    await finishPasswordLogin(user, res, true);
});

async function finishPasswordLogin(user: IUser, res: Response, verifying = false) {
    const refreshToken = generateRefreshToken(user._id.toString());

    const kitchenRoles = ['kitchen', 'chef'];
    const updateOnLogin = {
        last_login_date: new Date(),
        refresh_token: refreshToken,
        failedLoginAttempts: 0,
        lockUntil: null,
        ...(kitchenRoles.includes(user.role) && { onDuty: true }),
        ...(verifying && { verify_email: true, otp: null, otpExpires: null }),
    };
    const session = await UserModel.findOneAndUpdate({ ...credentialMatch(user),
        ...(verifying ? { verify_email: { $ne: true }, otpPurpose: 'staff-login', otp: user.otp,
            otpExpires: { $eq: user.otpExpires, $gt: new Date() } } : { verify_email: true }),
    }, { $set: updateOnLogin, ...(verifying && { $unset: { otpPurpose: 1 }, $inc: { sessionVersion: 1 } }) }, { new: true });
    if (!session) throw new AppError('Account changed. Please sign in again.', 401);
    const accessToken = generateAccessToken(session._id, session.role, session.restaurantId, session.branchId, session.sessionVersion);

    res.cookie('accessToken', accessToken, accessCookieOptions);
    res.cookie('refreshToken', refreshToken, refreshCookieOptions);

    res.status(200).json({
        success: true,
        message: 'Logged in successfully.',
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                restaurantId: user.restaurantId, branchId: user.branchId, managerScope: user.managerScope,
                status: session.status, verify_email: session.verify_email,
                avatar: user.avatar,
                onDuty: user.role === 'kitchen' || user.role === 'chef' ? true : user.onDuty,
            },
            accessToken,
        },
    });
}

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
export const logout = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (userId) {
        const updateOnLogout: Record<string, any> = { refresh_token: '' };
        const kitchenRoles = ['kitchen', 'chef'];
        if (req.user && kitchenRoles.includes(req.user.role)) {
            updateOnLogout.onDuty = false;
        }
        await UserModel.findByIdAndUpdate(userId, { $set: updateOnLogout, $inc: { sessionVersion: 1 } });
    }

    clearAuthCookies(res);

    res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
        data: null,
    });
});

// ─── POST /api/auth/forgot-password ───────────────────────────────────────────
export const forgotPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;
    const user = await UserModel.findOne({ email });

    // Always respond with 200 to prevent email enumeration
    if (!user) {
        return res.status(200).json({
            success: true,
            message: 'If an account exists for this email, you will receive a reset OTP.',
            data: null,
        });
    }

    const otp = String(randomInt(100000, 1000000));
    user.otpPurpose = 'reset';
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await sendEmail({
        to: email,
        subject: 'Password Reset OTP – Restaurant App',
        html: forgotPasswordTemplate(user.name, otp),
    });

    res.status(200).json({
        success: true,
        message: 'If an account exists for this email, you will receive a reset OTP.',
        data: null,
    });
});

// ─── POST /api/auth/reset-password ────────────────────────────────────────────
export const resetPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp, newPassword } = req.body;

    const match = { email, status: 'Active', otpPurpose: 'reset', otp };
    const candidate = await UserModel.exists({ ...match, otpExpires: { $gt: new Date() } });
    if (!candidate) return next(new AppError('Invalid or expired OTP.', 400));

    const password = await hashPassword(newPassword);
    const reset = await UserModel.updateOne({ ...match, _id: candidate._id, otpExpires: { $gt: new Date() } }, {
        $set: { password, verify_email: true, otp: null, otpExpires: null, refresh_token: '', failedLoginAttempts: 0, lockUntil: null },
        $unset: { otpPurpose: 1, googleLinkChallenge: 1 },
        $inc: { sessionVersion: 1 },
    });
    if (!reset.matchedCount) return next(new AppError('Invalid or expired OTP.', 400));

    // Clear cookies on the current device too
    clearAuthCookies(res);

    res.status(200).json({
        success: true,
        message: 'Password reset successfully. Please log in again.',
        data: null,
    });
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
export const getMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserModel.findById(req.user?._id).select('-password -otp -otpExpires -refresh_token');
    res.status(200).json({
        success: true,
        message: 'Profile fetched successfully.',
        data: user,
    });
});

// ─── PATCH /api/auth/update-profile ───────────────────────────────────────────
export const updateProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, phone, address } = req.body;

    // Disallow password changes via this route
    if (req.body.password) {
        return next(new AppError('This route is not for password updates. Use /reset-password.', 400));
    }

    const updated = await UserModel.findByIdAndUpdate(
        req.user?._id,
        { name, phone, address },
        { new: true, runValidators: true },
    ).select('-password -otp -otpExpires -refresh_token');

    res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        data: updated,
    });
});

// ─── PATCH /api/auth/update-avatar ────────────────────────────────────────────
export const updateAvatar = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) return next(new AppError('Please upload an image file.', 400));

    const user = await UserModel.findById(req.user?._id);
    if (!user) return next(new AppError('User not found.', 404));

    // Delete old avatar from Cloudinary if it exists
    if (user.avatar?.public_id) {
        await deleteImage(user.avatar.public_id);
    }

    const uploadResult = await uploadImage(req.file.buffer, 'restaurant/avatars');
    user.avatar = uploadResult;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: 'Avatar updated successfully.',
        data: { avatar: uploadResult.url },
    });
});

// ─── POST /api/auth/google ─────────────────────────────────────────────────────
function googleCodeDigest(email: string, subject: string, otp: string) {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is required for Google sign-in.');
    return createHmac('sha256', secret).update(JSON.stringify(['google-link', email, subject, otp])).digest('hex');
}

export const googleAuth = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { idToken, otp } = req.body;

    let decodedToken;
    try {
        decodedToken = await getAuth().verifyIdToken(idToken);
    } catch (error) {
        console.error('[GoogleAuth] Token verification failed:', error instanceof Error ? error.message : error);
        return next(new AppError('Invalid or expired Google token. Please try again.', 401));
    }

    const { name, picture, firebase } = decodedToken;
    const email = decodedToken.email?.trim().toLowerCase();
    const subject: unknown = firebase?.identities?.['google.com']?.[0];
    if (firebase?.sign_in_provider !== 'google.com' || typeof subject !== 'string' || !subject ||
        decodedToken.email_verified !== true || !email) {
        return next(new AppError('A verified Google sign-in is required.', 401));
    }

    const googleOwnsMailbox = email.endsWith('@gmail.com') || email.endsWith('@googlemail.com');
    const findAccount = () => UserModel.findOne({ email }).select('+googleSubject +googleLinkChallenge');
    let account = await findAccount();
    if (req.body.portal === 'staff') {
        if (!account) throw staffAccessDenied();
        await requireStaffPanelAccess(account);
    } else if (account) {
        await requireActiveEmployment(account);
    }
    if (!account) {
        const displayName = String(name || email.split('@')[0]).trim().slice(0, 60);
        try {
            account = await UserModel.create({
                name: displayName.length >= 2 ? displayName : 'Google user', email,
                password: randomBytes(32).toString('hex'),
                avatar: { url: picture || '', public_id: '' },
                verify_email: googleOwnsMailbox, signUpWithGoogle: googleOwnsMailbox,
                ...(googleOwnsMailbox && { googleSubject: subject }),
            });
        } catch (error) {
            // A registration or another Google sign-in may have won the unique email insert.
            if (!(error instanceof Error && 'code' in error && error.code === 11000)) throw error;
            account = await findAccount();
        }
    }
    if (!account || account.status !== 'Active' || (account.googleSubject && account.googleSubject !== subject)) {
        return next(new AppError('Account unavailable for this Google sign-in.', 401));
    }

    const match = {
        _id: account._id, email, role: account.role, status: 'Active',
        sessionVersion: account.sessionVersion || { $in: [null, 0] },
        googleSubject: account.googleSubject ?? null,
        verify_email: account.verify_email ? true : { $ne: true },
    };
    const needsCode = !account.googleSubject && !googleOwnsMailbox;
    if (needsCode && !otp) {
        const code = String(randomInt(100000, 1000000));
        const challenge = { digest: googleCodeDigest(email, subject, code), expiresAt: new Date(Date.now() + 10 * 60_000) };
        const saved = await UserModel.updateOne(match, { $set: { googleLinkChallenge: challenge } });
        if (!saved.matchedCount) return next(new AppError('Account changed. Please sign in again.', 409));
        await sendEmail({
            to: email, subject: 'Confirm your Google sign-in',
            html: `<p>Enter this code to link Google to your Restaurant App account: <strong>${code}</strong>.
                It expires in 10 minutes. If you did not request this, ignore this email.</p>`,
        });
        return next(new AppError('Enter the code sent to your email to link Google.', 409, 'GOOGLE_LINK_CODE_REQUIRED'));
    }
    const digest = needsCode ? googleCodeDigest(email, subject, otp) : undefined;
    const challenge = account.googleLinkChallenge;
    if (needsCode && (!challenge || challenge.digest !== digest || challenge.expiresAt <= new Date())) {
        return next(new AppError('Invalid or expired Google sign-in code.', 400));
    }

    // A password chosen before mailbox ownership was proven must never become usable by linking.
    const replacementPassword = !account.verify_email ? await hashPassword(randomBytes(32).toString('hex')) : undefined;
    const refreshToken = generateRefreshToken(account._id);
    const user = await UserModel.findOneAndUpdate({
        ...match,
        ...(needsCode && {
            'googleLinkChallenge.digest': digest,
            'googleLinkChallenge.expiresAt': { $gt: new Date() },
        }),
    }, {
        $set: {
            googleSubject: subject, signUpWithGoogle: true, verify_email: true, refresh_token: refreshToken,
            failedLoginAttempts: 0, lockUntil: null, last_login_date: new Date(),
            ...(!account.avatar?.url && picture && { avatar: { url: picture, public_id: '' } }),
            ...(replacementPassword && { password: replacementPassword, otp: null, otpExpires: null }),
        },
        $unset: { googleLinkChallenge: 1, ...(replacementPassword && { otpPurpose: 1 }) },
        ...(replacementPassword && { $inc: { sessionVersion: 1 } }),
    }, { new: true });
    if (!user) return next(new AppError('Account changed. Please sign in again.', 409));
    const accessToken = generateAccessToken(user._id, user.role, user.restaurantId, user.branchId, user.sessionVersion);

    res.cookie('accessToken', accessToken, accessCookieOptions);
    res.cookie('refreshToken', refreshToken, refreshCookieOptions);

    res.status(200).json({
        success: true,
        message: 'Logged in with Google successfully.',
        data: {
            user: { _id: user._id, name: user.name, email: user.email, role: user.role, restaurantId: user.restaurantId, branchId: user.branchId, managerScope: user.managerScope, avatar: user.avatar, status: user.status, verify_email: user.verify_email },
            accessToken,
        },
    });
});

// ─── POST /api/auth/refresh-token ─────────────────────────────────────────────
export const refreshToken = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) return next(new AppError('No refresh token provided.', 401));

    let decoded;
    try {
        // Use the dedicated refresh-token verifier (separate secret)
        decoded = verifyRefreshToken(token);
    } catch (error) {
        console.error('[RefreshToken] Token verification failed:', error instanceof Error ? error.message : error);
        return next(new AppError('Invalid or expired refresh token. Please log in again.', 401));
    }

    const user = await UserModel.findById(decoded.id).select('-password -otp -otpExpires');
    if (!user) return next(new AppError('User not found.', 404));

    // Verify the refresh token matches what's stored in database (prevents token replay attacks)
    if (user.refresh_token !== token) {
        return next(new AppError('Invalid refresh token. Please log in again.', 401));
    }
    if (req.body?.portal === 'staff') await requireStaffPanelAccess(user);
    else await requireActiveEmployment(user);
    if (user.status !== 'Active' || !user.verify_email) return next(new AppError('Account unavailable.', 401));
    const bearerRefresh = req.body?.accessTokenTransport === 'bearer';
    if (bearerRefresh && req.body?.expectedUserId !== user._id.toString()) {
        return next(new AppError('The active account changed. Please sign in again.', 409));
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(
        user._id.toString(),
        user.role,
        user.restaurantId,
        user.branchId, user.sessionVersion
    );

    if (!bearerRefresh) res.cookie('accessToken', newAccessToken, accessCookieOptions);

    res.status(200).json({
        success: true,
        message: 'Token refreshed successfully.',
        data: {
            accessToken: newAccessToken,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                restaurantId: user.restaurantId, branchId: user.branchId, managerScope: user.managerScope,
                avatar: user.avatar,
                onDuty: user.onDuty,
            }
        },
    });
});

// ─── PATCH /api/auth/toggle-duty ──────────────────────────────────────────────
export const toggleDuty = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const user = await UserModel.findById(req.user?._id);
    if (!user) return next(new AppError('User not found.', 404));

    const allowedRoles = ['kitchen', 'chef'];
    if (!allowedRoles.includes(user.role)) {
        return next(new AppError('Only kitchen/chef staff can toggle duty status.', 403));
    }

    user.onDuty = !user.onDuty;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: `You are now ${user.onDuty ? 'On Duty 🟢' : 'Off Duty 🔴'}.`,
        data: { onDuty: user.onDuty },
    });
});
