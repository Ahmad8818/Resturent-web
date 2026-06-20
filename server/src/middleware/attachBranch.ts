// import { Request, Response, NextFunction } from 'express';
// import { resolveBranchId } from '../utils/resolveBranchId';
// import AppError from '../utils/AppError';

// /**
//  * attachBranch
//  * 
//  * Middleware that resolves the branch context for the current request
//  * and attaches it to req.branchId.
//  * 
//  * This ensures that subsequent controllers and services have a primary 
//  * source of truth for the branch ID, even if the frontend did not provide it.
//  */
// export const attachBranch = (req: Request, _res: Response, next: NextFunction) => {
//     try {
//         const branchId = resolveBranchId(req);

//         // If no branch context can be established at all (unlikely with env defaults)
//         if (!branchId) {
//             return next(new AppError('Branch context could not be resolved. Please provide a branch ID.', 400));
//         }

//         // Attach to request object
//         req.branchId = branchId;

//         next();
//     } catch (error) {
//         next(new AppError('Failed to resolve branch context.', 500));
//     }
// };

// export default attachBranch;


import { Request, Response, NextFunction } from 'express';
import BranchModel from '../models/Branch';
import AppError from '../utils/AppError';
import { resolveBranchId } from '../utils/resolveBranchId';

// export const attachBranch = async (req: Request, _res: Response, next: NextFunction) => {
//     try {
//         const branchId = resolveBranchId(req);

//         if (!branchId) {
//             // Allow "All Branches" or routes that do not need a branch yet
//             return next();
//         }

//         const branch = await BranchModel.findById(branchId).select('restaurantId isActive');

//         if (!branch || !branch.isActive) {
//             return next(new AppError('Invalid or inactive branch context.', 400));
//         }

//         (req as any).branchId = branch._id;
//         (req as any).scope = {
//             ...(req as any).scope,
//             branchId: branch._id,
//             restaurantId: branch.restaurantId,
//         };

//         next();
//     } catch (error) {
//         next(new AppError('Failed to resolve branch context.', 500));
//     }
// };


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
