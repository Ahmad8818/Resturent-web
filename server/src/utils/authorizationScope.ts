import { Request } from 'express';
import { Types } from 'mongoose';
import AppError from './AppError';
import UserModel, { IUser } from '../models/User';
import RestaurantModel from '../models/Restaurant';
import BranchModel from '../models/Branch';
import RoleModel from '../modules/role/role.model';
import { verifyToken, TokenPayload } from './generateToken';

export type AuthorizationScopeMode = 'customer' | 'branch' | 'restaurant' | 'restaurant-wide';

export interface AuthorizationScope {
    userId: string;
    restaurantId?: string;
    ownedRestaurantIds: string[];
    allowedBranchIds: string[];
    selectedBranchId?: string;
    role: IUser['role'];
    managerScope?: 'restaurant' | 'branch';
    permissions: string[];
    mode: AuthorizationScopeMode;
}

export const isRestaurantSelectionAllowed = (
    ownedRestaurantIds: string[],
    requestedRestaurantId?: string,
): boolean => {
    if (!requestedRestaurantId) return ownedRestaurantIds.length === 1;
    return ownedRestaurantIds.includes(requestedRestaurantId);
};

export const isBranchSelectionAllowed = (
    allowedBranchIds: string[],
    requestedBranchId?: string,
): boolean => {
    if (!requestedBranchId) return true;
    return allowedBranchIds.includes(requestedBranchId);
};

export const validateConcreteWriteScope = (
    scope: AuthorizationScope,
): boolean => Boolean(
    scope.restaurantId
    && scope.selectedBranchId
    && scope.allowedBranchIds.includes(scope.selectedBranchId)
    && scope.mode !== 'restaurant-wide',
);

const asObjectIdString = (value: unknown): string | undefined => {
    if (!value) return undefined;
    if (typeof value === 'string') {
        return Types.ObjectId.isValid(value) ? value : undefined;
    }
    if (typeof value === 'object' && value !== null) {
        const candidate = (value as any)._id ?? (value as any).id ?? value;
        const id = candidate?.toString?.();
        return typeof id === 'string' && Types.ObjectId.isValid(id) ? id : undefined;
    }
    return undefined;
};

type ScopeRequest = Pick<Request, 'headers' | 'query' | 'body' | 'cookies'>;

const getClientCandidates = (req: ScopeRequest): { restaurantIds: string[]; branchIds: string[] } => {
    const restaurantValues = [
        req.headers['x-restaurant-id'],
        req.cookies?.restaurantId,
        req.query.restaurantId,
        req.body?.restaurantId,
    ];
    const branchValues = [
        req.headers['x-branch-id'],
        req.query.branchId,
        req.body?.branchId,
    ];
    const normalizeConcreteValues = (
        values: unknown[],
        label: 'restaurant' | 'branch',
    ): string[] => {
        const normalized = new Set<string>();
        let all = false;
        for (const value of values) {
            if (value === undefined) continue;
            if (typeof value !== 'string') throw new AppError(`Invalid ${label} context.`, 400);
            if (value.toLowerCase() === 'all') {
                if (label === 'restaurant') {
                    throw new AppError('All is not valid as a restaurant ID.', 400);
                }
                all = true;
                continue;
            }
            if (!Types.ObjectId.isValid(value)) {
                throw new AppError(`Invalid ${label} context.`, 400);
            }
            normalized.add(value);
        }
        if (normalized.size > 1 || (all && normalized.size)) {
            throw new AppError(`Conflicting ${label} context supplied.`, 400);
        }
        return Array.from(normalized);
    };

    return {
        restaurantIds: normalizeConcreteValues(restaurantValues, 'restaurant'),
        branchIds: normalizeConcreteValues(branchValues, 'branch'),
    };
};

async function workforcePermissions(user: IUser, restaurantId: string, selectedBranchId?: string): Promise<string[]> {
    const direct = user.permissions ?? [];
    if (!user.roleRef) return direct;
    const staffRole = await RoleModel.findOne({
        _id: user.roleRef, isActive: true, restaurantId,
        branchId: selectedBranchId ? { $in: [selectedBranchId, null] } : null,
    }).select('permissions').lean();
    return [...new Set([...direct, ...(staffRole?.permissions ?? [])])];
}

