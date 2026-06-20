// import { z } from 'zod';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * STAFF VALIDATION SCHEMAS - Zod
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Production-grade validation schemas for all staff operations.
//  * - Type-safe request validation
//  * - Comprehensive error messages
//  * - Automatic type transformation
//  * - Security (prevents injection, enforces format)
//  * 
//  * USAGE:
//  * import { createStaffSchema } from './staff.schema';
//  * 
//  * router.post(
//  *     '/staff',
//  *     validateRequest(createStaffSchema),
//  *     createStaff
//  * );
//  */

// // ─────────────────────────────────────────────────────────────────────────────
// // DATE TRANSFORMERS - Handle multiple date formats
// // ─────────────────────────────────────────────────────────────────────────────

// /**
//  * Flexible date validator that accepts:
//  * - ISO strings (2024-01-15T00:00:00Z)
//  * - Date-only strings (2024-01-15)
//  * - ISO 8601 dates
//  * - Date objects
//  * - Timestamps
//  */
// const flexibleDate = z.union([
//     z.date(),
//     z.string().transform((str) => {
//         // Handle ISO datetime with timezone
//         if (str.includes('T') || str.includes('Z')) {
//             const date = new Date(str);
//             if (isNaN(date.getTime())) throw new Error(`Invalid ISO datetime: ${str}`);
//             return date;
//         }
//         // Handle date-only format (YYYY-MM-DD)
//         if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
//             const date = new Date(str + 'T00:00:00Z');
//             if (isNaN(date.getTime())) throw new Error(`Invalid date: ${str}`);
//             return date;
//         }
//         // Try parsing as timestamp
//         const num = parseInt(str, 10);
//         if (!isNaN(num) && num > 0) {
//             return new Date(num);
//         }
//         throw new Error(`Invalid date format: ${str}`);
//     }),
//     z.number().transform((num) => new Date(num)),
// ]).pipe(z.coerce.date());

// // ─────────────────────────────────────────────────────────────────────────────
// // SHARED VALIDATORS
// // ─────────────────────────────────────────────────────────────────────────────

// const mongoId = z.string()
//     .trim()
//     .regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const staffTypeEnum = z.enum(
//     ['waiter', 'chef', 'kitchen', 'delivery', 'cashier', 'cleaner', 'security', 'other']
// ).describe('Staff type');

// const employmentTypeEnum = z.enum(
//     ['full_time', 'part_time', 'contract', 'probation']
// ).describe('Employment type');

// const staffStatusEnum = z.enum(
//     ['active', 'on_leave', 'suspended', 'terminated', 'resigned']
// ).describe('Staff status');

// const genderEnum = z.enum(
//     ['male', 'female', 'other']
// ).describe('Gender');

// // ─────────────────────────────────────────────────────────────────────────────
// // EMERGENCY CONTACT SCHEMA
// // ─────────────────────────────────────────────────────────────────────────────

// export const emergencyContactSchema = z.object({
//     name: z.string()
//         .trim()
//         .min(2, 'Emergency contact name must be at least 2 characters')
//         .max(100, 'Emergency contact name cannot exceed 100 characters'),
//     relationship: z.string()
//         .trim()
//         .min(2, 'Relationship must be at least 2 characters')
//         .max(50, 'Relationship cannot exceed 50 characters'),
//     phone: z.string()
//         .trim()
//         .regex(/^[0-9+\-\s()]{8,}$/, 'Invalid phone number format'),
// });

// // ─────────────────────────────────────────────────────────────────────────────
// // CREATE STAFF SCHEMA
// // ─────────────────────────────────────────────────────────────────────────────

// export const createStaffSchema = z.object({
//     // Basic info
//     name: z.string()
//         .trim()
//         .min(2, 'Name must be at least 2 characters')
//         .max(100, 'Name cannot exceed 100 characters')
//         .optional(),
//     email: z.string()
//         .trim()
//         .email('Valid email address required')
//         .optional(),
//     phone: z.string()
//         .trim()
//         .regex(/^[0-9+\-\s()]{8,}$/, 'Invalid phone number format')
//         .optional(),

//     // User and branch context (can be provided but server overrides)
//     userId: mongoId.optional(),
//     branchId: mongoId.optional(), // Server should override
//     roleId: mongoId.optional(),

