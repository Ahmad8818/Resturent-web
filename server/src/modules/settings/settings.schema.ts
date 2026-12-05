import { z } from 'zod';

export const checkoutCurrencies = ['PKR', 'USD', 'EUR'] as const;
export const currencyRateSchema = z.object({
    currency: z.enum(checkoutCurrencies),
    pkrPerUnit: z.number().min(0.000001).max(1_000_000).multipleOf(0.000001),
    deliveryFee: z.number().min(0).max(1_000_000).multipleOf(0.01),
    rounding: z.enum(['nearest', 'up', 'down']),
}).strict().refine(rate => rate.currency !== 'PKR' || rate.pkrPerUnit === 1, 'PKR exchange rate must be 1.');
export type CurrencyRate = z.infer<typeof currencyRateSchema>;

export const updateSettingsSchema = z.object({
    currency: z.enum(checkoutCurrencies).optional(),
    checkoutRate: currencyRateSchema.optional(),
    timezone: z.string().min(1).max(50).optional(),
    taxRate: z.number().nonnegative().optional(),
    lateCheckInGraceMinutes: z.number().int().nonnegative().optional(),
    overtimeThresholdMinutes: z.number().int().nonnegative().optional(),
    leaveApproverRole: z.string().min(1).optional(),
    advanceApproverRole: z.string().min(1).optional(),
});
export type UpdateSettingsDto = z.infer<typeof updateSettingsSchema>;
