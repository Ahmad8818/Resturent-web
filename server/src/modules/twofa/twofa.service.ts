import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import AppError from '../../utils/AppError';

export class TwoFactorService {
    /**
     * Generate TOTP secret and backup codes
     * Returns QR code for scanning with authenticator apps
     */
    static async generateSecret(
        email: string,
        appName: string = 'Restaurant Management System'
    ): Promise<{
        secret: string;
        qrCode: string;
        backupCodes: string[];
    }> {
        try {
            // Generate secret
            const secret = speakeasy.generateSecret({
                name: `${appName} (${email})`,
                issuer: appName,
                length: 32,
            });

            if (!secret.base32) {
                throw new Error('Failed to generate base32 secret');
            }

            // Generate QR code
            const qrCode = await QRCode.toDataURL(secret.otpauth_url || '');

            // Generate backup codes (10 random codes)
            const backupCodes = this.generateBackupCodes(10);

            return {
                secret: secret.base32,
                qrCode,
                backupCodes,
            };
        } catch (error) {
            throw new AppError(
                `Failed to generate 2FA secret: ${error instanceof Error ? error.message : 'Unknown error'}`,
                500
            );
        }
    }

    /**
     * Verify TOTP token (time-based one-time password)
     */
    static verifyToken(secret: string, token: string, window: number = 2): boolean {
        try {
            const isValid = speakeasy.totp.verify({
                secret,
                encoding: 'base32',
                token,
                window, // Allow 2 time windows (past and future) for time sync issues
            });

            return !!isValid;
        } catch (error) {
            console.error('TOTP verification error:', error);
            return false;
        }
    }

    /**
     * Verify backup code
     * Returns true if valid, and the remaining codes
     */
    static verifyBackupCode(
        backupCodes: string[],
        code: string
    ): { valid: boolean; remainingCodes: string[] } {
        const index = backupCodes.indexOf(code);

        if (index === -1) {
            return {
                valid: false,
                remainingCodes: backupCodes,
            };
        }

        // Remove used code
        const remaining = backupCodes.filter((_, i) => i !== index);

        return {
            valid: true,
            remainingCodes: remaining,
        };
    }

    /**
     * Generate random backup codes
     */
    private static generateBackupCodes(count: number): string[] {
        const codes: string[] = [];
        for (let i = 0; i < count; i++) {
            // Generate 8-character alphanumeric codes
            const code = Math.random()
                .toString(36)
                .substring(2, 10)
                .toUpperCase();
            codes.push(code);
        }
        return codes;
    }

    /**
     * Validate backup codes format (should be 10 codes)
     */
    static validateBackupCodes(codes: string[]): boolean {
        return (
            Array.isArray(codes) &&
            codes.length > 0 &&
            codes.every((code) => typeof code === 'string' && code.length > 0)
        );
    }
}

export default TwoFactorService;
