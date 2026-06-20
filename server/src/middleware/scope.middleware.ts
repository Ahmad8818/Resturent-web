import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';

/**
 * Scope checking middleware.
 * Enforces dynamic multi-tenant permissions:
 * - Restaurant Level: Super admins/owners see all.
 * - Branch Level: Managers only see their assigned branch.
 * - Self Level: Regular staff only see their own records.
 */
export const scopeMiddleware = (resourceUserIdField: string = 'userId', bypassPermission?: string) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            const user = req.user;
            if (!user) {
                return next(new AppError('Authentication context required.', 401));
            }

            // 1. Owner and Admin bypass restrictions
            if (user.role === 'admin' || (bypassPermission && user.permissions?.includes(bypassPermission))) {
                return next();
            }

            // 2. Self level check (e.g., staff viewing their own profile/salary)
            const targetUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField] || req.query[resourceUserIdField];
            if (targetUserId && targetUserId.toString() === user._id.toString()) {
                return next();
            }

            // 3. Manager branch level check
            if (user.role === 'manager') {
                const targetBranchId = req.params.branchId || req.body.branchId || req.query.branchId || req.branchId;
                if (targetBranchId && user.branchId && targetBranchId.toString() === user.branchId.toString()) {
                    return next();
                }
                return next(new AppError('Access Denied: Managers are restricted to their assigned branch.', 403));
            }

            // 4. Default restrict for regular staff attempting to view someone else's data
            return next(new AppError('Access Denied: Insufficient scope permissions.', 403));
        } catch (error) {
            next(error);
        }
    };
};

export default scopeMiddleware;
