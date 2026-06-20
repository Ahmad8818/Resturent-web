// import { Response, NextFunction } from 'express';
// import { AuthenticatedRequest } from '../../types/requests';
// import { asyncHandler } from '../../utils/asyncHandler';
// import { payrollService } from './payroll.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import { Types } from 'mongoose';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * PAYROLL CONTROLLER - HTTP Request Handlers
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * All handlers:
//  * ✅ Use asyncHandler<AuthenticatedRequest> for type safety
//  * ✅ Validate input with Zod schemas
//  * ✅ Audit log all mutations
//  * ✅ Handle branch isolation
//  * ✅ Throw AppError for consistency
//  */

// /**
//  * Create salary profile
//  * POST /api/payroll/salary-profile
//  */
// export const createSalaryProfile = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { staffProfileId, salaryType, baseAmount, ...otherData } = req.body;

//         if (!staffProfileId || !salaryType || baseAmount === undefined || baseAmount <= 0) {
//             throw new AppError('Staff profile ID, salary type, and base amount are required', 400);
//         }

//         const profile = await payrollService.createSalaryProfile(
//             { salaryType, baseAmount, ...otherData },
//             req.restaurantId,
//             req.branchId,
//             staffProfileId,
//             req.user._id,
//             req.user._id
//         );

//         await AuditLogModel.create({
//             action: 'SALARY_PROFILE_CREATED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'PAYROLL',
//             resourceId: profile._id,
//             details: {
//                 staffProfileId,
//                 salaryType,
//                 baseAmount,
//             },
//         });

//         res.status(201).json(new ApiResponse('Salary profile created', profile));
//     }
// );

// /**
//  * Request advance payment
//  * POST /api/payroll/advance/request
//  */
// export const requestAdvance = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { staffProfileId, amount, reason } = req.body;

//         if (!staffProfileId || !amount || !reason) {
//             throw new AppError('Staff profile ID, amount, and reason are required', 400);
//         }

//         const advance = await payrollService.requestAdvance(
//             staffProfileId,
//             req.restaurantId,
//             req.branchId,
//             amount,
//             reason,
//             req.user._id
//         );

//         await AuditLogModel.create({
//             action: 'ADVANCE_REQUESTED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'PAYROLL',
//             resourceId: advance._id,
//             details: {
//                 staffProfileId,
//                 amountRequested: amount,
//                 reason,
//             },
//         });

//         res.status(201).json(new ApiResponse('Advance request submitted', advance));
//     }
// );

// /**
//  * Review advance request
//  * PATCH /api/payroll/advance/:id/review
//  */
// export const reviewAdvance = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = req.params;
//         const paramId = Array.isArray(id) ? id[0] : id;
//         const { status, amountApproved, monthlyDeduction, rejectionReason } = req.body;

//         if (!status || !['approved', 'rejected'].includes(status)) {
//             throw new AppError('Valid status (approved/rejected) is required', 400);
//         }

//         const advance = await payrollService.reviewAdvance(
//             paramId,
//             req.restaurantId,
//             req.branchId,
//             status,
//             req.user._id,
//             amountApproved,
//             monthlyDeduction,
//             rejectionReason
//         );

//         if (!advance) throw new AppError('Advance request not found', 404);

//         await AuditLogModel.create({
//             action: `ADVANCE_${status.toUpperCase()}`,
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'PAYROLL',
//             resourceId: advance._id,
//             details: {
//                 status,
//                 amountApproved,
//                 rejectionReason,
//             },
//         });

//         res.json(new ApiResponse(`Advance request ${status}`, advance));
//     }
// );

// /**
//  * Add staff due
//  * POST /api/payroll/due
//  */
// export const addStaffDue = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { staffProfileId, dueType, description, totalAmount } = req.body;

//         if (!staffProfileId || !dueType || !description || !totalAmount) {
//             throw new AppError('All due fields are required', 400);
//         }

