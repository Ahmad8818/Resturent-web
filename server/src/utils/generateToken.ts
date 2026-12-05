import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { Types } from 'mongoose';

/**
 * JWT Payload for access tokens.
 * Contains full tenant + role context so middleware avoids extra DB lookups.
 */
export interface TokenPayload {
    id: string;
    role: 'user' | 'admin' | 'manager' | 'kitchen' | 'chef' | 'delivery' | 'waiter' | 'cleaner' | 'security' | 'other' | 'cashier';
    restaurantId?: string;
    branchId?: string;
    exp?: number;
    sessionVersion?: number;
    [key: string]: unknown;
}

/**
 * Generate a short-lived Access Token (default: 15m).
 * Uses JWT_SECRET.
 */
export const generateAccessToken = (
    userId: string | Types.ObjectId,
    role: string = 'user',
    restaurantId?: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    sessionVersion = 0,
): string => {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m';

    if (!secret) throw new Error('JWT_SECRET is not defined in environment variables');

    const payload: TokenPayload = {
        id: userId.toString(), sessionVersion,
        role: role as TokenPayload['role'],
        ...(restaurantId && { restaurantId: restaurantId.toString() }),
        ...(branchId && { branchId: branchId.toString() }),
    };

    return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
};

/**
 * Generate a long-lived Refresh Token (default: 7d).
 * Uses a SEPARATE JWT_REFRESH_SECRET for independent key isolation.
 * Only contains the user id — minimal payload for security.
 */
export const generateRefreshToken = (userId: string | Types.ObjectId): string => {
    const secret = process.env.JWT_REFRESH_SECRET;
    const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

    if (!secret) throw new Error('JWT_REFRESH_SECRET is not defined in environment variables');

    return jwt.sign({ id: userId.toString() }, secret, { expiresIn, jwtid: randomUUID() } as jwt.SignOptions);
};

/**
 * Verify an Access Token using JWT_SECRET.
 */
export const verifyToken = (token: string): TokenPayload => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not defined in environment variables');
    return jwt.verify(token, secret) as TokenPayload;
};

/**
 * Verify a Refresh Token using JWT_REFRESH_SECRET.
 * Separate function so the wrong token type can never be used interchangeably.
 */
export const verifyRefreshToken = (token: string): TokenPayload => {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) throw new Error('JWT_REFRESH_SECRET is not defined in environment variables');
    return jwt.verify(token, secret) as TokenPayload;
};
