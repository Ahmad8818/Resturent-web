import { Response } from 'express';
import { payrollService } from './payroll.service';
import { ApiResponse } from '../../utils/ApiResponse';
import AppError from '../../utils/AppError';
import { asyncHandler } from '../../utils/asyncHandler';
import { AuthenticatedRequest } from '../../types/requests';
import {
  createSalaryProfileSchema,
  updateSalaryProfileSchema,
  requestAdvanceSchema,
  reviewAdvanceSchema,
  addStaffDueSchema,
  generatePayrollSchema,
  payrollIdParamSchema,
} from './payroll.schema';
import StaffProfileModel from '../staff/staff.model';

function parsePage(value: unknown, fallback = 1) {
  const n = parseInt(String(value ?? fallback), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function parseLimit(value: unknown, fallback = 20) {
  const n = parseInt(String(value ?? fallback), 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 200) : fallback;
}

function parseBoolean(value: unknown): boolean | undefined {
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return undefined;
}

function parseSortOrder(value: unknown): 'asc' | 'desc' {
  return String(value || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';
}

function parseStatus(value: unknown): string | undefined {
  const s = String(value || '').trim();
  if (!s || s === 'all') return undefined;
  return s;
}

function parseText(value: unknown): string | undefined {
  const s = String(value || '').trim();
  return s ? s : undefined;
}

export const createSalaryProfile = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const input = createSalaryProfileSchema.parse(req.body);

    const staff = await StaffProfileModel.findOne({
      _id: input.staffProfileId,
      restaurantId: req.restaurantId,
      branchId: req.branchId,
    }).lean();

    if (!staff) throw new AppError('Staff profile not found in this branch', 404);

    const profile = await payrollService.createSalaryProfile(
      {
        salaryType: input.salaryType,
        baseAmount: input.baseAmount,
        standardHoursPerDay: input.standardHoursPerDay,
        paymentMethod: input.paymentMethod,
        bankName: input.bankName,
        accountTitle: input.accountTitle,
        accountNumber: input.accountNumber,
        iban: input.iban,
      },
      req.restaurantId,
      req.branchId,
      input.staffProfileId,
      staff.userId,
      req.user._id,
    );

    res.status(201).json(new ApiResponse('Salary profile created', profile));
  },
);

export const updateSalaryProfile = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const { id } = payrollIdParamSchema.parse(req.params);
    const input = updateSalaryProfileSchema.parse(req.body);

    const profile = await payrollService.updateSalaryProfile(
      id,
      req.restaurantId,
      req.branchId,
      input as any,
      req.user._id,
    );

    res.status(200).json(new ApiResponse('Salary profile updated', profile));
  },
);

export const listSalaryProfiles = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const page = parsePage(req.query.page, 1);
    const limit = parseLimit(req.query.limit, 20);
    const sortBy = String(req.query.sortBy || 'createdAt');
    const sortOrder = parseSortOrder(req.query.sortOrder);
    const isActive = parseBoolean(req.query.isActive);
    const staffProfileId = parseText(req.query.staffProfileId);

    const result = await payrollService.listSalaryProfiles(req.restaurantId, req.branchId, {
      page,
      limit,
      sortBy,
      sortOrder,
      isActive,
      staffProfileId,
    });

    res.json(
      new ApiResponse('Salary profiles retrieved', {
        profiles: result.data,
        pagination: result.pagination,
      }),
    );
  },
);

export const getSalaryProfileDetails = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const { id } = payrollIdParamSchema.parse(req.params);
    const profile = await payrollService.getSalaryProfileById(id, req.restaurantId, req.branchId);

    res.json(new ApiResponse('Salary profile retrieved', { profile }));
  },
);

export const requestAdvance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const input = requestAdvanceSchema.parse(req.body);

    const staff = await StaffProfileModel.findOne({
      _id: input.staffProfileId,
      restaurantId: req.restaurantId,
      branchId: req.branchId,
    }).lean();

    if (!staff) throw new AppError('Staff profile not found in this branch', 404);

    const advance = await payrollService.requestAdvance(
      input.staffProfileId,
      req.restaurantId,
      req.branchId,
      input.amount,
      input.reason,
      staff.userId,
    );

    res.status(201).json(new ApiResponse('Advance request created', advance));
  },
);

export const reviewAdvance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const { id } = payrollIdParamSchema.parse(req.params);
    const input = reviewAdvanceSchema.parse(req.body);

    const advance = await payrollService.reviewAdvance(
      id,
      req.restaurantId,
      req.branchId,
      input.status,
      req.user._id,
      input.amountApproved,
      input.monthlyDeduction,
      input.rejectionReason,
    );

    res.json(new ApiResponse('Advance reviewed', advance));
  },
);

