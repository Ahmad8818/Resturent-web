import { z } from 'zod';

const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

const salaryTypeEnum = z.enum(['monthly', 'daily', 'hourly']);
const paymentMethodEnum = z.enum(['bank_transfer', 'cash', 'cheque']);
const dueTypeEnum = z.enum(['uniform', 'food', 'damage', 'loan', 'other']);

function toNumber(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function roundMoney(value: unknown) {
  return Math.round(toNumber(value, 0));
}

const moneyField = z
  .union([z.string(), z.number()])
  .transform((val) => roundMoney(val));

const hoursField = z
  .union([z.string(), z.number()])
  .transform((val) => {
    const n = parseInt(String(val), 10);
    return Number.isFinite(n) ? n : 8;
  });

export const createSalaryProfileSchema = z
  .object({
    staffProfileId: mongoId,
    salaryType: salaryTypeEnum,
    baseAmount: moneyField.refine((val) => val > 0, 'Base amount must be greater than 0'),
    standardHoursPerDay: hoursField.default(8),
    paymentMethod: paymentMethodEnum.default('cash'),
    bankName: z.string().trim().optional(),
    accountTitle: z.string().trim().optional(),
    accountNumber: z.string().trim().optional(),
    iban: z.string().trim().optional(),
  })
  .strict();

export type CreateSalaryProfileInput = z.infer<typeof createSalaryProfileSchema>;

export const updateSalaryProfileSchema = z
  .object({
    salaryType: salaryTypeEnum.optional(),
    baseAmount: moneyField.optional(),
    standardHoursPerDay: hoursField.optional(),
    paymentMethod: paymentMethodEnum.optional(),
    bankName: z.string().trim().optional(),
    accountTitle: z.string().trim().optional(),
    accountNumber: z.string().trim().optional(),
    iban: z.string().trim().optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export type UpdateSalaryProfileInput = z.infer<typeof updateSalaryProfileSchema>;

export const requestAdvanceSchema = z
  .object({
    staffProfileId: mongoId,
    amount: moneyField.refine((val) => val > 0, 'Amount must be greater than 0'),
    reason: z.string().trim().min(10).max(500),
  })
  .strict();

export type RequestAdvanceInput = z.infer<typeof requestAdvanceSchema>;

export const reviewAdvanceSchema = z
  .object({
    status: z.enum(['approved', 'rejected']),
    amountApproved: moneyField.optional(),
    monthlyDeduction: moneyField.optional(),
    rejectionReason: z.string().trim().max(500).optional(),
  })
  .strict();

export type ReviewAdvanceInput = z.infer<typeof reviewAdvanceSchema>;

export const addStaffDueSchema = z
  .object({
    staffProfileId: mongoId,
    dueType: dueTypeEnum,
    description: z.string().trim().min(5).max(500),
    totalAmount: moneyField.refine((val) => val > 0, 'Amount must be greater than 0'),
  })
  .strict();

export type AddStaffDueInput = z.infer<typeof addStaffDueSchema>;

export const generatePayrollSchema = z
  .object({
    period: z.string().regex(/^\d{4}-\d{2}$/, 'Period must be in YYYY-MM format'),
    staffProfileId: mongoId.optional(),
  })
  .strict();

export type GeneratePayrollInput = z.infer<typeof generatePayrollSchema>;

export const payrollIdParamSchema = z
  .object({
    id: mongoId,
  })
  .strict();

export type PayrollIdParam = z.infer<typeof payrollIdParamSchema>;