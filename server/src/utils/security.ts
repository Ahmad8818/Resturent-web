import { Types } from 'mongoose';
import AppError from './AppError';

/**
 * Enforces branch scoping on a mongoose query object based on the user's role and restaurantId/branchId.
 * 
 * IMPORTANT: This function now checks both req.user context AND x-branch-id header
 * to allow UI-level branch selection to filter results even for managers.
 * 
 * @param query The existing query object
 * @param user The user object (from req.user)
 * @param branchIdFromHeader Optional branchId from x-branch-id header
 * @returns The scoped query object
 */
export function enforceBranchScope(query: any, user: any, branchIdFromHeader?: string, restaurantIdFromHeader?: string) {
    if (!user) {
        const filter: any = { ...query };
        if (branchIdFromHeader && branchIdFromHeader !== 'all') {
            filter.branchId = new Types.ObjectId(branchIdFromHeader);
        }
        if (restaurantIdFromHeader && restaurantIdFromHeader !== 'all') {
            filter.restaurantId = new Types.ObjectId(restaurantIdFromHeader);
        }
        return filter;
    }

    // Admins see everything by default, but respect branch selection in UI
    if (user.role === 'admin') {
        const filter: any = { ...query };
        if (branchIdFromHeader && branchIdFromHeader !== 'all') {
            filter.branchId = new Types.ObjectId(branchIdFromHeader);
        }
        if (restaurantIdFromHeader && restaurantIdFromHeader !== 'all') {
            filter.restaurantId = new Types.ObjectId(restaurantIdFromHeader);
        }
        return filter;
    }

    // Managers: behavior depends on managerScope
    if (user.role === 'manager') {
        if (!user.restaurantId) {
            throw new AppError('Manager is not assigned to a restaurant.', 403);
        }
        const filter: any = { restaurantId: user.restaurantId };
        
        // If manager is branch-scoped, enforce their assigned branch (ignore header)
        if (user.managerScope === 'branch' && user.branchId) {
            filter.branchId = new Types.ObjectId(user.branchId.toString());
            return { ...query, ...filter };
        }
        
        // Restaurant-level manager: allow header-based branch filtering
        if (branchIdFromHeader && branchIdFromHeader !== 'all') {
            filter.branchId = new Types.ObjectId(branchIdFromHeader);
        }
        
        return { ...query, ...filter };
    }

    // Other staff must be restricted to their branch and restaurant
    if (!user.branchId || !user.restaurantId) {
        throw new AppError('User is not assigned to a branch or restaurant.', 403);
    }

    return { ...query, restaurantId: user.restaurantId, branchId: user.branchId };
}

/**
 * Checks if a user has access to a specific resource based on branch and restaurant ownership.
 * @param user The user object
 * @param resource The resource object (must have restaurantId and/or branchId)
 * @throws AppError if access is denied
 */
export function checkBranchAccess(user: any, resource: any) {
    if (!user) throw new AppError('Authentication required', 401);
    
    // Admins have access to everything
    if (user.role === 'admin') return;

    // Check restaurant access
    if (resource.restaurantId) {
        if (!user.restaurantId || resource.restaurantId.toString() !== user.restaurantId.toString()) {
            throw new AppError('Access denied. You do not have permission to access resources in this restaurant.', 403);
        }
    }

    // Check branch access (if resource has branchId)
    if (resource.branchId) {
        // Managers can access any branch in their restaurant
        if (user.role === 'manager') return;
        
        // Staff must match their assigned branch
        if (!user.branchId || resource.branchId.toString() !== user.branchId.toString()) {
            throw new AppError('Access denied. You do not have permission to access resources in this branch.', 403);
        }
    }
}
