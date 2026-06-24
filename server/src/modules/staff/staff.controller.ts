import { Response, NextFunction } from 'express';
import { staffService } from './staff.service';
import { ApiResponse } from '../../utils/ApiResponse';
import AppError from '../../utils/AppError';
import AuditLogModel from '../../models/AuditLog';
import asyncHandler from '../../utils/asyncHandler';
import {
  createStaffSchema,
  updateStaffSchema,
  formatValidationError,
} from './staff.schema';
import { AuthenticatedRequest } from '../../types/requests';

function normalizeStaffObject(staff: any) {
  const obj = staff?.toObject ? staff.toObject() : staff;
  const user = obj?.userId && typeof obj.userId === 'object' ? obj.userId : null;

  return {
    ...obj,
    name: user?.name ?? obj.name,
    email: user?.email ?? obj.email,
    phone: user?.phone ?? obj.phone,
    role: user?.role ?? obj.role,
    avatar: user?.avatar ?? obj.avatar,
    userId: user || obj.userId,
  };
}

function parseCreatePayload(body: any) {
  const normalized = {
    ...body,
    role: body.role || body.staffType || body.position,
  };

  const parsed = createStaffSchema.safeParse(normalized);
  if (!parsed.success) {
    const errors = formatValidationError(parsed.error);
    throw new AppError(Object.values(errors)[0] || 'Invalid staff payload', 400);
  }

  return parsed.data;
}

function parseUpdatePayload(body: any) {
  const normalized = {
    ...body,
    role: body.role || body.staffType || body.position,
  };

  const parsed = updateStaffSchema.safeParse(normalized);
  if (!parsed.success) {
    const errors = formatValidationError(parsed.error);
    throw new AppError(Object.values(errors)[0] || 'Invalid update payload', 400);
  }

  return parsed.data;
}

export const createStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    const restaurantId = req.restaurantId;
    const branchId = req.branchId || req.body.branchId || user.branchId;

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required to create staff', 400));

    if (user.role !== 'admin' && user.role !== 'manager') {
      return next(new AppError('Only admin or manager can create staff', 403));
    }

    const payload = parseCreatePayload(req.body);
    const requestedRole = payload.role || 'other';

    if (user.role === 'admin' && requestedRole !== 'manager') {
      return next(new AppError('Admin can create manager only', 403));
    }

    if (user.role === 'manager' && requestedRole === 'manager') {
      return next(new AppError('Managers cannot create managers', 403));
    }

    const branchToUse = user.role === 'manager' ? user.branchId || branchId : branchId;

    try {
      const created = await staffService.createUserAndStaff(
        {
          ...payload,
          role: requestedRole,
        },
        user._id.toString(),
        restaurantId,
        branchToUse,
      );

      await AuditLogModel.create({
        action: requestedRole === 'manager' ? 'MANAGER_CREATED' : 'STAFF_CREATED',
        performedBy: user._id,
        branch: branchToUse,
        resourceType: 'STAFF',
        resourceId: created.staff._id,
        details: {
          message:
            requestedRole === 'manager'
              ? `Manager created: ${created.user.name}`
              : `Staff created: ${created.user.name}`,
          role: requestedRole,
        },
      });

      return res.status(201).json(
        new ApiResponse('Staff created successfully', {
          user: {
            _id: created.user._id,
            name: created.user.name,
            email: created.user.email,
            role: created.user.role,
            branchId: created.user.branchId,
            restaurantId: created.user.restaurantId,
          },
          staff: normalizeStaffObject(created.staff),
          temporaryPassword: created.tempPassword,
        }),
      );
    } catch (error: any) {
      if (error?.code === 11000) {
        return next(new AppError('Email or CNIC already exists', 409));
      }
      return next(error);
    }
  },
);

export const getStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    const restaurantId = req.restaurantId;

    const branchId =
      user.role === 'manager'
        ? user.branchId
        : req.branchId || req.query.branchId || user.branchId;

    const page = parseInt((req.query.page as string) || '1');
    const limit = parseInt((req.query.limit as string) || '20');
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const filters: any = {};

    if (req.query.role) {
      filters.role = Array.isArray(req.query.role)
        ? req.query.role[0]
        : (req.query.role as string);
    }

    if (req.query.status) {
      filters.status = Array.isArray(req.query.status)
        ? req.query.status[0]
        : (req.query.status as string);
    }

    if (req.query.employmentType) {
      filters.employmentType = Array.isArray(req.query.employmentType)
        ? req.query.employmentType[0]
        : (req.query.employmentType as string);
    }

    if (req.query.search) {
      filters.search = Array.isArray(req.query.search)
        ? req.query.search[0]
        : (req.query.search as string);
    }

    const result = await staffService.getStaffWithCurrentShift(
      restaurantId,
      branchId as string,
      filters,
      {
        page,
        limit,
        sortBy,
        sortOrder
      },
);

    const normalized = result.data.map(normalizeStaffObject);

    res.status(200).json(
      new ApiResponse('Staff retrieved successfully', {
        staff: normalized,
        pagination: result.pagination,
      }),
    );
  },
);

export const getStaffById = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.query.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!staffId) return next(new AppError('Staff ID is required', 400));
    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const staff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
    res.status(200).json(new ApiResponse('Staff retrieved successfully', normalizeStaffObject(staff)));
  },
);