export const listAdvanceRequests = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const page = parsePage(req.query.page, 1);
    const limit = parseLimit(req.query.limit, 20);
    const sortBy = String(req.query.sortBy || 'requestDate');
    const sortOrder = parseSortOrder(req.query.sortOrder);
    const status = parseStatus(req.query.status);
    const staffProfileId = parseText(req.query.staffProfileId);

    const result = await payrollService.listAdvances(req.restaurantId, req.branchId, {
      page,
      limit,
      sortBy,
      sortOrder,
      status,
      staffProfileId,
    });

    res.json(
      new ApiResponse('Advance requests retrieved', {
        advances: result.data,
        pagination: result.pagination,
      }),
    );
  },
);

export const getAdvanceDetails = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const { id } = payrollIdParamSchema.parse(req.params);
    const advance = await payrollService.getAdvanceById(id, req.restaurantId, req.branchId);

    res.json(new ApiResponse('Advance retrieved', { advance }));
  },
);

export const addStaffDue = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const input = addStaffDueSchema.parse(req.body);
    const staff = await StaffProfileModel.findOne({
      _id: input.staffProfileId,
      restaurantId: req.restaurantId,
      branchId: req.branchId,
    }).lean();

    if (!staff) throw new AppError('Staff profile not found in this branch', 404);

    const due = await payrollService.createStaffDue(
      input.staffProfileId,
      req.restaurantId,
      req.branchId,
      input.dueType,
      input.description,
      input.totalAmount,
      req.user._id,
      staff.userId,
    );

    res.status(201).json(new ApiResponse('Staff due created', due));
  },
);

export const listStaffDues = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const page = parsePage(req.query.page, 1);
    const limit = parseLimit(req.query.limit, 20);
    const sortBy = String(req.query.sortBy || 'incurredDate');
    const sortOrder = parseSortOrder(req.query.sortOrder);
    const status = parseStatus(req.query.status);
    const staffProfileId = parseText(req.query.staffProfileId);

    const result = await payrollService.listDues(req.restaurantId, req.branchId, {
      page,
      limit,
      sortBy,
      sortOrder,
      status,
      staffProfileId,
    });

    res.json(
      new ApiResponse('Staff dues retrieved', {
        dues: result.data,
        pagination: result.pagination,
      }),
    );
  },
);

export const getDueDetails = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const { id } = payrollIdParamSchema.parse(req.params);
    const due = await payrollService.getDueById(id, req.restaurantId, req.branchId);

    res.json(new ApiResponse('Due retrieved', { due }));
  },
);

export const generatePayroll = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const input = generatePayrollSchema.parse(req.body);

    const payments = await payrollService.generatePayroll(
      req.restaurantId,
      req.branchId,
      input.period,
      req.user._id,
      input.staffProfileId,
    );

    res.json(new ApiResponse('Payroll generated', { period: input.period, payments }));
  },
);

export const getPayrollSummary = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const period = String(req.query.period || '').trim();
    if (!period) throw new AppError('period query parameter is required', 400);

    const summary = await payrollService.getPayrollSummary(req.restaurantId, req.branchId, period);
    res.json(new ApiResponse('Payroll summary retrieved', { period, summary }));
  },
);

export const listPayments = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const page = parsePage(req.query.page, 1);
    const limit = parseLimit(req.query.limit, 20);
    const sortBy = String(req.query.sortBy || 'period');
    const sortOrder = parseSortOrder(req.query.sortOrder);
    const status = parseStatus(req.query.status);
    const staffProfileId = parseText(req.query.staffProfileId);
    const period = parseText(req.query.period);

    const result = await payrollService.listPayments(req.restaurantId, req.branchId, {
      page,
      limit,
      sortBy,
      sortOrder,
      status,
      staffProfileId,
      period,
    });

    res.json(
      new ApiResponse('Payments retrieved', {
        payments: result.data,
        pagination: result.pagination,
      }),
    );
  },
);

export const getPaymentDetails = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const { id } = payrollIdParamSchema.parse(req.params);
    const payment = await payrollService.getPaymentById(id, req.restaurantId, req.branchId);

    res.json(new ApiResponse('Payment retrieved', { payment }));
  },
);

export const markPaymentAsPaid = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId || !req.restaurantId) throw new AppError('Branch context is required', 400);

    const { id } = payrollIdParamSchema.parse(req.params);
    const referenceNumber = String(req.body?.referenceNumber || '').trim() || undefined;

    const payment = await payrollService.markPaymentAsPaid(
      id,
      req.restaurantId,
      req.branchId,
      referenceNumber,
    );

    res.json(new ApiResponse('Payment marked as paid', payment));
  },
);