//         const due = await payrollService.createStaffDue(
//             staffProfileId,
//             req.restaurantId,
//             req.branchId,
//             dueType,
//             description,
//             totalAmount,
//             req.user._id,
//             req.user._id
//         );

//         await AuditLogModel.create({
//             action: 'STAFF_DUE_CREATED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'PAYROLL',
//             resourceId: due._id,
//             details: {
//                 dueType,
//                 description,
//                 totalAmount,
//             },
//         });

//         res.status(201).json(new ApiResponse('Staff due created', due));
//     }
// );

// /**
//  * Generate payroll
//  * POST /api/payroll/generate
//  */
// export const generatePayroll = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { period, staffProfileId } = req.body;

//         if (!period) {
//             throw new AppError('Period (YYYY-MM) is required', 400);
//         }

//         const payments = await payrollService.generatePayroll(
//             req.restaurantId,
//             req.branchId,
//             period,
//             req.user._id,
//             staffProfileId
//         );

//         await AuditLogModel.create({
//             action: 'PAYROLL_GENERATED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'PAYROLL',
//             resourceId: new Types.ObjectId(),
//             details: {
//                 period,
//                 staffCount: payments.length,
//             },
//         });

//         res.status(201).json(
//             new ApiResponse(`Payroll generated for ${payments.length} staff`, { payments })
//         );
//     }
// );

// /**
//  * Get payroll summary
//  * GET /api/payroll/summary
//  */
// export const getPayrollSummary = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { period } = req.query;

//         if (!period) {
//             throw new AppError('Period query parameter is required', 400);
//         }

//         const summary = await payrollService.getPayrollSummary(
//             req.restaurantId,
//             req.branchId,
//             period as string
//         );

//         res.json(new ApiResponse('Payroll summary retrieved', summary));
//     }
// );

// /**
//  * List payments
//  * GET /api/payroll/payments
//  */
// export const listPayments = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const page = parseInt((req.query.page as string) || '1', 10);
//         const limit = parseInt((req.query.limit as string) || '20', 10);

//         const result = await payrollService.listPayments(
//             req.restaurantId,
//             req.branchId,
//             { page, limit }
//         );

//         res.json(new ApiResponse('Payments retrieved', result));
//     }
// );

// /**
//  * Mark payment as paid
//  * PATCH /api/payroll/payments/:id/mark-paid
//  */
// export const markPaymentAsPaid = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = req.params;
//         const paramId = Array.isArray(id) ? id[0] : id;
//         const { referenceNumber } = req.body;

//         const payment = await payrollService.markPaymentAsPaid(
//             paramId,
//             req.restaurantId,
//             req.branchId,
//             referenceNumber
//         );

//         await AuditLogModel.create({
//             action: 'PAYMENT_MARKED_PAID',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'PAYROLL',
//             resourceId: payment._id,
//             details: {
//                 referenceNumber,
//             },
//         });

//         res.json(new ApiResponse('Payment marked as paid', payment));
//     }
// );


import { Response } from 'express';
import { Types } from 'mongoose';
import { payrollService } from './payroll.service';
import { ApiResponse } from '../../utils/ApiResponse';
import AppError from '../../utils/AppError';
import { asyncHandler } from '../../utils/asyncHandler';
import { AuthenticatedRequest } from '../../types/requests';
import {
  createSalaryProfileSchema,
  requestAdvanceSchema,
  reviewAdvanceSchema,
  addStaffDueSchema,
  generatePayrollSchema,
  payrollIdParamSchema,
} from './payroll.schema';
import StaffProfileModel from '../staff/staff.model';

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

    const page = parseInt(String(req.query.page || '1'), 10);
    const limit = parseInt(String(req.query.limit || '20'), 10);
    const sortBy = String(req.query.sortBy || 'period');
    const sortOrder = (String(req.query.sortOrder || 'desc') as 'asc' | 'desc');

    const result = await payrollService.listPayments(req.restaurantId, req.branchId, {
      page,
      limit,
      sortBy,
      sortOrder,
    });

    res.json(new ApiResponse('Payments retrieved', result));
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