import { ClientSession } from 'mongoose';
import { z } from 'zod';
import AuditLogModel from '../models/AuditLog';
import { UserRepository, ManagedUser, workforceRoles } from '../repositories/user.repository';
import type { AuthorizationScope } from '../utils/authorizationScope';
import AppError from '../utils/AppError';
import { runTransactionWithRetry } from '../utils/transaction';
import { staffService } from '../modules/staff/staff.service';

const statusSchema = z.enum(['Active', 'Inactive', 'Suspended']);
const roles = z.enum(['user', 'admin', ...workforceRoles]);
const contextFields = { branchId: z.string().optional(), restaurantId: z.string().optional() };
const name = z.string().trim().min(2).max(60);
const updateSchema = z.strictObject({
    ...contextFields, name: name.optional(), role: roles.optional(), status: statusSchema.optional(),
});
const statusBody = z.strictObject({ ...contextFields, status: statusSchema });
const staffBody = z.strictObject({
    ...contextFields, name, email: z.email(), password: z.string().min(6),
    role: z.enum(['manager', 'kitchen', 'waiter', 'delivery']),
});

function parse<T>(schema: z.ZodType<T>, input: unknown): T {
    const parsed = schema.safeParse(input);
    if (!parsed.success) throw new AppError('Invalid user management request.', 400);
    return parsed.data;
}

function requireAdmin(scope: AuthorizationScope) {
    if (scope.role !== 'admin') throw new AppError('Administrator access required.', 403);
}

function requireManagementWrite(scope: AuthorizationScope) {
    if (scope.role === 'manager' && !scope.selectedBranchId) {
        throw new AppError('Select an authorized branch to manage staff.', 400);
    }
}

function requireTarget(user: ManagedUser | null) {
    if (!user) throw new AppError('User not found.', 404);
    return user;
}

async function logChange(scope: AuthorizationScope, target: ManagedUser, action: string,
    details: Record<string, unknown>, session: ClientSession) {
    await AuditLogModel.create([{
        action, performedBy: scope.userId, restaurantId: scope.restaurantId, branch: target.branchId,
        resourceType: 'USER', resourceId: target._id, details,
    }], { session });
}

export class UserService {
    static getAllUsers(roleQuery: unknown, scope: AuthorizationScope) {
        const role = parse(z.string().optional(), roleQuery);
        if (scope.role === 'manager') return UserRepository.listManaged(scope, ['kitchen', 'waiter', 'delivery']);
        requireAdmin(scope);
        const customers = role?.split(',').some(value => value.trim() === 'user');
        return UserRepository.listManaged(scope, customers ? ['user'] : ['manager']);
    }

    static async searchUsers(query: unknown, scope: AuthorizationScope) {
        requireAdmin(scope);
        const search = parse(z.string().trim().max(254).optional(), query);
        return search ? UserRepository.searchManaged(scope, search) : [];
    }

    static async getUser(id: string, scope: AuthorizationScope) {
        requireAdmin(scope);
        return requireTarget(await UserRepository.findManaged(scope, id));
    }

    static updateUserStatus(id: string, body: unknown, scope: AuthorizationScope) {
        requireAdmin(scope);
        const { status } = parse(statusBody, body);
        return this.applyUpdate(id, { status }, scope, 'UPDATE_STAFF_STATUS');
    }

    static updateUser(id: string, body: unknown, scope: AuthorizationScope) {
        requireManagementWrite(scope);
        const { name, role, status } = parse(updateSchema, body);
        if (name === undefined && role === undefined && status === undefined) {
            throw new AppError('Provide a name, role or status to update.', 400);
        }
        if (status !== undefined || role === 'manager' || role === 'admin' || role === 'user') requireAdmin(scope);
        return this.applyUpdate(id, { name, role, status }, scope, 'UPDATE_STAFF');
    }

    private static applyUpdate(id: string, changes: Partial<Pick<ManagedUser, 'name' | 'role' | 'status'>>,
        scope: AuthorizationScope, action: string) {
        return runTransactionWithRetry(async session => {
            const before = requireTarget(await UserRepository.findManaged(scope, id, session));
            const after = requireTarget(await UserRepository.updateManaged(scope, id,
                { ...changes, role: changes.role === before.role ? undefined : changes.role }, session));
            await logChange(scope, before, action, {
                message: 'User account updated.',
                oldValue: { name: before.name, role: before.role, status: before.status },
                newValue: { name: after.name, role: after.role, status: after.status },
            }, session);
            return after;
        });
    }

    static async createStaff(input: unknown, scope: AuthorizationScope) {
        const { name, email, password, role } = parse(staffBody, input);
        const { restaurantId, selectedBranchId } = scope;
        if (!restaurantId || !selectedBranchId || !scope.allowedBranchIds.includes(selectedBranchId)) {
            throw new AppError('Select an authorized branch to create staff.', 400);
        }
        if (scope.role !== 'manager' || role === 'manager') requireAdmin(scope);
        return runTransactionWithRetry(async session => {
            const created = await staffService.createUserAndStaff(
                { name, email, password, role }, scope.userId, restaurantId, selectedBranchId, session,
            );
            // Staff created by an administrator can log in immediately, as on the legacy route.
            const user = requireTarget(await UserRepository.updateManaged(scope, created.user._id.toString(),
                { verify_email: true }, session));
            await logChange(scope, user, 'CREATE_STAFF', {
                message: 'Staff account created.', newValue: { role: user.role, branchId: user.branchId },
            }, session);
            return user;
        });
    }

    static deleteUser(id: string, scope: AuthorizationScope) {
        requireManagementWrite(scope);
        return runTransactionWithRetry(async session => {
            const user = requireTarget(await UserRepository.deleteManaged(scope, id, session));
            await logChange(scope, user, 'DELETE_STAFF', {
                message: 'Staff account deleted.', oldValue: { name: user.name, role: user.role, email: user.email },
            }, session);
        });
    }
}
