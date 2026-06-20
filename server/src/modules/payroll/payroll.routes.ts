// import { Router } from 'express';
// import {
//     createSalaryProfile,
//     requestAdvance,
//     reviewAdvance,
//     addStaffDue,
//     generatePayroll,
//     getPayrollSummary,
//     listPayments,
//     markPaymentAsPaid,
// } from './payroll.controller';
// import { authenticateAndAuthorize, requirePermission } from '../../middleware/authenticateAndAuthorize';
// import validateReq, { ValidationSource } from '../../middleware/validateReq';
// import {
//     createSalaryProfileSchema,
//     requestAdvanceSchema,
//     reviewAdvanceSchema,
//     addStaffDueSchema,
//     generatePayrollSchema,
//     payrollIdParamSchema,
// } from './payroll.schema';
// import asyncHandler from '../../utils/asyncHandler';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * PAYROLL ROUTES
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Routes for payroll management:
//  * - Salary profile management
//  * - Advance payment requests
//  * - Staff dues tracking
//  * - Payroll generation
//  */

// const router = Router();

// /**
//  * Middleware: Authenticate all requests
//  */
// router.use(authenticateAndAuthorize);

// // ─── SALARY PROFILE ROUTES ────────────────────────────────────────────────────

// /**
//  * POST /api/payroll/salary-profile
//  * Create salary profile
//  */
// router.post(
//     '/salary-profile',
//     requirePermission('payroll.create'),
//     validateReq(createSalaryProfileSchema),
//     asyncHandler(createSalaryProfile)
// );

// // ─── ADVANCE PAYMENT ROUTES ───────────────────────────────────────────────────

// /**
//  * POST /api/payroll/advance/request
//  * Request advance payment
//  */
// router.post(
//     '/advance/request',
//     requirePermission('payroll.request_advance'),
//     validateReq(requestAdvanceSchema),
//     asyncHandler(requestAdvance)
// );

// /**
//  * PATCH /api/payroll/advance/:id/review
//  * Review advance request (approve/reject)
//  */
// router.patch(
//     '/advance/:id/review',
//     requirePermission('payroll.approve_advance'),
//     validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
//     validateReq(reviewAdvanceSchema),
//     asyncHandler(reviewAdvance)
// );

// // ─── STAFF DUE ROUTES ────────────────────────────────────────────────────────

// /**
//  * POST /api/payroll/due
//  * Add staff due
//  */
// router.post(
//     '/due',
//     requirePermission('payroll.create_due'),
//     validateReq(addStaffDueSchema),
//     asyncHandler(addStaffDue)
// );

// // ─── PAYROLL GENERATION ROUTES ───────────────────────────────────────────────

// /**
//  * POST /api/payroll/generate
//  * Generate payroll for period
//  */
// router.post(
//     '/generate',
//     requirePermission('payroll.generate'),
//     validateReq(generatePayrollSchema),
//     asyncHandler(generatePayroll)
// );

// /**
//  * GET /api/payroll/summary
//  * Get payroll summary for period
//  */
// router.get(
//     '/summary',
//     requirePermission('payroll.view'),
//     asyncHandler(getPayrollSummary)
// );

// // ─── PAYMENT MANAGEMENT ROUTES ────────────────────────────────────────────────

// /**
//  * GET /api/payroll/payments
//  * List salary payments
//  */
// router.get(
//     '/payments',
//     requirePermission('payroll.view'),
//     asyncHandler(listPayments)
// );

// /**
//  * PATCH /api/payroll/payments/:id/mark-paid
//  * Mark payment as paid
//  */
// router.patch(
//     '/payments/:id/mark-paid',
//     requirePermission('payroll.edit'),
//     validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
//     asyncHandler(markPaymentAsPaid)
// );

// export default router;


import { Router } from 'express';
import {
  createSalaryProfile,
  requestAdvance,
  reviewAdvance,
  addStaffDue,
  generatePayroll,
  getPayrollSummary,
  listPayments,
  markPaymentAsPaid,
} from './payroll.controller';
import { authenticateAndAuthorize, requirePermission } from '../../middleware/authenticateAndAuthorize';
import validateReq, { ValidationSource } from '../../middleware/validateReq';
import {
  createSalaryProfileSchema,
  requestAdvanceSchema,
  reviewAdvanceSchema,
  addStaffDueSchema,
  generatePayrollSchema,
  payrollIdParamSchema,
} from './payroll.schema';
import asyncHandler from '../../utils/asyncHandler';

const router = Router();

router.use(authenticateAndAuthorize);

router.post(
  '/salary-profile',
  requirePermission('payroll.create'),
  validateReq(createSalaryProfileSchema),
  asyncHandler(createSalaryProfile),
);

router.post(
  '/advance/request',
  requirePermission('payroll.request_advance'),
  validateReq(requestAdvanceSchema),
  asyncHandler(requestAdvance),
);

router.patch(
  '/advance/:id/review',
  requirePermission('payroll.approve_advance'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  validateReq(reviewAdvanceSchema),
  asyncHandler(reviewAdvance),
);

router.post(
  '/due',
  requirePermission('payroll.create_due'),
  validateReq(addStaffDueSchema),
  asyncHandler(addStaffDue),
);

router.post(
  '/generate',
  requirePermission('payroll.generate'),
  validateReq(generatePayrollSchema),
  asyncHandler(generatePayroll),
);

router.get(
  '/summary',
  requirePermission('payroll.view'),
  asyncHandler(getPayrollSummary),
);

router.get(
  '/payments',
  requirePermission('payroll.view'),
  asyncHandler(listPayments),
);

router.patch(
  '/payments/:id/mark-paid',
  requirePermission('payroll.edit'),
  validateReq(payrollIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(markPaymentAsPaid),
);

export default router;