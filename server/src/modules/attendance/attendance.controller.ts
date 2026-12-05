import { Response } from 'express';
import { Types } from 'mongoose';
import StaffProfile from '../staff/staff.model';
import User from '../../models/User';
import { attendanceService } from './attendance.service';
import { ApiResponse } from '../../utils/ApiResponse';
import AppError from '../../utils/AppError';
import AuditLogModel from '../../models/AuditLog';
import { asyncHandler } from '../../utils/asyncHandler';
import { AuthenticatedRequest } from '../../types/requests';
import {
  attendanceListQuerySchema,
  createAttendanceSchema,
  markCheckInSchema,
  markCheckOutSchema,
  attendanceIdParamSchema,
  attendanceContextQuerySchema,
} from './attendance.schema';

function supervisor(req: AuthenticatedRequest) {
  return req.user.role === 'admin' || req.user.role === 'manager';
}

async function attendanceOwner(req: AuthenticatedRequest, requestedProfile?: string) {
  const profile = await StaffProfile.findOne({ restaurantId: req.restaurantId, branchId: req.branchId,
    ...(requestedProfile && { _id: requestedProfile }), ...(!supervisor(req) && { userId: req.user._id }),
  }).select('userId').lean();
  if (!profile || !await User.exists({ _id: profile.userId, branchId: req.branchId,
    restaurantId: { $in: [req.restaurantId, null] }, role: { $nin: ['user', 'admin'] } })) {
    throw new AppError('Staff profile not found.', 404);
  }
  return { staffProfileId: profile._id, userId: profile.userId };
}

async function clockGuard(req: AuthenticatedRequest) {
  return supervisor(req) ? {} : attendanceOwner(req);
}

export const createAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const validated = createAttendanceSchema.parse(req.body);

    const owner = await attendanceOwner(req, validated.staffProfileId);
    if (validated.userId && validated.userId !== String(owner.userId)) throw new AppError('Account does not match staff profile.', 400);
    const attendance = await attendanceService.createAttendance(
      {
        ...validated,
        ...owner,
        shiftId: validated.shiftId ? new Types.ObjectId(validated.shiftId) : undefined,
      },
      req.restaurantId,
      req.branchId,
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_CREATE',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: {
        staffProfileId: validated.staffProfileId,
        date: validated.date,
        status: attendance.status,
      },
    });

    res.status(201).json(new ApiResponse('Attendance created successfully', attendance));
  },
);

export const getAttendanceById = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);

    const attendance = await attendanceService.getAttendanceById(
      id,
      req.restaurantId,
      req.branchId,
      await clockGuard(req),
    );

    res.json(
      new ApiResponse('Attendance retrieved', {
        attendance,
        uiState: attendanceService.getUiState(attendance),
      }),
    );
  },
);

export const getAttendanceContext = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const validated = attendanceContextQuerySchema.parse(req.query);
    const date = validated.date || new Date();

    const owner = await attendanceOwner(req, validated.staffProfileId);
    const context = await attendanceService.getAttendanceContextForStaff(
      validated.staffProfileId,
      date,
      req.restaurantId,
      req.branchId,
      owner,
    );

    res.json(new ApiResponse('Attendance context retrieved', context));
  },
);

export const listAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const validated = attendanceListQuerySchema.parse({
      ...req.query,
      branchId: req.branchId?.toString(),
    });

    if (validated.staffProfileId || !supervisor(req)) {
      const owner = await attendanceOwner(req, validated.staffProfileId);
      const startDate =
        validated.startDate || validated.date || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const endDate = validated.endDate || validated.date || new Date();

      const result = await attendanceService.getStaffAttendance(
        owner.staffProfileId,
        startDate,
        endDate,
        req.restaurantId,
        req.branchId,
        {
          page: validated.page,
          limit: validated.limit,
          sortBy: validated.sortBy,
          sortOrder: validated.sortOrder,
        },
        owner,
      );

      return res.json(new ApiResponse('Staff attendance retrieved', result));
    }

    if (validated.date) {
      const result = await attendanceService.getDailyAttendance(
        validated.date,
        req.restaurantId,
        req.branchId,
        {
          page: validated.page,
          limit: validated.limit,
        },
      );

      return res.json(new ApiResponse('Daily attendance retrieved', result));
    }

    throw new AppError('Either staffProfileId or date query parameter is required', 400);
  },
);

