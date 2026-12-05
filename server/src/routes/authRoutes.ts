import { Router } from 'express';
import {
    register, verifyEmail, resendVerification, login, logout,
    forgotPassword, resetPassword,
    getMe, updateProfile, updateAvatar,
    googleAuth, refreshToken, toggleDuty, verifyStaffLogin, resendStaffLoginCode,
} from '../controllers/authController';
import protect from '../middleware/protect';
import { authenticateOwnerDirectory } from '../middleware/auth.middleware';
import { requireStaffPanelRole } from '../utils/authorizationScope';
import upload from '../middleware/multer';
import { authLimiter, googleLimiter, resetLimiter, staffVerificationLimiter } from '../middleware/rateLimiter';

import {
    registerSchema, loginSchema, verifyEmailSchema,
    forgotPasswordSchema, resetPasswordSchema, googleLoginSchema,
    updateProfileSchema, staffChallengeSchema, staffVerificationSchema,
} from '../schemas/authSchemas';
import validate from '../middleware/validate';

const router = Router();

// ─── Public routes ────────────────────────────────────────────────────────────
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/resend-verification', authLimiter, validate(forgotPasswordSchema), resendVerification);
router.post('/verify-email', authLimiter, validate(verifyEmailSchema), verifyEmail);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/staff/verify-email', staffVerificationLimiter, validate(staffVerificationSchema), verifyStaffLogin);
router.post('/staff/resend-verification', staffVerificationLimiter, validate(staffChallengeSchema), resendStaffLoginCode);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', resetLimiter, validate(resetPasswordSchema), resetPassword);
router.post('/google', googleLimiter, validate(googleLoginSchema), googleAuth);
router.post('/refresh-token', refreshToken);

// ─── Protected routes ─────────────────────────────────────────────────────────
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.get('/staff/me', authenticateOwnerDirectory, (req, _res, next) => {
    requireStaffPanelRole(req.user!);
    next();
}, getMe);
router.patch('/update-profile', protect, validate(updateProfileSchema), updateProfile);
router.patch('/update-avatar', protect, upload.single('avatar'), updateAvatar);
router.patch('/toggle-duty', protect, toggleDuty);

export default router;
