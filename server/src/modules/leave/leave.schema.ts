// import { z } from 'zod';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * LEAVE SCHEMA - Zod Validation Schemas
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Comprehensive validation for all leave-related endpoints.
//  * - Type-safe validation
//  * - Automatic type transformation
//  * - Prevents injection attacks
//  */

// // ─── VALIDATORS ────────────────────────────────────────────────────────────────

// const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const leaveTypeEnum = z.enum([
//     'annual',
//     'sick',
//     'casual',
//     'unpaid',
//     'emergency',
//     'maternity',
//     'paternity',
// ]);

// const leaveStatusEnum = z.enum(['pending', 'approved', 'rejected', 'cancelled']);

// // ─── CREATE / UPDATE SCHEMAS ──────────────────────────────────────────────────

// /**
//  * Create leave request
//  */
// export const createLeaveSchema = z.object({
//     staffProfileId: mongoId.describe('Staff profile ID'),
//     leaveType: leaveTypeEnum.describe('Type of leave'),
//     dateFrom: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .describe('Leave start date'),
//     dateTo: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .describe('Leave end date'),
//     reason: z
//         .string()
//         .min(10, 'Reason must be at least 10 characters')
//         .max(1000, 'Reason cannot exceed 1000 characters')
//         .describe('Reason for leave'),
//     isPaid: z
//         .boolean()
//         .default(true)
//         .describe('Is this paid leave?'),
// });

// export type CreateLeaveInput = z.infer<typeof createLeaveSchema>;

// // ─── REVIEW SCHEMAS ───────────────────────────────────────────────────────────

// /**
//  * Approve/Reject leave
//  */
// export const reviewLeaveSchema = z.object({
//     status: leaveStatusEnum.optional().describe('New leave status'),
//     rejectionReason: z
//         .string()
//         .min(5, 'Rejection reason must be at least 5 characters')
//         .max(500, 'Rejection reason cannot exceed 500 characters')
//         .optional()
//         .describe('Reason for rejection'),
//     isPaid: z
//         .boolean()
//         .default(true)
//         .optional()
//         .describe('Is this paid leave?'),
// });

// export type ReviewLeaveInput = z.infer<typeof reviewLeaveSchema>;

// // ─── QUERY / LIST SCHEMAS ────────────────────────────────────────────────────

// /**
//  * Leave list query parameters
//  */
// export const leaveListQuerySchema = z.object({
//     staffProfileId: mongoId.optional().describe('Filter by staff profile'),
//     status: leaveStatusEnum.optional().describe('Filter by status'),
//     startDate: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .default(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
//         .describe('Start date for range'),
//     endDate: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .default(new Date())
//         .describe('End date for range'),
//     page: z
//         .union([z.string(), z.number()])
//         .transform((val) => parseInt(String(val), 10))
//         .default(1)
//         .describe('Page number'),
//     limit: z
//         .union([z.string(), z.number()])
//         .transform((val) => parseInt(String(val), 10))
//         .default(30)
//         .describe('Records per page'),
//     sortBy: z.string().default('dateFrom').describe('Sort field'),
//     sortOrder: z
//         .enum(['asc', 'desc'])
//         .default('desc')
//         .describe('Sort order'),
// });

// export type LeaveListQueryInput = z.infer<typeof leaveListQuerySchema>;

// // ─── PARAM SCHEMAS ────────────────────────────────────────────────────────────

// /**
//  * Leave ID parameter
//  */
// export const leaveIdParamSchema = z.object({
//     id: mongoId.describe('Leave request ID'),
// });

// export type LeaveIdParam = z.infer<typeof leaveIdParamSchema>;


// import { z } from 'zod';

// const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const leaveTypeEnum = z.enum([
//   'annual',
//   'sick',
//   'casual',
//   'unpaid',
//   'emergency',
//   'maternity',
//   'paternity',
// ]);

// const leaveStatusEnum = z.enum(['pending', 'approved', 'rejected', 'cancelled']);

// const flexibleDate = z.preprocess((value) => {
//   if (value instanceof Date) return value;

//   if (typeof value === 'string') {
//     const trimmed = value.trim();

