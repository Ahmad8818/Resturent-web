import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';
import {
    attachAuthorizationScope,
    buildAuthorizationScope,
    extractAuthenticatedUser,
} from '../utils/authorizationScope';

/**
 * protect – JWT authentication middleware.
 * Reads token from cookie or Authorization header.
 * Attaches `req.user` for downstream controllers.
 */
const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { user, tokenPayload } = await extractAuthenticatedUser(req);
        const scope = await buildAuthorizationScope(req, user);
        req.user = user;
        req.tokenPayload = tokenPayload;
        attachAuthorizationScope(req, scope);

        next();
    } catch (error: unknown) {
        const err = error as Error;
        if (err.name === 'JsonWebTokenError') {
            return next(new AppError('Invalid token. Please log in again.', 401));
        }
        if (err.name === 'TokenExpiredError') {
            return next(new AppError('Your token has expired. Please log in again.', 401));
        }
        next(error);
    }
};

export default protect;
