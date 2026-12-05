

import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';
import { buildAuthorizationScope, attachAuthorizationScope } from '../utils/authorizationScope';
import BranchModel from '../models/Branch';
import { Types } from 'mongoose';

export const attachBranch = async (req: Request, _res: Response, next: NextFunction) => {
    try {
        // Skip middleware if the request is targeting branch routes
        if (req.baseUrl.includes('/branches') || req.path.includes('/branches')) {
            return next();
        }

        if (!req.user) {
            const candidate = (
                req.headers['x-branch-id'] ??
                req.query.branchId ??
                req.body?.branchId
            ) as unknown;
            const branchId = typeof candidate === 'string' ? candidate : undefined;
            if (branchId && branchId !== 'all' && Types.ObjectId.isValid(branchId)) {
                const branch = await BranchModel.findOne({
                    _id: branchId,
                    isActive: true,
                }).select('_id restaurantId').lean();
                if (!branch) {
                    return next(new AppError('Invalid or inactive branch.', 400));
                }
                req.branchId = branch._id.toString();
                req.restaurantId = branch.restaurantId.toString();
                req.scope = {
                    userId: 'public',
                    restaurantId: branch.restaurantId.toString(),
                    ownedRestaurantIds: [],
                    allowedBranchIds: [branch._id.toString()],
                    selectedBranchId: branch._id.toString(),
                    role: 'user',
                    permissions: [],
                    mode: 'customer',
                };
            }
            return next();
        }
        const scope = await buildAuthorizationScope(req, req.user);
        attachAuthorizationScope(req, scope);

        next();
    } catch (error) {
        next(error);
    }
};
export default attachBranch;