//     // Staff type and employment
//     staffType: staffTypeEnum.optional(),
//     position: z.string()
//         .trim()
//         .optional(), // Alternative to staffType
//     employmentType: employmentTypeEnum.default('full_time'),

//     // Employee code (auto-generated if not provided)
//     employeeCode: z.string()
//         .trim()
//         .min(2, 'Employee code must be at least 2 characters')
//         .max(20, 'Employee code cannot exceed 20 characters')
//         .optional(),

//     // Dates
//     joiningDate: flexibleDate.optional(),
//     dateOfBirth: flexibleDate.optional(),

//     // Status
//     status: staffStatusEnum.default('active'),

//     // Personal details
//     address: z.string()
//         .trim()
//         .max(200, 'Address cannot exceed 200 characters')
//         .optional(),
//     city: z.string()
//         .trim()
//         .max(100, 'City cannot exceed 100 characters')
//         .optional(),
//     cnic: z.string()
//         .trim()
//         .regex(/^[0-9]{13}$/, 'CNIC must be 13 digits')
//         .optional(),
//     gender: genderEnum.optional(),
//     salary: z.number()
//         .positive('Salary must be a positive number')
//         .optional(),

//     // Vehicle info (for delivery staff)
//     vehicleType: z.string()
//         .trim()
//         .max(50, 'Vehicle type cannot exceed 50 characters')
//         .optional(),
//     vehicleNumber: z.string()
//         .trim()
//         .uppercase()
//         .max(20, 'Vehicle number cannot exceed 20 characters')
//         .optional(),
//     vehicleRegistration: z.string()
//         .trim()
//         .max(50, 'Vehicle registration cannot exceed 50 characters')
//         .optional(),

//     // Emergency contact
//     emergencyContact: emergencyContactSchema.optional(),

//     // Notes
//     notes: z.string()
//         .trim()
//         .max(1000, 'Notes cannot exceed 1000 characters')
//         .optional(),
// });

// // ─────────────────────────────────────────────────────────────────────────────
// // UPDATE STAFF SCHEMA
// // ─────────────────────────────────────────────────────────────────────────────

// export const updateStaffSchema = createStaffSchema
//     .partial()
//     .omit({ branchId: true }); // Never allow changing branch via update

// // ─────────────────────────────────────────────────────────────────────────────
// // MANAGER CREATION SCHEMA
// // ─────────────────────────────────────────────────────────────────────────────

// export const createManagerSchema = z.object({
//     name: z.string()
//         .trim()
//         .min(2, 'Name must be at least 2 characters')
//         .max(100, 'Name cannot exceed 100 characters'),
//     email: z.string()
//         .trim()
//         .email('Valid email address required'),
//     phone: z.string()
//         .trim()
//         .regex(/^[0-9+\-\s()]{8,}$/, 'Invalid phone number format')
//         .optional(),
//     role: z.enum(['manager', 'staff']).default('manager'),
//     branchId: mongoId,
//     managerScope: z.enum(['restaurant', 'branch']).default('restaurant'),
//     permissions: z.array(z.string())
//         .default([]),
// });

// // ─────────────────────────────────────────────────────────────────────────────
// // DOCUMENT VERIFICATION SCHEMA
// // ─────────────────────────────────────────────────────────────────────────────

// export const verifyDocumentSchema = z.object({
//     isVerified: z.boolean().describe('Whether document is verified'),
//     notes: z.string()
//         .trim()
//         .max(500, 'Notes cannot exceed 500 characters')
//         .optional(),
// });

// // ─────────────────────────────────────────────────────────────────────────────
// // PARAM SCHEMAS
// // ─────────────────────────────────────────────────────────────────────────────

// export const staffIdParamSchema = z.object({
//     id: mongoId,
// });

// export const staffDocumentParamSchema = z.object({
//     id: mongoId,
//     docId: z.string()
//         .regex(/^[0-9a-fA-F]{24}$/, 'Invalid document ID format'),
// });

// // ─────────────────────────────────────────────────────────────────────────────
// // QUERY FILTER SCHEMAS
// // ─────────────────────────────────────────────────────────────────────────────

