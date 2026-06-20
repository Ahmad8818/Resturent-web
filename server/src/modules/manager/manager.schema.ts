import { z } from 'zod';

const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// Update manager basic info
export const updateManagerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Valid email required').optional(),
  phone: z.string().min(8, 'Valid phone required').optional(),
  status: z.enum(['Active', 'Inactive', 'Suspended']).optional(),
});

// Update manager permissions
export const updatePermissionsSchema = z.object({
  permissions: z.array(
    z.enum([
      'staff.create',
      'staff.view',
      'staff.manage',
      'staff.view.payroll',
      'staff.view.identity',
      'shift.create',
      'shift.view',
      'shift.assign',
      'attendance.view',
      'leave.approve',
      'payroll.view',
      'payroll.manage'
    ])
  ),
  reason: z.string().optional().describe('Reason for permission change'),
});

// Manager ID parameter validation
export const managerIdParamSchema = z.object({
  id: mongoId,
});

// Reference permission keys for frontend
export const MANAGER_PERMISSION_KEYS = {
  'staff.create': 'Create staff profiles',
  'staff.view': 'View staff list and details',
  'staff.manage': 'Edit/delete staff profiles',
  'staff.view.payroll': 'View salary and payroll data',
  'staff.view.identity': 'View identity data (CNIC, DOB)',
  'shift.create': 'Create shifts',
  'shift.view': 'View shift schedules',
  'shift.assign': 'Assign staff to shifts',
  'attendance.view': 'View attendance records',
  'leave.approve': 'Approve/reject leave requests',
  'payroll.view': 'View payroll reports',
  'payroll.manage': 'Manage advances and deductions',
} as const;

export type ManagerPermission = keyof typeof MANAGER_PERMISSION_KEYS;