export const buildAuthorizationScope = async (
    req: ScopeRequest,
    user: IUser,
    ownerDirectory = false,
): Promise<AuthorizationScope> => {
    const role = user.role;
    const managerScope = role === 'manager'
        ? (user.managerScope === 'restaurant' ? 'restaurant' : 'branch')
        : undefined;
    const { restaurantIds, branchIds } = getClientCandidates(req);

    if (role === 'admin') {
        const ownedRestaurants = await RestaurantModel.find({
            owner: user._id,
            isActive: true,
        }).select('_id').lean();
        if (!ownedRestaurants.length && !ownerDirectory) {
            throw new AppError('No active restaurant is owned by this account.', 403);
        }

        const ownedIds = ownedRestaurants.map(restaurant => restaurant._id.toString());
        const ownedRestaurantIds = ownedIds;
        if (restaurantIds.length) {
            const suppliedRestaurantId = restaurantIds[0];
            if (!ownedIds.includes(suppliedRestaurantId)) {
                throw new AppError('Unauthorized restaurant context.', 403);
            }
        }

        const restaurantId = restaurantIds[0] ?? (ownedIds.length === 1 ? ownedIds[0] : undefined);
        if (!restaurantId && !ownerDirectory) throw new AppError('Concrete restaurant context is required.', 400);
        const branches = restaurantId ? await BranchModel.find({
            restaurantId,
            isActive: true,
        }).select('_id').lean() : [];
        const allowedBranchIds = branches.map(branch => branch._id.toString());
        const allRequested = [
            req.headers['x-branch-id'],
            req.query.branchId,
            req.body?.branchId,
        ].some(value => typeof value === 'string' && value.toLowerCase() === 'all');

        let selectedBranchId: string | undefined;
        if (!allRequested && branchIds.length) {
            const suppliedBranchId = branchIds[0];
            if (!allowedBranchIds.includes(suppliedBranchId)) {
                throw new AppError('Unauthorized branch context.', 403);
            }
            selectedBranchId = suppliedBranchId;
        }

        return {
            userId: user._id.toString(),
            restaurantId,
            ownedRestaurantIds,
            allowedBranchIds,
            selectedBranchId,
            role,
            managerScope,
            permissions: [],
            mode: allRequested ? 'restaurant-wide' : selectedBranchId ? 'branch' : 'restaurant-wide',
        };
    }

    if (role === 'user') {
        return {
            userId: user._id.toString(),
            ownedRestaurantIds: [],
            allowedBranchIds: [],
            role,
            managerScope,
            permissions: [],
            mode: 'customer',
        };
    }

    let restaurantId = asObjectIdString(user.restaurantId);
    let assignedBranchId = asObjectIdString(user.branchId);
    if (!assignedBranchId && user.staffProfileId) {
        const StaffProfileModel = (await import('../modules/staff/staff.model')).default;
        const staffProfile = await StaffProfileModel.findOne({
            _id: user.staffProfileId, userId: user._id, ...(restaurantId ? { restaurantId } : {}),
        })
            .select('restaurantId branchId')
            .lean();
        if (staffProfile) {
            restaurantId = restaurantId || staffProfile.restaurantId?.toString();
            assignedBranchId = assignedBranchId || staffProfile.branchId?.toString();
        }
    }
    if (!assignedBranchId) throw new AppError('User is not assigned to a branch.', 403);

    const assignedBranch = await BranchModel.findOne({
        _id: assignedBranchId,
        isActive: true,
    }).select('restaurantId').lean();
    if (!assignedBranch) throw new AppError('Assigned branch is inactive or unavailable.', 403);

    const branchRestaurantId = assignedBranch.restaurantId.toString();
    if (restaurantId && restaurantId !== branchRestaurantId) {
        throw new AppError('User tenant and branch context do not match.', 403);
    }
    restaurantId = branchRestaurantId;

    const restaurant = await RestaurantModel.findById(restaurantId).select('isActive').lean();
    if (!restaurant?.isActive) throw new AppError('Restaurant is inactive or unavailable.', 403);
    if (restaurantIds.length && !restaurantIds.includes(restaurantId)) {
        throw new AppError('Unauthorized restaurant context.', 403);
    }

    let allowedBranchIds = [assignedBranchId];
    if (role === 'manager' && managerScope === 'restaurant') {
        const branches = await BranchModel.find({
            restaurantId,
            isActive: true,
        }).select('_id').lean();
        allowedBranchIds = branches.map(branch => branch._id.toString());
    }

    const allRequested = [
        req.headers['x-branch-id'],
        req.query.branchId,
        req.body?.branchId,
    ].some(value => typeof value === 'string' && value.toLowerCase() === 'all');

    let selectedBranchId: string | undefined;
    if (role === 'manager' && managerScope === 'restaurant') {
        if (!allRequested) {
            if (branchIds.length) {
                const suppliedBranchId = branchIds[0];
                if (!allowedBranchIds.includes(suppliedBranchId)) {
                    throw new AppError('Unauthorized branch context.', 403);
                }
                selectedBranchId = suppliedBranchId;
            }
        }
    } else {
        if (allRequested) {
            throw new AppError('Tenant-wide branch selection is not allowed for branch-scoped users.', 403);
        }
        if (branchIds.length) {
            const conflicting = branchIds.find(branchId => branchId !== assignedBranchId);
            if (conflicting) {
                throw new AppError('Access denied: user is restricted to the assigned branch.', 403);
            }
        }
        selectedBranchId = assignedBranchId;
    }

    return {
        userId: user._id.toString(),
        restaurantId,
        ownedRestaurantIds: [],
        allowedBranchIds,
        selectedBranchId,
        role,
        managerScope,
        permissions: await workforcePermissions(user, restaurantId, selectedBranchId),
        mode: allRequested && role === 'manager' && managerScope === 'restaurant'
            ? 'restaurant-wide'
            : selectedBranchId
                ? 'branch'
                : 'restaurant',
    };
};