// export const staffListQuerySchema = z.object({
//     page: z.union([z.string(), z.number()])
//         .transform(val => parseInt(String(val), 10))
//         .default(1)
//         .describe('Page number'),
//     limit: z.union([z.string(), z.number()])
//         .transform(val => parseInt(String(val), 10))
//         .default(20)
//         .describe('Records per page'),
//     status: staffStatusEnum.optional(),
//     staffType: staffTypeEnum.optional(),
//     employmentType: employmentTypeEnum.optional(),
//     roleId: mongoId.optional(),
//     search: z.string()
//         .trim()
//         .max(100, 'Search string cannot exceed 100 characters')
//         .optional(),
//     sortBy: z.enum(['createdAt', 'name', 'salary', 'joiningDate']).default('createdAt'),
//     sortOrder: z.enum(['asc', 'desc']).default('desc'),
// });

// // ─────────────────────────────────────────────────────────────────────────────
// // PERMISSION KEYS - Reference for RBAC
// // ─────────────────────────────────────────────────────────────────────────────

// export const PERMISSION_KEYS = {
//     'staff.create': 'Create staff profiles',
//     'staff.view': 'View staff list and details',
//     'staff.view.payroll': 'View payroll information (salary)',
//     'staff.view.identity': 'View identity information (CNIC, DOB)',
//     'staff.view.emergency': 'View emergency contact information',
//     'staff.view.documents': 'View staff documents',
//     'staff.edit': 'Edit staff profiles',
//     'staff.delete': 'Delete/terminate staff profiles',
//     'staff.verify_document': 'Verify staff documents',
//     'attendance.create': 'Create attendance records',
//     'attendance.view': 'View attendance records',
//     'attendance.edit': 'Edit attendance records',
//     'leave.create': 'Create leave requests',
//     'leave.view': 'View leave records',
//     'leave.approve': 'Approve/reject leave requests',
//     'shift.create': 'Create shift templates',
//     'shift.view': 'View shifts',
//     'shift.assign': 'Assign shifts to staff',
//     'payroll.view': 'View payroll records',
//     'payroll.manage': 'Manage payroll settings',
//     'payroll.request_advance': 'Request salary advance',
//     'payroll.review_advance': 'Review salary advance requests',
// } as const;

// // ─────────────────────────────────────────────────────────────────────────────
// // HELPER FUNCTIONS
// // ─────────────────────────────────────────────────────────────────────────────

// /**
//  * Generate employee code from name and timestamp
//  * Format: XXX + 4-digit timestamp
//  * Example: CHF2847 (from "Chef" + "2847")
//  */
// export function generateEmployeeCode(name: string): string {
//     const initials = name
//         ?.split(' ')
//         .map((n) => n[0])
//         .join('')
//         .toUpperCase()
//         .slice(0, 3) || 'EMP';

//     const timestamp = Date.now().toString().slice(-4);
//     return `${initials}${timestamp}`;
// }

// /**
//  * Format validation error for API response
//  */
// export function formatValidationError(error: z.ZodError): Record<string, string> {
//     const errors: Record<string, string> = {};

//     error.issues.forEach((err: z.ZodIssue) => {
//         const path = err.path.join('.');
//         errors[path] = err.message;
//     });

//     return errors;
// }


// import { z } from 'zod';

// const mongoId = z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const staffTypeEnum = z.enum([
//   'manager',
//   'waiter',
//   'chef',
//   'kitchen',
//   'delivery',
//   'cashier',
//   'cleaner',
//   'security',
//   'other',
// ]);

// const employmentTypeEnum = z.enum(['full_time', 'part_time', 'contract', 'probation']);
// const staffStatusEnum = z.enum(['active', 'on_leave', 'suspended', 'terminated', 'resigned']);
// const genderEnum = z.enum(['male', 'female', 'other']);

// const flexibleDate = z.union([
//   z.date(),
//   z.string().transform((str) => {
//     const date = new Date(str);
//     if (Number.isNaN(date.getTime())) throw new Error(`Invalid date: ${str}`);
//     return date;
//   }),
//   z.number().transform((num) => new Date(num)),
// ]).pipe(z.coerce.date());

// export const emergencyContactSchema = z.object({
//   name: z.string().trim().min(2).max(100),
//   relationship: z.string().trim().min(2).max(50),
//   phone: z.string().trim().regex(/^[0-9+\-\s()]{8,}$/),
// });

// export const createStaffSchema = z.object({
//   name: z.string().trim().min(2).max(100),
//   email: z.string().trim().email(),
//   phone: z.string().trim().regex(/^[0-9+\-\s()]{8,}$/).optional(),

