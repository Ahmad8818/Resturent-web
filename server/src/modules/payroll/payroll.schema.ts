// import { z } from 'zod';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * PAYROLL SCHEMA - Zod Validation Schemas
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Comprehensive validation for all payroll-related endpoints.
//  * - Type-safe validation
//  * - Automatic type transformation
//  * - Prevents injection attacks
//  */

// // ─── VALIDATORS ────────────────────────────────────────────────────────────────

// const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const salaryTypeEnum = z.enum(['monthly', 'daily', 'hourly']).describe('Salary type');

// const paymentMethodEnum = z.enum(['bank_transfer', 'cash', 'cheque']).describe('Payment method');

// const dueTypeEnum = z
//     .enum(['uniform', 'food', 'damage', 'loan', 'other'])
//     .describe('Type of due');

// // ─── SALARY PROFILE SCHEMAS ───────────────────────────────────────────────────

// /**
//  * Create salary profile
//  */
// export const createSalaryProfileSchema = z.object({
//     staffProfileId: mongoId.describe('Staff profile ID'),
//     salaryType: salaryTypeEnum,
//     baseAmount: z
//         .union([z.string(), z.number()])
//         .transform((val) => parseFloat(String(val)))
//         .refine((val) => val > 0, 'Base amount must be greater than 0')
//         .describe('Base salary amount'),
//     standardHoursPerDay: z
//         .union([z.string(), z.number()])
//         .transform((val) => parseInt(String(val), 10))
//         .default(8)
//         .describe('Standard working hours per day'),
//     paymentMethod: paymentMethodEnum.default('cash'),
//     bankName: z.string().trim().optional().describe('Bank name'),
//     accountTitle: z.string().trim().optional().describe('Account holder name'),
//     accountNumber: z.string().trim().optional().describe('Account number'),
//     iban: z.string().trim().optional().describe('IBAN'),
// });

// export type CreateSalaryProfileInput = z.infer<typeof createSalaryProfileSchema>;

// // ─── ADVANCE PAYMENT SCHEMAS ──────────────────────────────────────────────────

// /**
//  * Request advance payment
//  */
// export const requestAdvanceSchema = z.object({
//     staffProfileId: mongoId.describe('Staff profile ID'),
//     amount: z
//         .union([z.string(), z.number()])
//         .transform((val) => parseFloat(String(val)))
//         .refine((val) => val > 0, 'Amount must be greater than 0')
//         .describe('Advance amount requested'),
//     reason: z
//         .string()
//         .trim()
//         .min(10, 'Reason must be at least 10 characters')
//         .max(500, 'Reason cannot exceed 500 characters')
//         .describe('Reason for advance'),
// });

// export type RequestAdvanceInput = z.infer<typeof requestAdvanceSchema>;

// /**
//  * Review advance request
//  */
// export const reviewAdvanceSchema = z.object({
//     status: z.enum(['approved', 'rejected']).describe('Review status'),
//     amountApproved: z
//         .union([z.string(), z.number()])
//         .transform((val) => parseFloat(String(val)))
//         .optional()
//         .describe('Approved amount'),
//     monthlyDeduction: z
//         .union([z.string(), z.number()])
//         .transform((val) => parseFloat(String(val)))
//         .optional()
//         .describe('Monthly deduction amount'),
//     rejectionReason: z
//         .string()
//         .trim()
//         .max(500, 'Rejection reason cannot exceed 500 characters')
//         .optional()
//         .describe('Reason for rejection'),
// });

// export type ReviewAdvanceInput = z.infer<typeof reviewAdvanceSchema>;

// // ─── STAFF DUE SCHEMAS ────────────────────────────────────────────────────────

// /**
//  * Add staff due
//  */
// export const addStaffDueSchema = z.object({
//     staffProfileId: mongoId.describe('Staff profile ID'),
//     dueType: dueTypeEnum,
//     description: z
//         .string()
//         .trim()
//         .min(5, 'Description must be at least 5 characters')
//         .max(500, 'Description cannot exceed 500 characters')
//         .describe('Due description'),
//     totalAmount: z
//         .union([z.string(), z.number()])
//         .transform((val) => parseFloat(String(val)))
//         .refine((val) => val > 0, 'Amount must be greater than 0')
//         .describe('Total due amount'),
// });