export const updateStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.body.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!staffId) return next(new AppError('Staff ID is required', 400));
    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const oldStaff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
    const updateData = parseUpdatePayload(req.body);

    const staff = await staffService.updateStaffProfile(
      staffId,
      updateData,
      req.user._id.toString(),
      restaurantId,
      branchId as string,
    );

    await AuditLogModel.create({
      action: 'STAFF_UPDATED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'STAFF',
      resourceId: staff._id,
      details: {
        message: 'Staff profile updated',
        oldValue: {
          status: oldStaff.status,
          employmentType: oldStaff.employmentType,
          role: (oldStaff as any)?.userId?.role || null,
        },
        newValue: {
          status: staff.status,
          employmentType: staff.employmentType,
          role: (staff as any)?.userId?.role || null,
        },
      },
    });

    res.status(200).json(
      new ApiResponse('Staff updated successfully', normalizeStaffObject(staff)),
    );
  },
);

export const deleteStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.body.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!staffId) return next(new AppError('Staff ID is required', 400));
    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const staff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
    const deleted = await staffService.deleteStaff(staffId, restaurantId, branchId as string);

    if (!deleted) return next(new AppError('Failed to delete staff', 500));

    await AuditLogModel.create({
      action: 'STAFF_DELETED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'STAFF',
      resourceId: staff._id,
      details: {
        message: `Staff profile deleted: ${staff._id}`,
      },
    });

    res.status(200).json(new ApiResponse('Staff deleted successfully', null));
  },
);

export const addDocument = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.body.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!staffId) return next(new AppError('Staff ID is required', 400));
    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const staff = await staffService.addDocument(
      staffId,
      req.body,
      restaurantId,
      branchId as string,
    );

    await AuditLogModel.create({
      action: 'DOCUMENT_ADDED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'STAFF',
      resourceId: staff._id,
      details: { message: `Document added: ${req.body.type}` },
    });

    res.status(200).json(new ApiResponse('Document added successfully', normalizeStaffObject(staff)));
  },
);

export const verifyDocument = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.body.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const docId = Array.isArray(req.params.docId) ? req.params.docId[0] : req.params.docId;
    const { isVerified, notes } = req.body;

    if (!staffId || !docId) {
      return next(new AppError('Staff ID and document ID are required', 400));
    }

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const staff = await staffService.verifyDocument(
      staffId,
      docId,
      isVerified,
      req.user._id.toString(),
      restaurantId,
      branchId as string,
      notes,
    );

    await AuditLogModel.create({
      action: 'DOCUMENT_VERIFIED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'STAFF',
      resourceId: staff._id,
      details: {
        message: `Document ${docId} verification set to ${isVerified}`,
      },
    });

    res.status(200).json(
      new ApiResponse('Document verification updated', normalizeStaffObject(staff)),
    );
  },
);

export const getManagerDashboard = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    const restaurantId = req.restaurantId;
    const branchId = user.role === 'manager' ? user.branchId : req.branchId || req.query.branchId;

    if (user.role !== 'manager' && user.role !== 'admin') {
      return next(new AppError('Only managers can access dashboard', 403));
    }

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const stats = await staffService.getStaffCountByStatus(restaurantId, branchId as string);
    const activeCount = await staffService.getActiveStaffCount(restaurantId, branchId as string);

    res.status(200).json(
      new ApiResponse('Manager dashboard retrieved', {
        branch: branchId,
        stats: {
          byStatus: stats,
          activeCount,
        },
      }),
    );
  },
);

export const getManagerStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    const restaurantId = req.restaurantId;
    const branchId = user.role === 'manager' ? user.branchId : req.branchId || req.query.branchId;

    const page = parseInt((req.query.page as string) || '1');
    const limit = parseInt((req.query.limit as string) || '20');
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

    if (user.role !== 'manager' && user.role !== 'admin') {
      return next(new AppError('Only managers can view their staff', 403));
    }

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const filters: any = {};

    if (req.query.role) {
      filters.role = Array.isArray(req.query.role)
        ? req.query.role[0]
        : (req.query.role as string);
    }

    if (req.query.status) {
      filters.status = Array.isArray(req.query.status)
        ? req.query.status[0]
        : (req.query.status as string);
    }

    if (req.query.search) {
      filters.search = Array.isArray(req.query.search)
        ? req.query.search[0]
        : (req.query.search as string);
    }

    const result = await staffService.getStaffWithFilters(
      restaurantId,
      branchId as string,
      filters,
      { page, limit, sortBy, sortOrder },
    );

    const normalized = result.data.map(normalizeStaffObject);

    res.status(200).json(
      new ApiResponse('Manager staff retrieved successfully', {
        staff: normalized,
        pagination: result.pagination,
        branchId,
      }),
    );
  },
);

export const getStaffStats = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId = req.user.role === 'manager' ? req.user.branchId : req.branchId || req.query.branchId;

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const stats = await staffService.getStaffCountByStatus(restaurantId, branchId as string);
    const activeCount = await staffService.getActiveStaffCount(restaurantId, branchId as string);

    res.status(200).json(
      new ApiResponse('Staff statistics retrieved', {
        byStatus: stats,
        activeCount,
      }),
    );
  },
);