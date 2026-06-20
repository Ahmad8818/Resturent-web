// import { z } from 'zod';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * ATTENDANCE SCHEMA - Zod Validation Schemas
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Comprehensive validation for all attendance-related endpoints.
//  * - Type-safe validation
//  * - Automatic type transformation
//  * - Prevents injection attacks
//  */

// // ─── VALIDATORS ────────────────────────────────────────────────────────────────

// const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const attendanceStatusEnum = z.enum(['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday', 'sick']);

// // ─── CREATE / UPDATE SCHEMAS ──────────────────────────────────────────────────

// /**
//  * Create attendance record
//  */
// export const createAttendanceSchema = z.object({
//     staffProfileId: mongoId.describe('Staff profile ID'),
//     userId: mongoId.optional().describe('User ID (auto-linked if not provided)'),
//     date: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .describe('Attendance date'),
//     status: attendanceStatusEnum.default('absent').describe('Attendance status'),
//     checkIn: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .optional()
//         .describe('Check-in timestamp'),
//     checkOut: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .optional()
//         .describe('Check-out timestamp'),
//     lateMinutes: z.number().min(0).default(0).describe('Minutes late'),
//     overtimeMinutes: z.number().min(0).default(0).describe('Overtime minutes'),
//     notes: z.string().max(500).optional().describe('Notes or reason'),
// });

// export type CreateAttendanceInput = z.infer<typeof createAttendanceSchema>;

// const flexibleDate = z.union([
//   z.date(),
//   z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform((val) => new Date(`${val}T00:00:00.000Z`)),
//   z.string().datetime().transform((val) => new Date(val)),
// ]);
// // ─── CHECK-IN / CHECK-OUT SCHEMAS ────────────────────────────────────────────

// /**
//  * Mark check-in
//  */
// export const markCheckInSchema = z.object({
//     checkInTime: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .optional()
//         .describe('Check-in time (defaults to now)'),
//     isManual: z.boolean().default(false).describe('Is manual entry'),
// });

// export type MarkCheckInInput = z.infer<typeof markCheckInSchema>;

// /**
//  * Mark check-out
//  */
// export const markCheckOutSchema = z.object({
//     checkOutTime: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .optional()
//         .describe('Check-out time (defaults to now)'),
// });

// export type MarkCheckOutInput = z.infer<typeof markCheckOutSchema>;

// // ─── QUERY / LIST SCHEMAS ────────────────────────────────────────────────────

// /**
//  * Attendance list query parameters
//  */
// export const attendanceListQuerySchema = z.object({
//     staffProfileId: mongoId.optional().describe('Filter by staff profile'),
//     date: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .optional()
//         .describe('Filter by specific date'),
//     startDate: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .default(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
//         .describe('Start date for range (defaults to 1st of current month)'),
//     endDate: z
//         .union([z.string().datetime(), z.date()])
//         .transform((val) => new Date(val))
//         .default(new Date())
//         .describe('End date for range (defaults to today)'),
//     status: attendanceStatusEnum.optional().describe('Filter by status'),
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
//     sortBy: z.string().default('date').describe('Sort field'),
//     sortOrder: z.enum(['asc', 'desc']).default('desc').describe('Sort order'),
// });

// export type AttendanceListQueryInput = z.infer<typeof attendanceListQuerySchema>;

// // ─── PARAM SCHEMAS ────────────────────────────────────────────────────────────

// /**
//  * Attendance ID parameter
//  */
// export const attendanceIdParamSchema = z.object({
//     id: mongoId.describe('Attendance record ID'),
// });

// export type AttendanceIdParam = z.infer<typeof attendanceIdParamSchema>;

// // ─── ERROR HANDLING ────────────────────────────────────────────────────────────

// /**
//  * Format validation error for API response
//  */
// export function formatValidationError(error: z.ZodError): Record<string, string[]> {
//     const formatted: Record<string, string[]> = {};
//     error.issues.forEach((err: z.ZodIssue) => {
//         const path = err.path.join('.');
//         if (!formatted[path]) {
//             formatted[path] = [];
//         }
//         formatted[path].push(err.message);
//     });
//     return formatted;
// }


// import { z } from 'zod';

