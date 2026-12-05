import { Request, Response } from 'express';
import UserModel, { IUser } from '../../../models/User';
import { ApiResponse } from '../../../utils/ApiResponse';
import AppError from '../../../utils/AppError';
import AuditLogModel from '../../../models/AuditLog';
import { requireRequestScope, workforceBranchFilter } from '../../../utils/authorizationScope';
import { runTransactionWithRetry } from '../../../utils/transaction';
import StaffProfileModel from '../../staff/staff.model';

const fields = '_id name email phone status role managerScope restaurantId branchId permissions createdAt updatedAt';

function managerFilter(req: Request) {
    const scope = requireRequestScope(req);
    if (scope.role !== 'admin' && scope.role !== 'manager') throw new AppError('Manager access required.', 403);
    const branches = workforceBranchFilter(scope);
    const ownership = [
        { restaurantId: scope.restaurantId, ...branches },
        { restaurantId: null, ...branches },
    ];
    return { role: 'manager', $or: scope.role === 'admin' && !scope.selectedBranchId
        ? [...ownership, { restaurantId: scope.restaurantId, branchId: null }] : ownership };
}

export async function getAllManagers(req: Request, res: Response) {
    const filter = managerFilter(req);
    const page = Math.max(1, parseInt(String(req.query.page)) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit)) || 20));
    const [managers, total] = await Promise.all([
        UserModel.find(filter).select(fields).skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 }),
        UserModel.countDocuments(filter),
    ]);
    const scope = requireRequestScope(req);
    await AuditLogModel.create({ action: 'MANAGERS_LISTED', performedBy: scope.userId, restaurantId: scope.restaurantId,
        branch: scope.selectedBranchId, resourceType: 'RESTAURANT', resourceId: scope.restaurantId,
        details: { message: 'Manager directory accessed', newValue: { count: managers.length, page, limit } } });
    res.json(new ApiResponse('Managers retrieved successfully', { managers, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }));
}

export async function getManagerById(req: Request, res: Response) {
    const scope = requireRequestScope(req);
    if (scope.role !== 'admin' && scope.userId !== req.params.id && !scope.permissions.includes('staff.view')) {
        throw new AppError('Manager directory permission required.', 403);
    }
    const manager = await UserModel.findOne({ ...managerFilter(req), _id: req.params.id }).select(fields);
    if (!manager) throw new AppError('Manager not found.', 404);
    res.json(new ApiResponse('Manager retrieved successfully', manager));
}

type Changes = Partial<Pick<IUser, 'name' | 'email' | 'phone' | 'status' | 'permissions'>>;
async function changeManager(req: Request, action: string, changes: Changes | null) {
    const scope = requireRequestScope(req);
    const filter = { ...managerFilter(req), _id: req.params.id };
    return runTransactionWithRetry(async session => {
        const before = await UserModel.findOne(filter).select(fields).session(session).lean();
        if (!before) throw new AppError('Manager not found.', 404);
        const manager = changes
            ? await UserModel.findOneAndUpdate(filter, { $set: changes }, { new: true, runValidators: true, session }).select(fields)
            : await UserModel.findOneAndDelete(filter, { session }).select(fields);
        if (!manager) throw new AppError('Manager not found.', 404);
        await AuditLogModel.create([{ action, performedBy: scope.userId, restaurantId: scope.restaurantId, branch: before.branchId,
            resourceType: 'USER', resourceId: before._id, details: { oldValue: before,
                newValue: changes ? manager.toObject() : null, message: req.body?.reason ?? action } }], { session });
        return manager;
    });
}

export async function updateManager(req: Request, res: Response) {
    const scope = requireRequestScope(req);
    if (scope.role !== 'admin' && (scope.userId !== req.params.id || req.body.status !== undefined || req.body.email !== undefined)) {
        throw new AppError('Administrator access required for this manager change.', 403);
    }
    const updated = await changeManager(req, 'MANAGER_UPDATED', req.body);
    res.json(new ApiResponse('Manager updated successfully', updated));
}

export async function updateManagerPermissions(req: Request, res: Response) {
    const scope = requireRequestScope(req);
    if (scope.role !== 'admin') throw new AppError('Only administrators can change manager permissions.', 403);
    const manager = await changeManager(req, 'MANAGER_PERMISSIONS_UPDATED', { permissions: [...new Set<string>(req.body.permissions)] });
    res.json(new ApiResponse('Manager permissions updated successfully', { _id: manager._id, name: manager.name, permissions: manager.permissions }));
}

export async function deactivateManager(req: Request, res: Response) {
    if (requireRequestScope(req).role !== 'admin') throw new AppError('Only administrators can deactivate managers.', 403);
    const manager = await changeManager(req, 'MANAGER_DEACTIVATED', { status: 'Inactive' });
    res.json(new ApiResponse('Manager deactivated successfully', { _id: manager._id, name: manager.name, status: manager.status }));
}

export async function deleteManager(req: Request, res: Response) {
    if (requireRequestScope(req).role !== 'admin') throw new AppError('Only administrators can delete managers.', 403);
    const manager = await changeManager(req, 'MANAGER_DELETED', null);
    res.json(new ApiResponse('Manager deleted successfully', { _id: manager._id, name: manager.name, message: 'Manager account has been permanently deleted' }));
}

export async function getManagerStats(req: Request, res: Response) {
    const scope = requireRequestScope(req);
    managerFilter(req);
    const filter = { restaurantId: scope.restaurantId, ...workforceBranchFilter(scope) };
    const [totalStaff, activeStaff] = await Promise.all([StaffProfileModel.countDocuments(filter),
        StaffProfileModel.countDocuments({ ...filter, status: 'active' })]);
    res.json(new ApiResponse('Manager stats retrieved successfully', {
        totalStaff, activeStaff, pendingLeaves: 0, pendingAdvances: 0, scope: scope.managerScope || 'branch',
    }));
}
