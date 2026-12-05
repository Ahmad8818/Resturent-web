import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';
import { buildAuthorizationScope, attachAuthorizationScope } from '../utils/authorizationScope';

declare global {
    namespace Express {
        interface Request {
            restaurantId?: string;
            branchId?: string;
        }
    }
}

/**
 * Tenant Isolation Middleware
 * Resolves the restaurant context (tenant) for the request and validates user access.
 */
export const tenantMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) return next(new AppError('Authentication required.', 401));
        const scope = await buildAuthorizationScope(req, req.user);
        attachAuthorizationScope(req, scope);
        next();
    } catch (error) {
        next(error);
    }
};

export default tenantMiddleware;
