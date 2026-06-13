import { Router } from 'express';
import * as twoFactorController from './twofa.controller';
import protect from '../../middleware/protect';

const router = Router();

/**
 * ═══════════════════════════════════════════════════════════════
 * 2FA ENDPOINTS (All require authentication)
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * GET /api/auth/2fa/status
 * Get current 2FA status
 */
router.get('/status', protect, twoFactorController.getTwoFactorStatus);

/**
 * POST /api/auth/2fa/setup
 * Step 1: Generate 2FA secret and QR code
 * Returns: { qrCode, backupCodes, secret }
 */
router.post('/setup', protect, twoFactorController.setupTwoFactor);

/**
 * POST /api/auth/2fa/verify-setup
 * Step 2: Verify TOTP token and save secret
 * Body: { secret, token, backupCodes }
 */
router.post(
    '/verify-setup',
    protect,
    twoFactorController.verifyTwoFactorSetup
);

/**
 * POST /api/auth/2fa/verify-token
 * During login: Verify TOTP token or backup code
 * Body: { token } or { backupCode }
 */
router.post(
    '/verify-token',
    protect,
    twoFactorController.verifyTwoFactorToken
);

/**
 * POST /api/auth/2fa/disable
 * Disable 2FA (requires password confirmation)
 * Body: { password }
 */
router.post(
    '/disable',
    protect,
    twoFactorController.disableTwoFactor
);

export default router;
