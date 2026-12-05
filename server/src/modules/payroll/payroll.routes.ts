
import { Router } from 'express';
import {
  createSalaryProfile,
  updateSalaryProfile,
  listSalaryProfiles,
  getSalaryProfileDetails,
  requestAdvance,
  reviewAdvance,
  listAdvanceRequests,
  getAdvanceDetails,
  addStaffDue,
  listStaffDues,
  getDueDetails,
  generatePayroll,
  getPayrollSummary,
  listPayments,
  getPaymentDetails,
  markPaymentAsPaid,
} from './payroll.controller';
import { authenticateAndAuthorize, requirePermission, requireRole } from '../../middleware/authenticateAndAuthorize';
import validateReq, { ValidationSource } from '../../middleware/validateReq';
import {
  createSalaryProfileSchema,
  updateSalaryProfileSchema,
  requestAdvanceSchema,
  reviewAdvanceSchema,
  addStaffDueSchema,
  generatePayrollSchema,
  payrollIdParamSchema,
} from './payroll.schema';
import asyncHandler from '../../utils/asyncHandler';

const router = Router();

router.use(authenticateAndAuthorize);
router.use(requireRole('admin','manager'));

router.post(
  '/salary-profile',
  requirePermission('payroll.manage'),
  validateReq(createSalaryProfileSchema),
  asyncHandler(createSalaryProfile),
);

router.patch(
  '/salary-profiles/:id',
  requirePermission('payroll.manage'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  validateReq(updateSalaryProfileSchema),
  asyncHandler(updateSalaryProfile),
);

router.get(
  '/salary-profiles',
  requirePermission('payroll.view', 'payroll.manage'),
  asyncHandler(listSalaryProfiles),
);

router.get(
  '/salary-profiles/:id',
  requirePermission('payroll.view', 'payroll.manage'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(getSalaryProfileDetails),
);

router.post(
  '/advance/request',
  requirePermission('payroll.manage'),
  validateReq(requestAdvanceSchema),
  asyncHandler(requestAdvance),
);

router.get(
  '/advances',
  requirePermission('payroll.view', 'payroll.manage'),
  asyncHandler(listAdvanceRequests),
);

router.get(
  '/advances/:id',
  requirePermission('payroll.view', 'payroll.manage'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(getAdvanceDetails),
);

router.patch(
  '/advance/:id/review',
  requirePermission('payroll.manage'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  validateReq(reviewAdvanceSchema),
  asyncHandler(reviewAdvance),
);

router.post(
  '/due',
  requirePermission('payroll.manage'),
  validateReq(addStaffDueSchema),
  asyncHandler(addStaffDue),
);

router.get(
  '/dues',
  requirePermission('payroll.view', 'payroll.manage'),
  asyncHandler(listStaffDues),
);

router.get(
  '/dues/:id',
  requirePermission('payroll.view', 'payroll.manage'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(getDueDetails),
);

router.post(
  '/generate',
  requirePermission('payroll.manage'),
  validateReq(generatePayrollSchema),
  asyncHandler(generatePayroll),
);

router.get(
  '/summary',
  requirePermission('payroll.view', 'payroll.manage'),
  asyncHandler(getPayrollSummary),
);

router.get(
  '/payments',
  requirePermission('payroll.view', 'payroll.manage'),
  asyncHandler(listPayments),
);

router.get(
  '/payments/:id',
  requirePermission('payroll.view', 'payroll.manage'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(getPaymentDetails),
);

router.patch(
  '/payments/:id/mark-paid',
  requirePermission('payroll.manage'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(markPaymentAsPaid),
);

export default router;