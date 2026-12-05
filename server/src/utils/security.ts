import { Types } from 'mongoose';
import AppError from './AppError';
import { AuthorizationScope } from './authorizationScope';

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
export function enforceBranchScope(
    query: any,
    user: any,
    branchIdFromHeader?: string,
    restaurantIdFromHeader?: string,
    scope?: AuthorizationScope,
) {
    scope = scope || (user as any)?.authorizationScope as AuthorizationScope | undefined;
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

    // Scope-aware admin/owner enforcement.
    if (user.role === 'admin') {
        const filter: any = { ...query };
        if (scope?.restaurantId) {
            filter.restaurantId = new Types.ObjectId(scope.restaurantId);
        } else {
            throw new AppError('Verified tenant scope is required.', 403);
        }
        if (scope?.mode === 'restaurant-wide') {
            if (branchIdFromHeader && branchIdFromHeader !== 'all') {
                throw new AppError('Branch scope is inconsistent with tenant-wide request context.', 403);
            }
            return filter;
        }
        if (branchIdFromHeader && branchIdFromHeader !== 'all') {
            if (!scope?.allowedBranchIds.includes(branchIdFromHeader)) {
                throw new AppError('Unauthorized branch context.', 403);
            }
            if (scope?.selectedBranchId && scope.selectedBranchId !== branchIdFromHeader) {
                throw new AppError('Branch scope is inconsistent.', 403);
            }
            filter.branchId = new Types.ObjectId(branchIdFromHeader);
        } else if (scope?.selectedBranchId) {
            filter.branchId = new Types.ObjectId(scope.selectedBranchId);
        } else {
            throw new AppError('Concrete branch scope is required.', 400);
        }
        return filter;
    }

    // Managers: behavior depends on managerScope
    if (user.role === 'manager') {
        if (!scope?.restaurantId && !user.restaurantId) {
            throw new AppError('Manager is not assigned to a restaurant.', 403);
        }
        const filter: any = {
            restaurantId: new Types.ObjectId(scope?.restaurantId || user.restaurantId.toString()),
        };
        
        // If manager is branch-scoped, enforce their assigned branch (ignore header)
        if (
            (scope?.managerScope || user.managerScope) === 'branch'
            && (scope?.selectedBranchId || user.branchId)
        ) {
            filter.branchId = new Types.ObjectId(
                (scope?.selectedBranchId || user.branchId).toString(),
            );
            return { ...query, ...filter };
        }
        
        // Restaurant-level manager: allow header-based branch filtering
        if (scope?.mode === 'branch' && scope.selectedBranchId) {
            filter.branchId = new Types.ObjectId(scope.selectedBranchId);
        } else if (scope?.mode === 'restaurant-wide') {
            // No branch filter: tenant-wide read only.
        } else if (branchIdFromHeader && branchIdFromHeader !== 'all') {
            if (scope?.allowedBranchIds && !scope.allowedBranchIds.includes(branchIdFromHeader)) {
                throw new AppError('Unauthorized branch context.', 403);
            }
            filter.branchId = new Types.ObjectId(branchIdFromHeader);
        }
        
        return { ...query, ...filter };
    }

    // Other staff must be restricted to their branch and restaurant
    if (!scope?.selectedBranchId && !user.branchId) {
        throw new AppError('User is not assigned to a branch or restaurant.', 403);
    }
    if (!scope?.restaurantId && !user.restaurantId) {
        throw new AppError('User is not assigned to a branch or restaurant.', 403);
    }
    return {
        ...query,
        restaurantId: new Types.ObjectId(
            (scope?.restaurantId || user.restaurantId).toString(),
        ),
        branchId: new Types.ObjectId(
            (scope?.selectedBranchId || user.branchId).toString(),
        ),
    };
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
