import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';
import RestaurantModel from '../models/Restaurant';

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
        let restaurantId = req.headers['x-restaurant-id'] as string || req.cookies?.restaurantId || req.query.restaurantId as string;

        // If not found in headers/cookies/query, and user is logged in, try to resolve from user's branch/profile
        if (!restaurantId && req.user) {
            // For admin/owner, try to find the restaurant they own
            if (req.user.role === 'admin') {
                const ownedRestaurant = await RestaurantModel.findOne({ owner: req.user._id });
                if (ownedRestaurant) {
                    restaurantId = ownedRestaurant._id.toString();
                }
            } else if (req.user.branchId) {
                // Resolve restaurant from branch
                const branchDoc = await RestaurantModel.db.model('Branch').findById(req.user.branchId).select('restaurantId');
                if (branchDoc && (branchDoc as any).restaurantId) {
                    restaurantId = (branchDoc as any).restaurantId.toString();
                }
            }
        }

        if (!restaurantId) {
            return next(new AppError('Restaurant Tenant ID (x-restaurant-id) is required.', 400));
        }

        // Validate that the restaurant exists and is active
        const restaurant = await RestaurantModel.findById(restaurantId);
        if (!restaurant) {
            return next(new AppError('Invalid Restaurant Tenant ID.', 404));
        }
        if (!restaurant.isActive) {
            return next(new AppError('This restaurant tenant account is suspended.', 403));
        }

        // If user is authenticated, verify they belong to this tenant
        if (req.user && req.user.role !== 'admin') {
            // Waiters, chefs, managers, kitchen must match the branch restaurantId
            if (req.user.branchId) {
                const branchDoc = await RestaurantModel.db.model('Branch').findById(req.user.branchId);
                if (!branchDoc || (branchDoc as any).restaurantId?.toString() !== restaurantId) {
                    return next(new AppError('Unauthorized access to this restaurant tenant.', 403));
                }
            }
        }

        req.restaurantId = restaurantId;
        next();
    } catch (error) {
        next(error);
    }
};

export default tenantMiddleware;