// const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const attendanceStatusEnum = z.enum([
//   'present',
//   'absent',
//   'late',
//   'half_day',
//   'on_leave',
//   'holiday',
//   'sick',
// ]);

// const flexibleDate = z.preprocess((value) => {
//   if (value instanceof Date) return value;

//   if (typeof value === 'string') {
//     const trimmed = value.trim();

//     // Accept YYYY-MM-DD from <input type="date">
//     if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
//       return new Date(`${trimmed}T00:00:00.000Z`);
//     }

//     // Accept ISO datetime
//     const parsed = new Date(trimmed);
//     if (!Number.isNaN(parsed.getTime())) return parsed;
//   }

//   if (typeof value === 'number') {
//     const parsed = new Date(value);
//     if (!Number.isNaN(parsed.getTime())) return parsed;
//   }

//   return value;
// }, z.date());

// export const createAttendanceSchema = z.object({
//   staffProfileId: mongoId.describe('Staff profile ID'),
//   userId: mongoId.optional().describe('User ID (auto-linked if not provided)'),
//   date: flexibleDate.describe('Attendance date'),
//   status: attendanceStatusEnum.default('absent').describe('Attendance status'),
//   checkIn: flexibleDate.optional().describe('Check-in timestamp'),
//   checkOut: flexibleDate.optional().describe('Check-out timestamp'),
//   lateMinutes: z.number().min(0).default(0).describe('Minutes late'),
//   overtimeMinutes: z.number().min(0).default(0).describe('Overtime minutes'),
//   notes: z.string().max(500).optional().describe('Notes or reason'),
// });

// export type CreateAttendanceInput = z.infer<typeof createAttendanceSchema>;

// export const markCheckInSchema = z.object({
//   checkInTime: flexibleDate.optional().describe('Check-in time (defaults to now)'),
//   isManual: z.boolean().default(false).describe('Is manual entry'),
// });

// export type MarkCheckInInput = z.infer<typeof markCheckInSchema>;

// export const markCheckOutSchema = z.object({
//   checkOutTime: flexibleDate.optional().describe('Check-out time (defaults to now)'),
// });

// export type MarkCheckOutInput = z.infer<typeof markCheckOutSchema>;

// export const attendanceListQuerySchema = z.object({
//   staffProfileId: mongoId.optional().describe('Filter by staff profile'),

//   // Accept date-only strings from frontend
//   date: flexibleDate.optional().describe('Filter by specific date'),

//   // Optional range filters
//   startDate: flexibleDate.optional().describe('Start date for range'),
//   endDate: flexibleDate.optional().describe('End date for range'),

//   status: attendanceStatusEnum.optional().describe('Filter by status'),

//   page: z
//     .union([z.string(), z.number()])
//     .transform((val) => parseInt(String(val), 10))
//     .default(1)
//     .describe('Page number'),

//   limit: z
//     .union([z.string(), z.number()])
//     .transform((val) => parseInt(String(val), 10))
//     .default(30)
//     .describe('Records per page'),

//   sortBy: z.string().default('date').describe('Sort field'),
//   sortOrder: z.enum(['asc', 'desc']).default('desc').describe('Sort order'),
// });

// export type AttendanceListQueryInput = z.infer<typeof attendanceListQuerySchema>;

// export const attendanceIdParamSchema = z.object({
//   id: mongoId.describe('Attendance record ID'),
// });

// export type AttendanceIdParam = z.infer<typeof attendanceIdParamSchema>;

// export function formatValidationError(error: z.ZodError): Record<string, string[]> {
//   const formatted: Record<string, string[]> = {};
//   error.issues.forEach((err) => {
//     const path = err.path.join('.');
//     if (!formatted[path]) formatted[path] = [];
//     formatted[path].push(err.message);
//   });
//   return formatted;
// }




// import { z } from 'zod';

// const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const attendanceStatusEnum = z.enum([
//   'present',
//   'absent',
//   'late',
//   'half_day',
//   'on_leave',
//   'holiday',
//   'sick',
// ]);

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

// export const createAttendanceSchema = z
//   .object({
//     staffProfileId: mongoId,
//     userId: mongoId.optional(),
//     date: flexibleDate,
//     status: attendanceStatusEnum.default('present'),
//     checkIn: flexibleDate.optional(),
//     checkOut: flexibleDate.optional(),
//     notes: z.string().max(500).optional(),
//   })
//   .strict();