//   userId: mongoId.optional(),
//   roleId: mongoId.optional(),

//   staffType: staffTypeEnum,

//   employmentType: employmentTypeEnum.default('full_time'),

//   joiningDate: flexibleDate.optional(),
//   dateOfBirth: flexibleDate.optional(),

//   status: staffStatusEnum.default('active'),

//   address: z.string().trim().max(200).optional(),
//   city: z.string().trim().max(100).optional(),
//   cnic: z.string().trim().regex(/^[0-9]{13}$/, 'CNIC must be 13 digits').optional(),
//   gender: genderEnum.optional(),

//   salary: z.coerce.number().min(0).optional(),
//   password: z.string().min(6).optional(),
// branchId: mongoId.optional(),
//   // vehicleType: z.string().trim().max(50).optional(),
//   // vehicleNumber: z.string().trim().uppercase().max(20).optional(),
//   // vehicleRegistration: z.string().trim().max(50).optional(),
// vehicleType: z
//   .string()
//   .trim()
//   .max(50)
//   .optional()
//   .or(z.literal('')),

// vehicleNumber: z
//   .string()
//   .trim()
//   .max(20)
//   .transform((v) => (v ? v.toUpperCase() : undefined))
//   .optional()
//   .or(z.literal('')),

// vehicleRegistration: z
//   .string()
//   .trim()
//   .max(50)
//   .optional()
//   .or(z.literal('')),
//   emergencyContact: emergencyContactSchema.optional(),
//   notes: z.string().trim().max(1000).optional(),

// });

// // export const updateStaffSchema = createStaffSchema.partial().strict();
// export const updateStaffSchema =
// createStaffSchema
// .partial()
// .omit({
//  branchId:true
// })
// ;

// // export const createManagerSchema = z.object({
// //   name: z.string().trim().min(2).max(100),
// //   email: z.string().trim().email(),
// //   phone: z.string().trim().regex(/^[0-9+\-\s()]{8,}$/).optional(),
// //   managerScope: managerScopeEnum.default('branch'),
// //   permissions: z.array(z.string()).default([]),
// // }).strict();

// export const createManagerSchema = z.object({

// name:z.string()
// .trim()
// .min(2)
// .max(100),


// email:z.string()
// .trim()
// .email(),


// phone:z.string()
// .trim()
// .regex(/^[0-9+\-\s()]{8,}$/)
// .optional(),


// branchId:mongoId.optional(),



// }).strict();

// export const verifyDocumentSchema = z.object({
//   isVerified: z.boolean(),
//   notes: z.string().trim().max(500).optional(),
// }).strict();

// export const staffIdParamSchema = z.object({
//   id: mongoId,
// }).strict();

// export const staffDocumentParamSchema = z.object({
//   id: mongoId,
//   docId: mongoId,
// }).strict();

// export const staffListQuerySchema = z.object({
//   page: z.coerce.number().int().min(1).default(1),
//   limit: z.coerce.number().int().min(1).max(100).default(20),
//   status: staffStatusEnum.optional(),
//   staffType: staffTypeEnum.optional(),
//   employmentType: employmentTypeEnum.optional(),
//   roleId: mongoId.optional(),
//   search: z.string().trim().max(100).optional(),
//   sortBy: z.enum(['createdAt', 'name', 'salary', 'joiningDate']).default('createdAt'),
//   sortOrder: z.enum(['asc', 'desc']).default('desc'),
// }).strict();

// export const PERMISSION_KEYS = {
//   'staff.create': 'Create staff profiles',
//   'staff.view': 'View staff list and details',
//   'staff.view.payroll': 'View payroll information',
//   'staff.view.identity': 'View identity information',
//   'staff.view.emergency': 'View emergency contact information',
//   'staff.view.documents': 'View staff documents',
//   'staff.edit': 'Edit staff profiles',
//   'staff.delete': 'Delete/terminate staff profiles',
//   'staff.verify_document': 'Verify staff documents',
//   'attendance.create': 'Create attendance records',
//   'attendance.view': 'View attendance records',
//   'attendance.edit': 'Edit attendance records',
//   'leave.create': 'Create leave requests',
//   'leave.view': 'View leave records',
//   'leave.approve': 'Approve/reject leave requests',
//   'shift.create': 'Create shift templates',
//   'shift.view': 'View shifts',
//   'shift.assign': 'Assign shifts to staff',
//   'payroll.view': 'View payroll records',
//   'payroll.manage': 'Manage payroll settings',
//   'payroll.request_advance': 'Request salary advance',
//   'payroll.review_advance': 'Review salary advance requests',
// } as const;

