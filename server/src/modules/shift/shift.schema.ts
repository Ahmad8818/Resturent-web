import { z } from 'zod';

const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

const shiftTypeEnum = z.enum(['morning', 'evening', 'night', 'custom']);
const timeFormat = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:mm format');

export const createShiftSchema = z.object({
  name: z.string().trim().min(2).max(100),
  shiftType: shiftTypeEnum,
  startTime: timeFormat,
  endTime: timeFormat,
  breakMinutes: z.coerce.number().int().min(0).max(240).default(30),
  lateGraceMinutes: z.coerce.number().int().min(0).max(240).default(10),
  overtimeAllowedAfterMinutes: z.coerce.number().int().min(0).max(240).default(0),
  workingDays: z.array(z.coerce.number().int().min(0).max(6)).min(1, 'At least one working day is required'),
  maxStaff: z.coerce.number().int().min(1).optional(),
  isActive: z.boolean().default(true),
}).strict();

export type CreateShiftInput = z.infer<typeof createShiftSchema>;

// export const assignShiftSchema = z.object({
//   staffProfileId: mongoId,
//   shiftId: mongoId,
//   effectiveFrom: z.union([z.string().datetime(), z.date()]).transform((v) => new Date(v)),
//   effectiveTo: z.union([z.string().datetime(), z.date()]).transform((v) => new Date(v)).optional(),
// }).strict();

// export const assignShiftSchema = z.object({
//   staffProfileId: mongoId,
//   shiftId: mongoId,

//   effectiveFrom: z.coerce.date(),

//   effectiveTo: z.coerce.date().optional(),

// }).strict();

// export type AssignShiftInput = z.infer<typeof assignShiftSchema>;

// export const shiftIdParamSchema = z.object({
//   id: mongoId,
// }).strict();



export const assignShiftSchema = z.object({
  staffProfileId: mongoId,
  shiftId: mongoId,

  effectiveFrom: z.coerce.date(),

  effectiveTo: z.coerce.date().optional(),

}).strict();

export type AssignShiftInput = z.infer<typeof assignShiftSchema>;


export const shiftIdParamSchema = z.object({
  id: mongoId,
}).strict();


export const staffIdParamSchema = z.object({
  staffId: mongoId,
}).strict();


export type StaffIdParamInput = z.infer<typeof staffIdParamSchema>;