export const markCheckIn = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);
    const validated = markCheckInSchema.parse(req.body);

    const attendance = await attendanceService.markCheckIn(
      id,
      req.restaurantId,
      req.branchId,
      validated.checkInTime,
      await clockGuard(req),
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_CHECK_IN',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: {
        checkInTime: validated.checkInTime,
        isManual: validated.isManual || false,
      },
    });

    res.json(new ApiResponse('Check-in recorded', attendance));
  },
);

export const markCheckOut = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);
    const validated = markCheckOutSchema.parse(req.body);

    const attendance = await attendanceService.markCheckOut(
      id,
      req.restaurantId,
      req.branchId,
      validated.checkOutTime,
      await clockGuard(req),
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_CHECK_OUT',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: {
        checkOutTime: validated.checkOutTime,
        workingHours: attendance.workingHours,
      },
    });

    res.json(new ApiResponse('Check-out recorded', attendance));
  },
);

export const recordManualAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    if (req.user.role !== 'manager' && req.user.role !== 'admin') {
      throw new AppError('Only managers and admins can record manual attendance', 403);
    }

    const validated = createAttendanceSchema.parse(req.body);

    const owner = await attendanceOwner(req, validated.staffProfileId);
    if (validated.userId && validated.userId !== String(owner.userId)) throw new AppError('Account does not match staff profile.', 400);
    const attendance = await attendanceService.recordManualAttendance(
      new Types.ObjectId(validated.staffProfileId),
      owner.userId,
      validated.date,
      validated.status || 'absent',
      req.restaurantId,
      req.branchId,
      req.user._id,
      validated.notes,
      validated.checkIn,
      validated.checkOut,
      validated.shiftId ? new Types.ObjectId(validated.shiftId) : undefined,
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_MANUAL_RECORD',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: {
        staffProfileId: validated.staffProfileId,
        status: attendance.status,
        date: attendance.date,
      },
    });

    res.status(201).json(new ApiResponse('Manual attendance recorded', attendance));
  },
);

export const updateAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);
    const updateData = createAttendanceSchema.partial().parse(req.body);

    if (updateData.staffProfileId || updateData.userId || updateData.shiftId) {
      throw new AppError('Attendance identity and shift cannot be reassigned.', 400);
    }
    const { staffProfileId, userId, shiftId, ...convertedUpdateData } = updateData;

    const attendance = await attendanceService.updateAttendance(
      id,
      convertedUpdateData,
      req.restaurantId,
      req.branchId,
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_UPDATE',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: updateData,
    });

    res.json(new ApiResponse('Attendance updated', attendance));
  },
);

export const deleteAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);

    await attendanceService.deleteAttendance(id, req.restaurantId, req.branchId);

    await AuditLogModel.create({
      action: 'ATTENDANCE_DELETE',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: id,
      details: { message: 'Attendance record deleted' },
    });

    res.json(new ApiResponse('Attendance deleted'));
  },
);

export const getAttendanceStats = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { date } = req.query;

    if (!date) {
      throw new AppError('Date query parameter is required', 400);
    }

    const stats = await attendanceService.getAttendanceStats(
      new Date(date as string),
      req.restaurantId,
      req.branchId,
    );

    res.json(new ApiResponse('Attendance statistics', { date, stats }));
  },
);

export const getMonthlyReport = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { staffProfileId, year, month } = req.query;

    if (!staffProfileId || !year || !month) {
      throw new AppError('staffProfileId, year, and month query parameters are required', 400);
    }

    const report = await attendanceService.getMonthlyReport(
      staffProfileId as string,
      parseInt(year as string),
      parseInt(month as string),
      req.restaurantId,
      req.branchId,
    );

    res.json(new ApiResponse('Monthly attendance report', report));
  },
);