// export function generateEmployeeCode(name: string): string {
//   const initials =
//     name
//       ?.split(' ')
//       .map((n) => n[0])
//       .join('')
//       .toUpperCase()
//       .slice(0, 3) || 'EMP';

//   const timestamp = Date.now().toString().slice(-4);
//   return `${initials}${timestamp}`;
// }

// export function formatValidationError(error: z.ZodError): Record<string, string> {
//   const errors: Record<string, string> = {};
//   error.issues.forEach((err) => {
//     errors[err.path.join('.')] = err.message;
//   });
//   return errors;
// }



// import { z } from 'zod';

// const mongoId = z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// const staffRoleEnum = z.enum([
//   'manager',
//   'waiter',
//   'chef',
//   'kitchen',
//   'delivery',
//   'cashier',
//   'cleaner',
//   'security',
//   'other',
// ]);

// const employmentTypeEnum = z.enum(['full_time', 'part_time', 'contract', 'probation']);
// const staffStatusEnum = z.enum(['active', 'on_leave', 'suspended', 'terminated', 'resigned']);
// const genderEnum = z.enum(['male', 'female', 'other']);

// const flexibleDate = z.union([
//   z.date(),
//   z.string().transform((str) => {
//     const date = new Date(str);
//     if (Number.isNaN(date.getTime())) throw new Error(`Invalid date: ${str}`);
//     return date;
//   }),
//   z.number().transform((num) => new Date(num)),
// ]).pipe(z.coerce.date());

// export const emergencyContactSchema = z.object({
//   name: z.string().trim().min(2).max(100),
//   relationship: z.string().trim().min(2).max(50),
//   phone: z.string().trim().regex(/^[0-9+\-\s()]{8,}$/),
// });

// export const createStaffSchema = z.object({
//   name: z.string().trim().min(2).max(100),
//   email: z.string().trim().email(),
//   phone: z.string().trim().regex(/^[0-9+\-\s()]{8,}$/).optional(),
//   password: z.string().min(6).optional(),

//   role: staffRoleEnum,
//   branchId: mongoId.optional(),

//   employmentType: employmentTypeEnum.default('full_time'),
//   joiningDate: flexibleDate.optional(),
//   dateOfBirth: flexibleDate.optional(),

//   status: staffStatusEnum.default('active'),

//   address: z.string().trim().max(200).optional(),
//   city: z.string().trim().max(100).optional(),
//   cnic: z.string().trim().regex(/^[0-9]{13}$/, 'CNIC must be 13 digits').optional(),
//   gender: genderEnum.optional(),

//   salary: z.coerce.number().min(0).optional(),

//   vehicleType: z.string().trim().max(50).optional().or(z.literal('')),
//   vehicleNumber: z
//     .string()
//     .trim()
//     .max(20)
//     .transform((v) => (v ? v.toUpperCase() : undefined))
//     .optional()
//     .or(z.literal('')),
//   vehicleRegistration: z.string().trim().max(50).optional().or(z.literal('')),

//   emergencyContact: emergencyContactSchema.optional(),
//   notes: z.string().trim().max(1000).optional(),

//   // backward-compatible alias; not stored in DB
//   staffType: staffRoleEnum.optional(),
// }).strict();

// export const createManagerSchema = createStaffSchema.refine(
//   (data) => (data.role || data.staffType) === 'manager',
//   {
//     message: 'Manager role is required',
//     path: ['role'],
//   },
// );

// export const updateStaffSchema = z
//   .object({
//     name: z.string().trim().min(2).max(100).optional(),
//     email: z.string().trim().email().optional(),
//     phone: z.string().trim().regex(/^[0-9+\-\s()]{8,}$/).optional(),

//     role: staffRoleEnum.optional(),
//     employmentType: employmentTypeEnum.optional(),
//     joiningDate: flexibleDate.optional(),
//     dateOfBirth: flexibleDate.optional(),

//     status: staffStatusEnum.optional(),