export const attachAuthorizationScope = (req: Request, scope: AuthorizationScope): void => {
    req.scope = scope;
    req.restaurantId = scope.restaurantId;
    req.branchId = scope.selectedBranchId;
    if (req.user) {
        (req.user as any).authorizationScope = scope;
        (req.user as any).permissions = scope.permissions;
    }
};

export const requireConcreteBranch = (req: Request): void => {
    if (!req.scope?.selectedBranchId) {
        throw new AppError('A concrete branch context is required for this operation.', 400);
    }
};

export const requireRequestScope = (req: Request): AuthorizationScope => {
    if (!req.user || !req.scope || req.scope.userId !== req.user._id.toString() || req.scope.role !== req.user.role) {
        throw new AppError('Verified authorization scope required.', 403);
    }
    return req.scope;
};

/** Branch-owned records accessible in the active workforce view. */
export const workforceBranchFilter = (scope: AuthorizationScope) => {
    if (!scope.restaurantId || scope.mode === 'customer') throw new AppError('Workforce scope required.', 403);
    return { branchId: { $in: scope.selectedBranchId ? [scope.selectedBranchId] : scope.allowedBranchIds } };
};

export const requireConcreteBranchMiddleware = (
    req: Request,
    _res: any,
    next: any,
): void => {
    try {
        requireConcreteBranch(req);
        next();
    } catch (error) {
        next(error);
    }
};

export const requireTenantWideRead = (req: Request): void => {
    if (!req.scope?.restaurantId) {
        throw new AppError('Restaurant tenant context is required.', 403);
    }
};

export const staffAccessDenied = () => new AppError(
    'You do not have access to the staff panel. Contact your branch manager or administrator.', 403, 'STAFF_ACCESS_DENIED');

export async function requireActiveEmployment(user: IUser) {
    if (!user.staffProfileId && (user.role === 'admin' || user.role === 'user')) return;
    const StaffProfile = (await import('../modules/staff/staff.model')).default;
    const profile = await StaffProfile.findOne({ userId: user._id }).select('status restaurantId branchId').lean();
    if (!profile && !user.staffProfileId) return; // Older branch assignments can exist without an HR profile.
    if (!profile || (user.staffProfileId && !profile._id.equals(user.staffProfileId)) ||
        (user.restaurantId && !profile.restaurantId?.equals(user.restaurantId)) ||
        (user.branchId && !profile.branchId?.equals(user.branchId)) ||
        !['active', 'on_leave'].includes(profile.status)) throw staffAccessDenied();
}

export function requireStaffPanelRole(user: IUser) {
    if (user.status !== 'Active' || !['admin', 'manager', 'kitchen', 'waiter', 'delivery'].includes(user.role)) {
        throw staffAccessDenied();
    }
}

export async function requireStaffPanelAccess(user: IUser) {
    requireStaffPanelRole(user);
    await requireActiveEmployment(user);
    try {
        // Owners can enter the restaurant directory before selecting or creating a restaurant.
        await buildAuthorizationScope({ headers: {}, body: {}, query: {}, cookies: {} }, user, true);
    } catch (error) {
        if (error instanceof AppError && error.statusCode === 403) throw staffAccessDenied();
        throw error;
    }
}

export async function authenticatedSession(token: string) {
    const tokenPayload = verifyToken(token);
    const user = await UserModel.findById(tokenPayload.id);
    if (!user) throw new AppError('The user belonging to this token no longer exists.', 401);
    if ((tokenPayload.sessionVersion ?? 0) !== (user.sessionVersion ?? 0)) throw new AppError('Session revoked.', 401);
    if (user.status !== 'Active') {
        throw new AppError('Your account has been suspended. Contact support.', 401);
    }
    if (!user.verify_email) throw new AppError('Please verify your email before logging in.', 401);
    await requireActiveEmployment(user);
    return { user, tokenPayload };
}

export const extractAuthenticatedUser = async (
    req: Request,
): Promise<{ user: IUser; tokenPayload: TokenPayload }> => {
    let token: string | undefined;
    if (req.headers.authorization) {
        if (!req.headers.authorization.startsWith('Bearer ')) throw new AppError('Invalid authorization header.', 401);
        token = req.headers.authorization.slice(7);
    } else token = req.cookies?.accessToken;
    if (!token) throw new AppError('You are not logged in. Please log in to get access.', 401);

    return authenticatedSession(token);
};
