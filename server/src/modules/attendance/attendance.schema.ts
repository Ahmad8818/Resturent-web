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