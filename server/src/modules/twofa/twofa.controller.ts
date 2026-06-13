import { Request, Response, NextFunction } from 'express';
import TwoFactorService from './twofa.service';
import UserModel from '../../models/User';
import AppError from '../../utils/AppError';
import asyncHandler from '../../utils/asyncHandler';

/**
 * Setup 2FA - Step 1: Generate secret and QR code
 * POST /api/auth/2fa/setup
 */
export const setupTwoFactor = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        const user = await UserModel.findById(userId).lean();
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        // Generate secret and backup codes
        const { secret, qrCode, backupCodes } = await TwoFactorService.generateSecret(
            user.email
        );

        // Return QR code and backup codes to user
        // NOTE: Secret is NOT stored yet - user must verify with TOTP first
        res.status(200).json({
            status: 'success',
            message: '2FA setup initiated',
            data: {
                qrCode, // Scan this with authenticator app
                backupCodes, // Save these in safe place
                secret, // Temporary - user should NOT see this normally
            },
            note: 'Scan QR code with authenticator app (Google Authenticator, Authy, Microsoft Authenticator), then verify',
        });
    }
);

/**
 * Verify 2FA setup - Step 2: Verify TOTP token
 * POST /api/auth/2fa/verify-setup
 * Body: { secret, token, backupCodes }
 */
export const verifyTwoFactorSetup = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;
        const { secret, token, backupCodes } = req.body;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        if (!secret || !token || !backupCodes) {
            return next(new AppError('Missing required fields: secret, token, backupCodes', 400));
        }

        // Validate TOTP token
        const isValidToken = TwoFactorService.verifyToken(secret, token);
        if (!isValidToken) {
            return next(new AppError('Invalid TOTP token', 400));
        }

        // Validate backup codes
        const isValidCodes = TwoFactorService.validateBackupCodes(backupCodes);
        if (!isValidCodes) {
            return next(new AppError('Invalid backup codes', 400));
        }

        // Store secret and backup codes in user document
        await UserModel.findByIdAndUpdate(
            userId,
            {
                twoFactorSecret: secret,
                twoFactorBackupCodes: backupCodes,
                twoFactorEnabled: true,
            },
            { new: true }
        );

        res.status(200).json({
            status: 'success',
            message: '2FA enabled successfully',
            data: {
                twoFactorEnabled: true,
                backupCodesStored: backupCodes.length,
            },
        });
    }
);

/**
 * Verify TOTP during login
 * POST /api/auth/2fa/verify-token
 * Body: { token } or { backupCode }
 */
export const verifyTwoFactorToken = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;
        const { token, backupCode } = req.body;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        const user = await UserModel.findById(userId).select(
            'twoFactorSecret twoFactorBackupCodes'
        );

        if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
            return next(new AppError('2FA not enabled for this user', 400));
        }

        let isValid = false;

        // Check TOTP token first
        if (token) {
            isValid = TwoFactorService.verifyToken(user.twoFactorSecret, token);
        }
        // Check backup code if TOTP fails
        else if (backupCode && user.twoFactorBackupCodes) {
            const { valid, remainingCodes } = TwoFactorService.verifyBackupCode(
                user.twoFactorBackupCodes,
                backupCode
            );

            if (valid) {
                // Update remaining backup codes
                await UserModel.findByIdAndUpdate(userId, {
                    twoFactorBackupCodes: remainingCodes,
                });
                isValid = true;
            }
        }

        if (!isValid) {
            return next(new AppError('Invalid 2FA token or backup code', 400));
        }

        // Attach 2FA verified flag to request
        (req as any).twoFactorVerified = true;

        res.status(200).json({
            status: 'success',
            message: '2FA verification successful',
            twoFactorVerified: true,
        });
    }
);

/**
 * Disable 2FA
 * POST /api/auth/2fa/disable
 * Body: { password } (require password confirmation)
 */
export const disableTwoFactor = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;
        const { password } = req.body;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        if (!password) {
            return next(new AppError('Password required to disable 2FA', 400));
        }

        const user = await UserModel.findById(userId).select('+password');
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return next(new AppError('Invalid password', 401));
        }

        // Disable 2FA
        await UserModel.findByIdAndUpdate(userId, {
            twoFactorEnabled: false,
            twoFactorSecret: null,
            twoFactorBackupCodes: [],
        });

        res.status(200).json({
            status: 'success',
            message: '2FA disabled successfully',
            twoFactorEnabled: false,
        });
    }
);

/**
 * Get 2FA status
 * GET /api/auth/2fa/status
 */
export const getTwoFactorStatus = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        const user = await UserModel.findById(userId).select(
            'twoFactorEnabled twoFactorBackupCodes'
        );

        if (!user) {
            return next(new AppError('User not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: {
                twoFactorEnabled: user.twoFactorEnabled,
                backupCodesRemaining: user.twoFactorBackupCodes?.length || 0,
            },
        });
    }
);

export default {
    setupTwoFactor,
    verifyTwoFactorSetup,
    verifyTwoFactorToken,
    disableTwoFactor,
    getTwoFactorStatus,
};
