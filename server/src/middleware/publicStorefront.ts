import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import RestaurantModel from '../models/Restaurant';
import BranchModel from '../models/Branch';
import AppError from '../utils/AppError';
import { attachAuthorizationScope, buildAuthorizationScope } from '../utils/authorizationScope';

function selection(values: unknown[], isSlug = false): string | undefined {
    const supplied = new Set<string>();
    for (const value of values) {
        if (value === undefined) continue;
        if (typeof value !== 'string') throw new AppError('Invalid storefront selection.', 400);
        const normalized = value.trim().toLowerCase();
        if (!normalized || (!isSlug && !Types.ObjectId.isValid(normalized))) throw new AppError('Invalid storefront selection.', 400);
        supplied.add(normalized);
    }
    if (supplied.size > 1) throw new AppError('Conflicting storefront selection.', 400);
    return [...supplied][0];
}

export async function attachPublicStorefront(req: Request, _res: Response, next: NextFunction) {
    try {
        const slug = selection([req.query.restaurantSlug, req.query.slug, req.headers['x-public-restaurant-slug']], true);
        const tenant = selection([req.headers['x-restaurant-id'], req.query.restaurantId, req.body?.restaurantId]);
        const selectedBranchId = selection([req.headers['x-branch-id'], req.query.branchId, req.body?.branchId]);
        const branch = selectedBranchId ? await BranchModel.findOne({ _id: selectedBranchId, isActive: true }).select('restaurantId').lean() : null;
        if (selectedBranchId && !branch) throw new AppError('Public branch not found.', 404);
        if (branch && tenant && String(branch.restaurantId) !== tenant) throw new AppError('Conflicting storefront and branch.', 400);
        const restaurantId = branch?.restaurantId.toString() ?? tenant;
        const candidates = await RestaurantModel.find({
            isActive: true, ...(slug ? { slug } : {}), ...(restaurantId ? { _id: restaurantId } : {}),
        }).select('_id').limit(2).lean();
        if (!candidates.length) throw new AppError('Public restaurant not found.', 404);
        if (candidates.length > 1) throw new AppError('Public restaurant context is required.', 400);
        const resolved = candidates[0]._id.toString();
        const allowedBranchIds = selectedBranchId ? [selectedBranchId] :
            (await BranchModel.find({ restaurantId: resolved, isActive: true }).select('_id').lean()).map(item => item._id.toString());
        req.restaurantId = resolved;
        req.branchId = selectedBranchId;
        req.scope = { userId: 'public', restaurantId: resolved, selectedBranchId, allowedBranchIds,
            role: 'user', ownedRestaurantIds: [], permissions: [], mode: 'customer' };
        next();
    } catch (error) { next(error); }
}

// The legacy menu alias also serves the authenticated management client.
export async function attachCatalogManagement(req: Request, _res: Response, next: NextFunction) {
    if (req.user?.role !== 'admin' && req.user?.role !== 'manager') return next();
    try {
        const scope = await buildAuthorizationScope(req, req.user);
        if (scope.restaurantId !== req.restaurantId || (req.branchId && scope.selectedBranchId !== req.branchId)) {
            throw new AppError('Catalog selection does not match the authenticated scope.', 403);
        }
        attachAuthorizationScope(req, scope);
        next();
    } catch (error) { next(error); }
}
