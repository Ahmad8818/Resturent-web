import { ClientSession, FilterQuery } from 'mongoose';
import UserModel, { IUser } from '../models/User';
import AppError from '../utils/AppError';
import type { AuthorizationScope } from '../utils/authorizationScope';

export type { IUser };

const managementFields = [
    '_id', 'name', 'email', 'role', 'status', 'restaurantId', 'branchId',
    'managerScope', 'staffProfileId', 'phone', 'avatar', 'address', 'verify_email',
    'activeOrdersCount', 'maxCapacity', 'onDuty', 'isAvailable', 'createdAt', 'updatedAt',
] as const satisfies readonly (keyof IUser)[];

export type ManagedUser = Pick<IUser, typeof managementFields[number]>;
export type AccountChanges = Partial<Pick<IUser, 'name' | 'role' | 'status' | 'verify_email'>>;
const projection = managementFields.join(' ');

export const workforceRoles = [
    'manager', 'kitchen', 'chef', 'delivery', 'waiter', 'cleaner', 'security', 'other', 'cashier',
] as const satisfies readonly IUser['role'][];

/** The branch must belong to the selected tenant even on older records missing restaurantId. */
function managedAccounts(scope: AuthorizationScope): FilterQuery<IUser> {
    const { restaurantId, selectedBranchId, allowedBranchIds, role } = scope;
    if (!restaurantId || (role !== 'admin' && role !== 'manager')) {
        throw new AppError('User management requires a verified restaurant.', 403);
    }
    if (role === 'admin' && !scope.ownedRestaurantIds.includes(restaurantId)) {
        throw new AppError('Restaurant ownership is required.', 403);
    }
    if ((scope.mode === 'branch' || (role === 'manager' && scope.managerScope !== 'restaurant'))
        && !selectedBranchId) {
        throw new AppError('Assigned branch is required.', 403);
    }
    if (selectedBranchId && !allowedBranchIds.includes(selectedBranchId)) {
        throw new AppError('Unauthorized branch.', 403);
    }

    const branchIds = selectedBranchId ? [selectedBranchId] : allowedBranchIds;
    const ownership: FilterQuery<IUser>[] = [
        { restaurantId, branchId: { $in: branchIds } },
        { restaurantId: null, branchId: { $in: branchIds }, role: { $in: workforceRoles } },
    ];
    if (!selectedBranchId && role === 'admin') {
        ownership.push({ restaurantId, branchId: null });
        ownership.push({ _id: scope.userId, role: 'admin', restaurantId: null, branchId: null });
    }

    // Restaurant.owner establishes authority for an owner account independently of User.restaurantId.
    const audience: FilterQuery<IUser> = role === 'manager'
        ? { role: { $in: workforceRoles.filter(target => target !== 'manager') } }
        : { $or: [{ role: { $ne: 'admin' } }, { _id: scope.userId }] };
    return { $and: [{ $or: ownership }, audience] };
}

export class UserRepository {
    static listManaged(scope: AuthorizationScope, roles: readonly IUser['role'][]) {
        return UserModel.find({ ...managedAccounts(scope), role: { $in: roles } })
            .select(projection).sort({ createdAt: -1 }).lean<ManagedUser[]>();
    }

    static searchManaged(scope: AuthorizationScope, search: string) {
        const literal = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return UserModel.find({
            ...managedAccounts(scope),
            $or: [{ name: { $regex: literal, $options: 'i' } }, { email: { $regex: literal, $options: 'i' } }],
        }).select(projection).limit(20).lean<ManagedUser[]>();
    }

    static findManaged(scope: AuthorizationScope, id: string, session?: ClientSession) {
        return UserModel.findOne({ ...managedAccounts(scope), _id: id })
            .select(projection).session(session ?? null).lean<ManagedUser | null>();
    }

    static updateManaged(scope: AuthorizationScope, id: string, changes: AccountChanges, session: ClientSession) {
        const revokeSession = changes.role !== undefined || (changes.status !== undefined && changes.status !== 'Active');
        return UserModel.findOneAndUpdate(
            { ...managedAccounts(scope), _id: id },
            { $set: { ...changes, ...(revokeSession && { refresh_token: '' }) }, ...(revokeSession && { $inc: { sessionVersion: 1 } }) },
            { new: true, runValidators: true, session },
        ).select(projection).lean<ManagedUser | null>();
    }

    static deleteManaged(scope: AuthorizationScope, id: string, session: ClientSession) {
        return UserModel.findOneAndDelete({ ...managedAccounts(scope), _id: id }, { session })
            .select(projection).lean<ManagedUser | null>();
    }

    /** Used by checkout for its authenticated customer's order history. */
    static async pushOrderHistory(userId: string, orderId: unknown, session?: ClientSession): Promise<void> {
        await UserModel.findByIdAndUpdate(userId, { $push: { order_history: orderId } }, { session });
    }
}