// export type CreateAttendanceInput = z.infer<typeof createAttendanceSchema>;

// export const markCheckInSchema = z
//   .object({
//     checkInTime: flexibleDate.optional(),
//     isManual: z.boolean().default(false),
//   })
//   .strict();

// export type MarkCheckInInput = z.infer<typeof markCheckInSchema>;

// export const markCheckOutSchema = z
//   .object({
//     checkOutTime: flexibleDate.optional(),
//   })
//   .strict();

// export type MarkCheckOutInput = z.infer<typeof markCheckOutSchema>;

// export const attendanceListQuerySchema = z.object({
//   staffProfileId: mongoId.optional(),

//   branchId: mongoId.optional(),

//   date: flexibleDate.optional(),

//   startDate: flexibleDate.optional(),

//   endDate: flexibleDate.optional(),

//   status: attendanceStatusEnum.optional(),

//   page: z
//     .union([z.string(), z.number()])
//     .transform((val)=>parseInt(String(val),10))
//     .default(1),

//   limit: z
//     .union([z.string(), z.number()])
//     .transform((val)=>parseInt(String(val),10))
//     .default(30),

//   sortBy:z.string().default('date'),

//   sortOrder:z.enum(['asc','desc']).default('desc'),

// }).strict();

// export type AttendanceListQueryInput = z.infer<typeof attendanceListQuerySchema>;

// export const attendanceIdParamSchema = z
//   .object({
//     id: mongoId,
//   })
//   .strict();

// export type AttendanceIdParam = z.infer<typeof attendanceIdParamSchema>;

// export function formatValidationError(error: z.ZodError): Record<string, string[]> {
//   const formatted: Record<string, string[]> = {};
//   error.issues.forEach((err) => {
//     const path = err.path.join('.');
//     if (!formatted[path]) formatted[path] = [];
//     formatted[path].push(err.message);
//   });
//   return formatted;
// }



import { z } from 'zod';

const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

const attendanceStatusEnum = z.enum([
  'present',
  'absent',
  'late',
  'half_day',
  'on_leave',
  'holiday',
  'sick',
]);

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

export const createAttendanceSchema = z
  .object({
    staffProfileId: mongoId,
    userId: mongoId.optional(),
    shiftId: mongoId.optional(),
    date: flexibleDate,
    status: attendanceStatusEnum.default('present'),
    checkIn: flexibleDate.optional(),
    checkOut: flexibleDate.optional(),
    notes: z.string().max(500).optional(),
  })
  .strict();

export type CreateAttendanceInput = z.infer<typeof createAttendanceSchema>;

export const markCheckInSchema = z
  .object({
    checkInTime: flexibleDate.optional(),
    isManual: z.boolean().default(false),
  })
  .strict();

export type MarkCheckInInput = z.infer<typeof markCheckInSchema>;

export const markCheckOutSchema = z
  .object({
    checkOutTime: flexibleDate.optional(),
  })
  .strict();

export type MarkCheckOutInput = z.infer<typeof markCheckOutSchema>;

export const attendanceListQuerySchema = z.object({
  staffProfileId: mongoId.optional(),
  branchId: mongoId.optional(),
  date: flexibleDate.optional(),
  startDate: flexibleDate.optional(),
  endDate: flexibleDate.optional(),
  status: attendanceStatusEnum.optional(),
  page: z.union([z.string(), z.number()]).transform((val) => parseInt(String(val), 10)).default(1),
  limit: z.union([z.string(), z.number()]).transform((val) => parseInt(String(val), 10)).default(30),
  sortBy: z.string().default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
}).strict();

export type AttendanceListQueryInput = z.infer<typeof attendanceListQuerySchema>;

export const attendanceContextQuerySchema = z.object({
  staffProfileId: mongoId,
  date: flexibleDate.optional(),
}).strict();

export type AttendanceContextQueryInput = z.infer<typeof attendanceContextQuerySchema>;

export const attendanceIdParamSchema = z
  .object({
    id: mongoId,
  })
  .strict();

export type AttendanceIdParam = z.infer<typeof attendanceIdParamSchema>;