//     if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
//       return new Date(`${trimmed}T00:00:00.000Z`);
//     }

//     const parsed = new Date(trimmed);
//     if (!Number.isNaN(parsed.getTime())) return parsed;
//   }

//   if (typeof value === 'number') {
//     const parsed = new Date(value);
//     if (!Number.isNaN(parsed.getTime())) return parsed;
//   }

//   return value;
// }, z.date());

// export const createLeaveSchema = z
//   .object({
//     staffProfileId: mongoId.optional(),
//     leaveType: leaveTypeEnum,
//     dateFrom: flexibleDate,
//     dateTo: flexibleDate,
//     reason: z.string().min(10, 'Reason must be at least 10 characters').max(1000),
//     isPaid: z.boolean().default(true),
//   })
//   .strict();

// export type CreateLeaveInput = z.infer<typeof createLeaveSchema>;

// export const reviewLeaveSchema = z
//   .object({
//     isPaid: z.boolean().optional(),
//     rejectionReason: z.string().min(5).max(500).optional(),
//   })
//   .strict();

// export type ReviewLeaveInput = z.infer<typeof reviewLeaveSchema>;

// export const leaveListQuerySchema = z
//   .object({
//     staffProfileId: mongoId.optional(),
//     status: leaveStatusEnum.optional(),
//     startDate: flexibleDate.optional(),
//     endDate: flexibleDate.optional(),
//     page: z.union([z.string(), z.number()]).transform((val) => parseInt(String(val), 10)).default(1),
//     limit: z.union([z.string(), z.number()]).transform((val) => parseInt(String(val), 10)).default(30),
//     sortBy: z.string().default('dateFrom'),
//     sortOrder: z.enum(['asc', 'desc']).default('desc'),
//   })
//   .strict();

// export type LeaveListQueryInput = z.infer<typeof leaveListQuerySchema>;

// export const leaveIdParamSchema = z
//   .object({
//     id: mongoId,
//   })
//   .strict();

// export type LeaveIdParam = z.infer<typeof leaveIdParamSchema>;



// server/src/modules/leave/leave.schema.ts
import { z } from 'zod';

const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

const leaveTypeEnum = z.enum([
  'annual',
  'sick',
  'casual',
  'unpaid',
  'emergency',
  'maternity',
  'paternity',
]);

const leaveStatusEnum = z.enum(['pending', 'approved', 'rejected', 'cancelled']);

const flexibleDate = z.preprocess((value) => {
  if (value instanceof Date) return value;

  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return new Date(`${trimmed}T00:00:00.000Z`);
    }

    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  if (typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  return value;
}, z.date());

export const createLeaveSchema = z
  .object({
    staffProfileId: mongoId.optional(),
    leaveType: leaveTypeEnum,
    dateFrom: flexibleDate,
    dateTo: flexibleDate,
    reason: z.string().min(10, 'Reason must be at least 10 characters').max(1000),
    isPaid: z.boolean().default(true),
  })
  .strict();

export type CreateLeaveInput = z.infer<typeof createLeaveSchema>;

export const reviewLeaveSchema = z
  .object({
    isPaid: z.boolean().optional(),
    rejectionReason: z.string().min(5).max(500).optional(),
  })
  .strict();

export type ReviewLeaveInput = z.infer<typeof reviewLeaveSchema>;

export const leaveListQuerySchema = z
  .object({
    staffProfileId: mongoId.optional(),
    status: leaveStatusEnum.optional(),
    search: z.string().trim().max(100).optional(),
    startDate: flexibleDate.optional(),
    endDate: flexibleDate.optional(),
    page: z.union([z.string(), z.number()]).transform((val) => parseInt(String(val), 10)).default(1),
    limit: z.union([z.string(), z.number()]).transform((val) => parseInt(String(val), 10)).default(30),
    sortBy: z.string().default('dateFrom'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  })
  .strict();

export type LeaveListQueryInput = z.infer<typeof leaveListQuerySchema>;

export const leaveIdParamSchema = z
  .object({
    id: mongoId,
  })
  .strict();

export type LeaveIdParam = z.infer<typeof leaveIdParamSchema>;