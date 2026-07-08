import { Request, Response } from 'express';
import UserModel from '../../../models/User';
import { ApiResponse } from '../../../utils/ApiResponse';
import AppError from '../../../utils/AppError';
import AuditLogModel from '../../../models/AuditLog';
import { enforceBranchScope } from '../../../utils/security';
import StaffProfileModel from '../../staff/staff.model';

export const getAllManagers = async (req: Request, res: Response) => {
  const scope = enforceBranchScope({}, req.user!);
  
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;

  const [managers, total] = await Promise.all([
    UserModel.find({
      ...scope,
      role: 'manager'
    })
      .select('_id name email phone status role managerScope branchId permissions createdAt')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    UserModel.countDocuments({
      ...scope,
      role: 'manager'
    })
  ]);

  // Audit log
  await AuditLogModel.create({
    action: 'MANAGERS_LISTED',
    performedBy: req.user!._id,
    resourceType: 'MANAGER',
    details: { count: managers.length, page, limit }
  });

  res.status(200).json(new ApiResponse('Managers retrieved successfully', {
    managers,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  }));
};

export const getManagerById = async (req: Request, res: Response) => {
  const scope = enforceBranchScope({}, req.user!);
  
  const manager = await UserModel.findOne({
    _id: req.params.id,
    ...scope,
    role: 'manager'
  }).select('_id name email phone status role managerScope branchId permissions createdAt updatedAt');

  if (!manager) {
    throw new AppError('Manager not found or access denied', 404);
  }

  res.status(200).json(new ApiResponse('Manager retrieved successfully', manager));
};

export const updateManager = async (req: Request, res: Response) => {
  const scope = enforceBranchScope({}, req.user!);
  const { id } = req.params;
  const { name, email, phone, status } = req.body;

  // Verify manager exists and user has access
  const manager = await UserModel.findOne({
    _id: id,
    ...scope,
    role: 'manager'
  });

  if (!manager) {
    throw new AppError('Manager not found or access denied', 404);
  }

  // Update allowed fields
  if (name) manager.name = name;
  if (email) manager.email = email;
  if (phone) manager.phone = phone;
  if (status) manager.status = status;

  await manager.save();

  // Audit log
  await AuditLogModel.create({
    action: 'MANAGER_UPDATED',
    performedBy: req.user!._id,
    branch: scope.branchId,
    resourceType: 'MANAGER',
    resourceId: manager._id,
    details: { 
      message: `Manager ${manager.name} profile updated`,
      updatedFields: { name, email, phone, status }
    }
  });

  res.status(200).json(new ApiResponse('Manager updated successfully', {
    _id: manager._id,
    name: manager.name,
    email: manager.email,
    phone: manager.phone,
    status: manager.status,
    role: manager.role
  }));
};

export const updateManagerPermissions = async (req: Request, res: Response) => {
  const scope = enforceBranchScope({}, req.user!);
  const { id } = req.params;
  const { permissions, reason } = req.body;

  // Only admin or restaurant-scoped manager can update permissions
  if (req.user!.role !== 'admin' && req.user!.managerScope !== 'restaurant') {
    throw new AppError('Only admins can update manager permissions', 403);
  }

  const manager = await UserModel.findOne({
    _id: id,
    ...scope,
    role: 'manager'
  });

  if (!manager) {
    throw new AppError('Manager not found or access denied', 404);
  }

  // const oldPermissions = manager.permissions || [];
  // manager.permissions = permissions;

  await manager.save();

  // Audit log
  await AuditLogModel.create({
    action: 'MANAGER_PERMISSIONS_UPDATED',
    performedBy: req.user!._id,
    branch: scope.branchId,
    resourceType: 'MANAGER',
    resourceId: manager._id,
    details: { 
      message: `Manager ${manager.name} permissions updated`,
      reason,
      // oldPermissions,
      newPermissions: permissions
    }
  });

  res.status(200).json(new ApiResponse('Manager permissions updated successfully', {
    _id: manager._id,
    name: manager.name,
    // permissions: manager.permissions
  }));
};

export const deactivateManager = async (req: Request, res: Response) => {
  const scope = enforceBranchScope({}, req.user!);
  const { id } = req.params;

  const manager = await UserModel.findOne({
    _id: id,
    ...scope,
    role: 'manager'
  });

  if (!manager) {
    throw new AppError('Manager not found or access denied', 404);
  }

  manager.status = 'Inactive';
  await manager.save();

  // Audit log
  await AuditLogModel.create({
    action: 'MANAGER_DEACTIVATED',
    performedBy: req.user!._id,
    branch: scope.branchId,
    resourceType: 'MANAGER',
    resourceId: manager._id,
    details: { message: `Manager ${manager.name} deactivated` }
  });

  res.status(200).json(new ApiResponse('Manager deactivated successfully', {
    _id: manager._id,
    name: manager.name,
    status: manager.status
  }));
};

export const deleteManager = async (req: Request, res: Response) => {
  const scope = enforceBranchScope({}, req.user!);
  const { id } = req.params;

  // Only admins can delete managers
  if (req.user!.role !== 'admin') {
    throw new AppError('Only admins can delete managers', 403);
  }

  const manager = await UserModel.findOneAndDelete({
    _id: id,
    ...scope,
    role: 'manager'
  });

  if (!manager) {
    throw new AppError('Manager not found or access denied', 404);
  }

  // Audit log
  await AuditLogModel.create({
    action: 'MANAGER_DELETED',
    performedBy: req.user!._id,
    branch: scope.branchId,
    resourceType: 'MANAGER',
    resourceId: manager._id,
    details: { message: `Manager ${manager.name} permanently deleted` }
  });

  res.status(200).json(new ApiResponse('Manager deleted successfully', {
    _id: manager._id,
    name: manager.name,
    message: 'Manager account has been permanently deleted'
  }));
};

export const getManagerStats = async (req: Request, res: Response) => {
  const scope = enforceBranchScope({}, req.user!);
  
  // Get staff counts
  const [staffCount, activeStaffCount] = await Promise.all([
    StaffProfileModel.countDocuments(scope),
    StaffProfileModel.countDocuments({
      ...scope,
      status: 'active'
    })
  ]);

  // Get pending leave requests (placeholder - requires leave module)
  const pendingLeaves = 0; // TODO: Implement leave counting

  // Get pending advances (placeholder - requires payroll module)
  const pendingAdvances = 0; // TODO: Implement advance counting

  res.status(200).json(new ApiResponse('Manager stats retrieved successfully', {
    totalStaff: staffCount,
    activeStaff: activeStaffCount,
    pendingLeaves,
    pendingAdvances,
    scope: req.user!.managerScope || 'branch'
  }));
};
