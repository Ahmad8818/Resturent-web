import { z } from 'zod';

export const updateSettingsSchema = z.object({
    currency: z.string().min(1).max(10).optional(),
    timezone: z.string().min(1).max(50).optional(),
    taxRate: z.number().nonnegative().optional(),
    lateCheckInGraceMinutes: z.number().int().nonnegative().optional(),
    overtimeThresholdMinutes: z.number().int().nonnegative().optional(),
    leaveApproverRole: z.string().min(1).optional(),
    advanceApproverRole: z.string().min(1).optional(),
});
export type UpdateSettingsDto = z.infer<typeof updateSettingsSchema>;
