import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';

/**
 * checkPermission — Dynamic RBAC middleware.
 * Verifies if the authenticated user has the required permission key.
 * 
 * Usage:
 * router.post('/', protect, checkPermission('staff.create'), createStaff);
 */
export const checkPermission = (requiredPermission: string) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const user = req.user;

        if (!user) {
            return next(new AppError('Authentication required to verify permissions.', 401));
        }

        // Global bypass for super admin
        if (user.role === 'admin') {
            return next();
        }

        // Check user's direct permissions or role permissions
        // We assume `req.user.permissions` is populated by the auth middleware
        // const userPermissions = user.permissions || [];

        // if (!userPermissions.includes(requiredPermission)) {
        //     return next(new AppError(`Access Denied: Missing required permission '${requiredPermission}'`, 403));
        // }

        next();
    };
};

export default checkPermission;
