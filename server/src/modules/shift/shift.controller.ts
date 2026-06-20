
import { Response } from 'express';
import { Types } from 'mongoose';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { ApiResponse } from '../../utils/ApiResponse';
import AuditLogModel from '../../models/AuditLog';
import { AuthenticatedRequest } from '../../types/requests';
import { shiftService, ShiftManagerRole } from './shift.service';
import {
  createShiftSchema,
  assignShiftSchema,
  shiftIdParamSchema,
  staffIdParamSchema,
} from './shift.schema';

function resolveBranchId(req: AuthenticatedRequest): string {
  const branchId =
    req.branchId ||
    (req.user?.role === 'admin' ? (req.query.branchId as string) : undefined) ||
    (req.user?.branchId ? String(req.user.branchId) : undefined);

  if (!branchId) throw new AppError('Branch context is required', 400);
  return String(branchId);
}

function resolveActorRole(role: string): ShiftManagerRole {
  if (role === 'admin') return 'admin';
  return 'manager';
}

export const createShift = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const validated = createShiftSchema.parse(req.body);

    const shift = await shiftService.createShift(validated, req.restaurantId!, branchId, req.user._id);

    await AuditLogModel.create({
      action: 'SHIFT_CREATED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'SHIFT',
      resourceId: shift._id,
      details: {
        name: shift.name,
        shiftType: shift.shiftType,
        startTime: shift.startTime,
        endTime: shift.endTime,
      },
    });

    res.status(201).json(new ApiResponse('Shift created successfully', shift));
  },
);

export const getShiftById = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const { id } = shiftIdParamSchema.parse(req.params);

    const shift = await shiftService.getShiftById(id, req.restaurantId!, branchId);
    res.status(200).json(new ApiResponse('Shift retrieved successfully', shift));
  },
);

export const listShifts = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '20', 10);
    const sortBy = (req.query.sortBy as string) || 'startTime';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'asc';

    const result = await shiftService.listShifts(req.restaurantId!, branchId, {
      page,
      limit,
      sortBy,
      sortOrder,
    });

    res.status(200).json(new ApiResponse('Shifts retrieved successfully', result));
  },
);

export const updateShift = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const { id } = shiftIdParamSchema.parse(req.params);
    const updateData = createShiftSchema.partial().parse(req.body);

    const shift = await shiftService.updateShift(id, req.restaurantId!, branchId, updateData, req.user._id);

    await AuditLogModel.create({
      action: 'SHIFT_UPDATED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'SHIFT',
      resourceId: shift._id,
      details: updateData,
    });

    res.status(200).json(new ApiResponse('Shift updated successfully', shift));
  },
);

export const deleteShift = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const { id } = shiftIdParamSchema.parse(req.params);

    await shiftService.deleteShift(id, req.restaurantId!, branchId);

    await AuditLogModel.create({
      action: 'SHIFT_DELETED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'SHIFT',
      resourceId: id,
      details: { message: 'Shift deleted' },
    });

    res.status(200).json(new ApiResponse('Shift deleted successfully', null));
  },
);

export const assignShift = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const validated = assignShiftSchema.parse(req.body);

    if (req.user.role !== 'admin' && req.user.role !== 'manager') {
      throw new AppError('Only admin or manager can assign shifts', 403);
    }

    const actorRole = resolveActorRole(req.user.role);

    const assignment = await shiftService.assignShift(
      new Types.ObjectId(validated.staffProfileId),
      new Types.ObjectId(validated.shiftId),
      req.restaurantId!,
      branchId,
      validated.effectiveFrom,
      validated.effectiveTo,
      req.user._id,
      actorRole,
    );

    await AuditLogModel.create({
      action: 'SHIFT_ASSIGNED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'SHIFT',
      resourceId: assignment.shiftId,
      details: {
        staffProfileId: assignment.staffProfileId,
        effectiveFrom: assignment.effectiveFrom,
        effectiveTo: assignment.effectiveTo,
      },
    });

    res.status(201).json(new ApiResponse('Shift assigned successfully', assignment));
  },
);

export const getStaffCurrentShift = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const { staffId } = staffIdParamSchema.parse(req.params);

    const assignment = await shiftService.getStaffCurrentShift(staffId, req.restaurantId!, branchId);

    if (!assignment) {
      return res.status(200).json(new ApiResponse('No active shift', null));
    }

    res.status(200).json(new ApiResponse('Staff current shift retrieved successfully', assignment));
  },
);

export const getStaffShiftHistory = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const { staffId } = staffIdParamSchema.parse(req.params);
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '20', 10);

    const result = await shiftService.getStaffShiftHistory(staffId, req.restaurantId!, branchId, {
      page,
      limit,
    });

    res.status(200).json(new ApiResponse('Staff shift history retrieved successfully', result));
  },
);

export const getShiftStaffAssignments = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const branchId = resolveBranchId(req);
    const { id } = shiftIdParamSchema.parse(req.params);

    const assignments = await shiftService.getShiftStaffAssignments(id, req.restaurantId!, branchId);
    res.status(200).json(new ApiResponse('Shift staff assignments retrieved successfully', assignments));
  },
);

export const getCurrentStaffShift =
asyncHandler(
async(
 req:AuthenticatedRequest,
 res:Response
)=>{


 const branchId = resolveBranchId(req);


const assignment =
 await shiftService.getCurrentStaffShift(
   String(req.params.staffProfileId),
   req.restaurantId!,
   branchId
 );


 res.status(200).json(
   new ApiResponse(
    "Current staff shift fetched successfully",
    assignment
   )
 );


});