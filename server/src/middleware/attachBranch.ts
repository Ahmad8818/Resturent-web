

import { Request, Response, NextFunction } from 'express';
import BranchModel from '../models/Branch';
import AppError from '../utils/AppError';
import { resolveBranchId } from '../utils/resolveBranchId';

export const attachBranch = async (req: Request, _res: Response, next: NextFunction) => {
    try {
        // Skip middleware if the request is targeting branch routes
        if (req.baseUrl.includes('/branches') || req.path.includes('/branches')) {
            return next();
        }

        const branchId = resolveBranchId(req);

        // If no branch ID can be resolved, allow the request to continue
        // Restaurant-level operations don't need branch context
        if (!branchId) {
            return next();
        }

        // Try to fetch the branch
        const branch = await BranchModel.findById(branchId).select('restaurantId isActive');

        // If branch doesn't exist or is inactive, just continue
        // Let the route handler decide if branch context is actually required
        if (!branch || !branch.isActive) {
            return next();
        }

        // Attach valid branch context to request
        (req as any).branchId = branch._id;
        (req as any).scope = {
            ...(req as any).scope,
            branchId: branch._id.toString(),
            restaurantId: branch.restaurantId,
        };

        next();
    } catch (error) {
        // On error, continue anyway - let route handlers manage branch requirements
        next();
    }
};
export default attachBranch;