//     address: z.string().trim().max(200).optional(),
//     city: z.string().trim().max(100).optional(),
//     cnic: z.string().trim().regex(/^[0-9]{13}$/, 'CNIC must be 13 digits').optional(),
//     gender: genderEnum.optional(),

//     salary: z.coerce.number().min(0).optional(),

//     vehicleType: z.string().trim().max(50).optional().or(z.literal('')),
//     vehicleNumber: z
//       .string()
//       .trim()
//       .max(20)
//       .transform((v) => (v ? v.toUpperCase() : undefined))
//       .optional()
//       .or(z.literal('')),
//     vehicleRegistration: z.string().trim().max(50).optional().or(z.literal('')),

//     emergencyContact: emergencyContactSchema.optional(),
//     notes: z.string().trim().max(1000).optional(),

//     // backward-compatible alias; not stored in DB
//     staffType: staffRoleEnum.optional(),
//   })
//   .strict();

// export const verifyDocumentSchema = z
//   .object({
//     isVerified: z.boolean(),
//     notes: z.string().trim().max(500).optional(),
//   })
//   .strict();

// export const staffIdParamSchema = z
//   .object({
//     id: mongoId,
//   })
//   .strict();

// export const staffDocumentParamSchema = z
//   .object({
//     id: mongoId,
//     docId: mongoId,
//   })
//   .strict();

// export const staffListQuerySchema = z
//   .object({
//     page: z.coerce.number().int().min(1).default(1),
//     limit: z.coerce.number().int().min(1).max(100).default(20),
//     status: staffStatusEnum.optional(),
//     role: staffRoleEnum.optional(),
//     employmentType: employmentTypeEnum.optional(),
//     search: z.string().trim().max(100).optional(),
//     sortBy: z.enum(['createdAt', 'name', 'salary', 'joiningDate']).default('createdAt'),
//     sortOrder: z.enum(['asc', 'desc']).default('desc'),
//   })
//   .strict();

// export const PERMISSION_KEYS = {
//   'staff.create': 'Create staff profiles',
//   'staff.view': 'View staff list and details',
//   'staff.view.payroll': 'View payroll information',
//   'staff.view.identity': 'View identity information',
//   'staff.view.emergency': 'View emergency contact information',
//   'staff.view.documents': 'View staff documents',
//   'staff.edit': 'Edit staff profiles',
//   'staff.delete': 'Delete/terminate staff profiles',
//   'staff.verify_document': 'Verify staff documents',
//   'attendance.create': 'Create attendance records',
//   'attendance.view': 'View attendance records',
//   'attendance.edit': 'Edit attendance records',
//   'leave.create': 'Create leave requests',
//   'leave.view': 'View leave records',
//   'leave.approve': 'Approve/reject leave requests',
//   'shift.create': 'Create shift templates',
//   'shift.view': 'View shifts',
//   'shift.assign': 'Assign shifts to staff',
//   'payroll.view': 'View payroll records',
//   'payroll.manage': 'Manage payroll settings',
//   'payroll.request_advance': 'Request salary advance',
//   'payroll.review_advance': 'Review salary advance requests',
// } as const;

// export function generateEmployeeCode(name: string): string {
//   const initials =
//     name
//       ?.split(' ')
//       .map((n) => n[0])
//       .join('')
//       .toUpperCase()
//       .slice(0, 3) || 'EMP';

//   const timestamp = Date.now().toString().slice(-4);
//   return `${initials}${timestamp}`;
// }

// export function formatValidationError(error: z.ZodError): Record<string, string> {
//   const errors: Record<string, string> = {};
//   error.issues.forEach((err) => {
//     errors[err.path.join('.')] = err.message;
//   });
//   return errors;
// }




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


  salary:
    z.coerce.number()
    .min(0)
    .optional(),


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

  salary: z.coerce.number().min(0).optional(),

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

// export const staffListQuerySchema = z.object({
//   page: z.coerce.number().int().min(1).default(1),
//   limit: z.coerce.number().int().min(1).max(100).default(20),
//   status: staffStatusEnum.optional(),
//   role: staffRoleEnum.optional(),
//   employmentType: employmentTypeEnum.optional(),
//   search: z.string().trim().max(100).optional(),
//   sortBy: z.enum(['createdAt', 'name', 'salary', 'joiningDate', 'employeeCode']).default('createdAt'),
//   sortOrder: z.enum(['asc', 'desc']).default('desc'),
// }).strict();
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