import { z } from 'zod';

const mongoId = z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

const staffRoleEnum = z.enum([
  'manager',
  'waiter',
  'chef',
  'kitchen',
  'delivery',
  'cashier',
  'cleaner',
  'security',
  'other',
]);

const employmentTypeEnum = z.enum(['full_time', 'part_time', 'contract', 'probation']);
const staffStatusEnum = z.enum(['active', 'on_leave', 'suspended', 'terminated', 'resigned']);
const genderEnum = z.enum(['male', 'female', 'other']);
const managerScopeEnum = z.enum(['restaurant', 'branch']);

const flexibleDate = z.union([
  z.date(),
  z.string().transform((str) => {
    const date = new Date(str);
    if (Number.isNaN(date.getTime())) throw new Error(`Invalid date: ${str}`);
    return date;
  }),
  z.number().transform((num) => new Date(num)),
]).pipe(z.coerce.date());

export const emergencyContactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  relationship: z.string().trim().min(2).max(50),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{8,}$/),
});


export const createStaffSchema = z.object({

  name: z.string()
    .trim()
    .min(2)
    .max(100),

  email: z.string()
    .trim()
    .email(),

  phone: z.string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,}$/)
    .optional(),

  password: z.string()
    .min(6),


  role: staffRoleEnum,


  // IMPORTANT
  // frontend sends this
  branchId: mongoId,


  managerScope:
    managerScopeEnum
      .default('branch')
      .optional(),


  employmentType:
    employmentTypeEnum
      .default('full_time'),


  joiningDate:
    flexibleDate.optional(),


  dateOfBirth:
    flexibleDate.optional(),


  status:
    staffStatusEnum
      .default('active'),


  address:
    z.string()
    .trim()
    .max(200)
    .optional(),


  city:
    z.string()
    .trim()
    .max(100)
    .optional(),


  cnic:
    z.string()
    .regex(/^[0-9]{13}$/)
    .optional(),


  gender:
    genderEnum.optional(),


  // salary:
  //   z.coerce.number()
  //   .min(0)
  //   .optional(),


  vehicleType:
    z.string()
    .optional(),


  vehicleNumber:
    z.string()
    .optional(),


  vehicleRegistration:
    z.string()
    .optional(),


  emergencyContact:
    emergencyContactSchema.optional(),


  notes:
    z.string()
    .max(1000)
    .optional(),


})
.strict();
export const createManagerSchema = createStaffSchema.refine(
  (data) => data.role === 'manager',
  { message: 'Manager role is required', path: ['role'] },
);

export const updateStaffSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{8,}$/).optional(),
  role: staffRoleEnum.optional(),

  employeeCode: z.string().trim().min(2).max(20).optional(),
  employmentType: employmentTypeEnum.optional(),
  joiningDate: flexibleDate.optional(),
  dateOfBirth: flexibleDate.optional(),
  status: staffStatusEnum.optional(),

  address: z.string().trim().max(200).optional(),
  city: z.string().trim().max(100).optional(),
  cnic: z.string().trim().regex(/^[0-9]{13}$/, 'CNIC must be 13 digits').optional(),
  gender: genderEnum.optional(),

  // salary: z.coerce.number().min(0).optional(),

  vehicleType: z.string().trim().max(50).optional().or(z.literal('')),
  vehicleNumber: z
    .string()
    .trim()
    .max(20)
    .transform((v) => (v ? v.toUpperCase() : undefined))
    .optional()
    .or(z.literal('')),
  vehicleRegistration: z.string().trim().max(50).optional().or(z.literal('')),

  emergencyContact: emergencyContactSchema.optional(),
  notes: z.string().trim().max(1000).optional(),
}).strict();

export const verifyDocumentSchema = z.object({
  isVerified: z.boolean(),
  notes: z.string().trim().max(500).optional(),
}).strict();

export const staffIdParamSchema = z.object({
  id: mongoId,
}).strict();

export const staffDocumentParamSchema = z.object({
  id: mongoId,
  docId: mongoId,
}).strict();


export const staffListQuerySchema = z.object({

  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),


  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),


  branchId: mongoId.optional(),


  status:
    staffStatusEnum.optional(),


  role:
    staffRoleEnum.optional(),


  employmentType:
    employmentTypeEnum.optional(),


  search:
    z.string()
    .trim()
    .max(100)
    .optional(),


  sortBy:
    z.enum([
      'createdAt',
      'name',
      'salary',
      'joiningDate',
      'employeeCode'
    ])
    .default('createdAt'),


  sortOrder:
    z.enum([
      'asc',
      'desc'
    ])
    .default('desc'),


});
export function generateEmployeeCode(name: string): string {
  const initials =
    name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 3) || 'EMP';

  const timestamp = Date.now().toString().slice(-4);
  return `${initials}${timestamp}`;
}

export function formatValidationError(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  error.issues.forEach((err) => {
    errors[err.path.join('.')] = err.message;
  });
  return errors;
}