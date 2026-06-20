/**
 * responseFilter.ts
 * 
 * Filters staff response data based on user permissions.
 * Hides sensitive fields (salary, CNIC, payroll data) unless user has explicit permission.
 */

export interface FilteredStaffResponse {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  position?: string;
  staffType?: string;
  employeeCode?: string;
  status?: string;
  joiningDate?: Date;
  branchId?: any;
  // Conditional fields
  salary?: number;
  cnic?: string;
  dateOfBirth?: Date;
  address?: string;
  emergencyContact?: any;
  documents?: any[];
  [key: string]: any;
}

/**
 * Filters staff profile to hide sensitive fields based on user permissions.
 * 
 * @param staff - Original staff profile document
 * @param user - User object with permissions array
 * @returns Filtered staff response object
 */
export function filterStaffResponse(staff: any, user: any): FilteredStaffResponse {
  if (!staff) return {} as FilteredStaffResponse;

  // Extract permissions
  const permissions = user?.permissions || [];

  // Base fields always visible
  const filtered: FilteredStaffResponse = {
    _id: staff._id?.toString?.() || staff._id,
    name: staff.name,
    email: staff.email,
    phone: staff.phone,
    position: staff.position,
    staffType: staff.staffType,
    employeeCode: staff.employeeCode,
    status: staff.status,
    joiningDate: staff.joiningDate,
    branchId: staff.branchId,
  };

  // Payroll & Salary fields (visible if user has 'staff.view.payroll' permission)
  if (permissions.includes('staff.view.payroll') || user?.role === 'admin') {
    filtered.salary = staff.salary;
  }

  // Identity & Personal fields (visible if user has 'staff.view.identity' permission)
  if (permissions.includes('staff.view.identity') || user?.role === 'admin') {
    filtered.cnic = staff.cnic;
    filtered.dateOfBirth = staff.dateOfBirth;
    filtered.address = staff.address;
  }

  // Emergency Contact (visible if user has 'staff.view.emergency' permission)
  if (permissions.includes('staff.view.emergency') || user?.role === 'admin' || user?.role === 'manager') {
    filtered.emergencyContact = staff.emergencyContact;
  }

  // Documents & Verification
  if (permissions.includes('staff.view.documents') || user?.role === 'admin' || user?.role === 'manager') {
    filtered.documents = staff.documents;
  }

  // Add additional fields from staff if user has management permissions
  if (permissions.includes('staff.manage') || user?.role === 'admin') {
    filtered.userId = staff.userId;
    filtered.roleId = staff.roleId;
    filtered.employmentType = staff.employmentType;
    filtered.vehicleType = staff.vehicleType;
    filtered.vehicleNumber = staff.vehicleNumber;
    filtered.vehicleRegistration = staff.vehicleRegistration;
    filtered.createdBy = staff.createdBy;
    filtered.updatedBy = staff.updatedBy;
    filtered.createdAt = staff.createdAt;
    filtered.updatedAt = staff.updatedAt;
  }

  return filtered;
}

/**
 * Filters an array of staff profiles.
 * 
 * @param staffArray - Array of staff profile documents
 * @param user - User object with permissions array
 * @returns Array of filtered staff responses
 */
export function filterStaffResponseArray(staffArray: any[], user: any): FilteredStaffResponse[] {
  if (!Array.isArray(staffArray)) return [];
  return staffArray.map(staff => filterStaffResponse(staff, user));
}