// export type AddStaffDueInput = z.infer<typeof addStaffDueSchema>;

// // ─── PAYROLL GENERATION SCHEMAS ───────────────────────────────────────────────

// /**
//  * Generate payroll
//  */
// export const generatePayrollSchema = z.object({
//     period: z
//         .string()
//         .regex(/^\d{4}-\d{2}$/, 'Period must be in YYYY-MM format')
//         .describe('Payroll period'),
//     staffProfileId: mongoId
//         .optional()
//         .describe('Optional: process for specific staff only'),
// });

// export type GeneratePayrollInput = z.infer<typeof generatePayrollSchema>;

// // ─── PARAM SCHEMAS ────────────────────────────────────────────────────────────

// /**
//  * Payroll ID parameter
//  */
// export const payrollIdParamSchema = z.object({
//     id: mongoId.describe('Payroll record ID'),
// });

// export type PayrollIdParam = z.infer<typeof payrollIdParamSchema>;



import { z } from 'zod';

const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');
const salaryTypeEnum = z.enum(['monthly', 'daily', 'hourly']);
const paymentMethodEnum = z.enum(['bank_transfer', 'cash', 'cheque']);
const dueTypeEnum = z.enum(['uniform', 'food', 'damage', 'loan', 'other']);

export const createSalaryProfileSchema = z.object({
  staffProfileId: mongoId,
  salaryType: salaryTypeEnum,
  baseAmount: z.union([z.string(), z.number()]).transform((val) => parseFloat(String(val))).refine((val) => val > 0, 'Base amount must be greater than 0'),
  standardHoursPerDay: z.union([z.string(), z.number()]).transform((val) => parseInt(String(val), 10)).default(8),
  paymentMethod: paymentMethodEnum.default('cash'),
  bankName: z.string().trim().optional(),
  accountTitle: z.string().trim().optional(),
  accountNumber: z.string().trim().optional(),
  iban: z.string().trim().optional(),
});

export type CreateSalaryProfileInput = z.infer<typeof createSalaryProfileSchema>;

export const requestAdvanceSchema = z.object({
  staffProfileId: mongoId,
  amount: z.union([z.string(), z.number()]).transform((val) => parseFloat(String(val))).refine((val) => val > 0, 'Amount must be greater than 0'),
  reason: z.string().trim().min(10).max(500),
});

export type RequestAdvanceInput = z.infer<typeof requestAdvanceSchema>;

export const reviewAdvanceSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  amountApproved: z.union([z.string(), z.number()]).transform((val) => parseFloat(String(val))).optional(),
  monthlyDeduction: z.union([z.string(), z.number()]).transform((val) => parseFloat(String(val))).optional(),
  rejectionReason: z.string().trim().max(500).optional(),
});

export type ReviewAdvanceInput = z.infer<typeof reviewAdvanceSchema>;

export const addStaffDueSchema = z.object({
  staffProfileId: mongoId,
  dueType: dueTypeEnum,
  description: z.string().trim().min(5).max(500),
  totalAmount: z.union([z.string(), z.number()]).transform((val) => parseFloat(String(val))).refine((val) => val > 0, 'Amount must be greater than 0'),
});

export type AddStaffDueInput = z.infer<typeof addStaffDueSchema>;

export const generatePayrollSchema = z.object({
  period: z.string().regex(/^\d{4}-\d{2}$/, 'Period must be in YYYY-MM format'),
  staffProfileId: mongoId.optional(),
});

export type GeneratePayrollInput = z.infer<typeof generatePayrollSchema>;

export const payrollIdParamSchema = z.object({
  id: mongoId,
});

export type PayrollIdParam = z.infer<typeof payrollIdParamSchema>;