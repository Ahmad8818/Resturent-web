import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';

/**
 * Enhanced JWT Payload with full tenant + role context
 * This ensures every request has access to user's role and branch/restaurant context
 * without requiring additional database lookups in middleware
 */
export interface TokenPayload {
    id: string;
    role: 'user' | 'admin' | 'manager' | 'kitchen' | 'chef' | 'delivery' | 'waiter';
    restaurantId?: string; // Required for admin/manager/staff roles
    branchId?: string; // Required for all staff-related roles
    [key: string]: any;
}

/**
 * Generate Access Token with full user context
 * Payload includes: id, role, restaurantId, branchId
 */
export const generateAccessToken = (
    userId: string | Types.ObjectId,
    role: string = 'user',
    restaurantId?: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
): string => {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
    
    if (!secret) throw new Error('JWT_SECRET is not defined');
    
    const payload: TokenPayload = {
        id: userId.toString(),
        role: role as TokenPayload['role'],
        ...(restaurantId && { restaurantId: restaurantId.toString() }),
        ...(branchId && { branchId: branchId.toString() }),
    };
    
    return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
};

/**
 * Generate Refresh Token with minimal payload
 * Only includes id for security (refresh tokens should be minimal)
 */
export const generateRefreshToken = (userId: string | Types.ObjectId): string => {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
    
    if (!secret) throw new Error('JWT_SECRET is not defined');
    
    return jwt.sign({ id: userId.toString() } as TokenPayload, secret, { expiresIn } as jwt.SignOptions);
};

/**
 * Verify and decode JWT token
 * Returns the full payload with role and context
 */
export const verifyToken = (token: string): TokenPayload => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not defined');
    return jwt.verify(token, secret) as TokenPayload;
};
