import mongoose, { Types, ClientSession } from 'mongoose';
import StaffProfileModel, {
  IStaffProfile,
  IStaffDocument,
  StaffRole,
  EmploymentType,
  StaffStatus,
} from './staff.model';
import UserModel from '../../models/User';
import AppError from '../../utils/AppError';
import staffRepository, { PaginationOptions } from './staff.repository';
import { generateEmployeeCode } from './staff.schema';
import { SalaryProfileModel } from '../payroll/payroll.model';

export type StaffCreateInput = {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role: StaffRole;
  branchId?: string | Types.ObjectId;
  managerScope?: 'restaurant' | 'branch';
  employeeCode?: string;
  employmentType?: EmploymentType;
  joiningDate?: Date | string;
  dateOfBirth?: Date | string;
  status?: StaffStatus;
  // salary?: number;
  address?: string;
  city?: string;
  cnic?: string;
  gender?: 'male' | 'female' | 'other';
  vehicleType?: string;
  vehicleNumber?: string;
  vehicleRegistration?: string;
  emergencyContact?: IStaffProfile['emergencyContact'];
  notes?: string;
};

export type StaffUpdateInput = {
  name?: string;
  email?: string;
  phone?: string;
  role?: StaffRole;
  employeeCode?: string;
  employmentType?: EmploymentType;
  joiningDate?: Date | string;
  dateOfBirth?: Date | string;
  status?: StaffStatus;
  // salary?: number;
  address?: string;
  city?: string;
  cnic?: string;
  gender?: 'male' | 'female' | 'other';
  vehicleType?: string;
  vehicleNumber?: string;
  vehicleRegistration?: string;
  emergencyContact?: IStaffProfile['emergencyContact'];
  notes?: string;
};

const ALLOWED_ROLES: StaffRole[] = [
  'manager',
  'waiter',
  'chef',
  'kitchen',
  'delivery',
  'cashier',
  'cleaner',
  'security',
  'other',
];

function normalizeRole(input?: string): StaffRole {
  const raw = String(input || '').trim().toLowerCase();
  return ALLOWED_ROLES.includes(raw as StaffRole) ? (raw as StaffRole) : 'other';
}

function mapStaffStatusToUserStatus(status?: string): 'Active' | 'Inactive' | 'Suspended' {
  switch ((status || '').toLowerCase()) {
    case 'suspended':
      return 'Suspended';
    case 'terminated':
    case 'resigned':
      return 'Inactive';
    case 'on_leave':
    case 'active':
    default:
      return 'Active';
  }
}

function parseDateMaybe(value?: Date | string) {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function buildProfileFields(data: Record<string, any>) {
  return {
    employeeCode: data.employeeCode,
    employmentType: data.employmentType,
    joiningDate: parseDateMaybe(data.joiningDate),
    dateOfBirth: parseDateMaybe(data.dateOfBirth),
    status: data.status,
    salary: data.salary,
    address: data.address,
    city: data.city,
    cnic: data.cnic,
    gender: data.gender,
    vehicleType: data.vehicleType,
    vehicleNumber: data.vehicleNumber,
    vehicleRegistration: data.vehicleRegistration,
    emergencyContact: data.emergencyContact,
    notes: data.notes,
  };
}

function buildUserFields(data: Record<string, any>) {
  return {
    name: data.name,
    email: data.email,
    phone: data.phone,
    role: data.role ? normalizeRole(data.role) : undefined,
  };
}

// function buildProfileFields(data: Record<string, any>) {
//   return {
//     employeeCode: data.employeeCode,
//     employmentType: data.employmentType,
//     joiningDate: parseDateMaybe(data.joiningDate),
//     dateOfBirth: parseDateMaybe(data.dateOfBirth),
//     status: data.status,
//     salary: data.salary !== undefined ? roundMoney(data.salary) : undefined,
//     address: data.address,
//     city: data.city,
//     cnic: data.cnic,
//     gender: data.gender,
//     vehicleType: data.vehicleType,
//     vehicleNumber: data.vehicleNumber,
//     vehicleRegistration: data.vehicleRegistration,
//     emergencyContact: data.emergencyContact,
//     notes: data.notes,
//   };
// }

function roundMoney(value?: number) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Math.round(n) : 0;
}

function defaultSalaryTypeForStaff(_employmentType?: EmploymentType) {
  return 'monthly' as const;
}

function defaultPaymentMethodForSalary() {
  return 'cash' as const;
}

export class StaffService {

  private async syncPayrollSalaryProfile(params: {
  staffProfileId: string | Types.ObjectId;
  userId: string | Types.ObjectId;
  restaurantId: string | Types.ObjectId;
  branchId: string | Types.ObjectId;
  salary?: number;
  employmentType?: EmploymentType;
  salaryType?: 'monthly' | 'daily' | 'hourly';
  paymentMethod?: 'bank_transfer' | 'cash' | 'cheque';
  isActive?: boolean;
  updatedBy: string | Types.ObjectId;
}) {
  const {
    staffProfileId,
    userId,
    restaurantId,
    branchId,
    salary,
    employmentType,
    salaryType,
    paymentMethod,
    isActive,
    updatedBy,
  } = params;

  const baseAmount = salary === undefined ? undefined : roundMoney(salary);

  const existing = await SalaryProfileModel.findOne({
    staffProfileId: new Types.ObjectId(staffProfileId),
    restaurantId: new Types.ObjectId(restaurantId),
    branchId: new Types.ObjectId(branchId),
  });

  if (!existing && (baseAmount === undefined || baseAmount <= 0)) {
    return null;
  }

  if (existing) {
    if (baseAmount !== undefined) {
      existing.baseAmount = baseAmount;
    }

    existing.isActive = typeof isActive === 'boolean' ? isActive : existing.isActive;
    existing.updatedBy = new Types.ObjectId(updatedBy);

    if (salaryType) {
      existing.salaryType = salaryType;
    } else if (!existing.salaryType) {
      existing.salaryType = defaultSalaryTypeForStaff(employmentType);
    }

    if (paymentMethod) {
      existing.paymentMethod = paymentMethod;
    }

    await existing.save();
    return existing;
  }

  const created = await SalaryProfileModel.create({
    staffProfileId: new Types.ObjectId(staffProfileId),
    userId: new Types.ObjectId(userId),
    restaurantId: new Types.ObjectId(restaurantId),
    branchId: new Types.ObjectId(branchId),
    salaryType: salaryType || defaultSalaryTypeForStaff(employmentType),
    baseAmount: baseAmount ?? 0,
    standardHoursPerDay: 8,
    paymentMethod: paymentMethod || defaultPaymentMethodForSalary(),
    isActive: typeof isActive === 'boolean' ? isActive : true,
    createdBy: new Types.ObjectId(updatedBy),
    updatedBy: new Types.ObjectId(updatedBy),
  });

  return created;
}


  // async createStaffProfile(
  //   data: { userId: string | Types.ObjectId } & Partial<StaffCreateInput>,
  //   createdBy: string,
  //   restaurantId: string | Types.ObjectId,
  //   branchId: string | Types.ObjectId,
  //   session?: ClientSession,
  // ): Promise<IStaffProfile> {
  //   if (!data.userId) {
  //     throw new AppError('userId is required to create staff profile', 400);
  //   }

  //   const profileData: Partial<IStaffProfile> = {
  //     userId: new Types.ObjectId(data.userId),
  //     restaurantId: new Types.ObjectId(restaurantId),
  //     branchId: new Types.ObjectId(branchId),
  //     employeeCode: data.employeeCode || generateEmployeeCode(data.name || 'STAFF'),
  //     employmentType: data.employmentType || 'full_time',
  //     joiningDate: data.joiningDate ? parseDateMaybe(data.joiningDate) || new Date() : new Date(),
  //     status: data.status || 'active',
  //     salary: data.salary ?? 0,
  //     address: data.address,
  //     city: data.city,
  //     cnic: data.cnic,
  //     dateOfBirth: parseDateMaybe(data.dateOfBirth),
  //     gender: data.gender,
  //     vehicleType: data.vehicleType,
  //     vehicleNumber: data.vehicleNumber,
  //     vehicleRegistration: data.vehicleRegistration,
  //     emergencyContact: data.emergencyContact,
  //     notes: data.notes,
  //     createdBy: new Types.ObjectId(createdBy),
  //   };

  //   const profile = await staffRepository.create(profileData as any, createdBy, session);
  //   return profile;
  // }

  async createStaffProfile(
  data: { userId: string | Types.ObjectId } & Partial<StaffCreateInput>,
  createdBy: string,
  restaurantId: string | Types.ObjectId,
  branchId: string | Types.ObjectId,
  session?: ClientSession,
): Promise<IStaffProfile> {
  if (!data.userId) {
    throw new AppError('userId is required to create staff profile', 400);
  }

  const profileData: Partial<IStaffProfile> = {
    userId: new Types.ObjectId(data.userId),
    restaurantId: new Types.ObjectId(restaurantId),
    branchId: new Types.ObjectId(branchId),
    employeeCode: data.employeeCode || generateEmployeeCode(data.name || 'STAFF'),
    employmentType: data.employmentType || 'full_time',
    joiningDate: data.joiningDate ? parseDateMaybe(data.joiningDate) || new Date() : new Date(),
    status: data.status || 'active',
    // salary: data.salary !== undefined ? roundMoney(data.salary) : 0,
    address: data.address,
    city: data.city,
    cnic: data.cnic,
    dateOfBirth: parseDateMaybe(data.dateOfBirth),
    gender: data.gender,
    vehicleType: data.vehicleType,
    vehicleNumber: data.vehicleNumber,
    vehicleRegistration: data.vehicleRegistration,
    emergencyContact: data.emergencyContact,
    notes: data.notes,
    createdBy: new Types.ObjectId(createdBy),
  };

  const profile = await staffRepository.create(profileData as any, createdBy, session);

  await this.syncPayrollSalaryProfile({
    staffProfileId: profile._id,
    userId: profile.userId,
    restaurantId,
    branchId,
    // salary: profile.salary,
    employmentType: profile.employmentType,
    isActive: profile.status === 'active',
    updatedBy: createdBy,
  });

  return profile;
}

  async createUserAndStaff(
    payload: StaffCreateInput,
    createdBy: string,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    session?: ClientSession,
  ) {
    if (!payload.name || !payload.email) {
      throw new AppError('Name and email are required', 400);
    }

    const role = normalizeRole(payload.role);
    const tempPassword =
      payload.password ||
      Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 4);

    const ownSession = session || (await mongoose.startSession());
    const shouldCommit = !session;

    try {
      if (shouldCommit) ownSession.startTransaction();

      const [user] = await UserModel.create(
        [
          {
            name: payload.name,
            email: payload.email,
            phone: payload.phone || '',
            password: tempPassword,
            role,
            restaurantId,
            branchId,
            managerScope: role === 'manager' ? (payload.managerScope || 'branch') : undefined,
            status: 'Active',
            signUpWithGoogle: false,
          },
        ],
        { session: ownSession },
      );

      const staff = await this.createStaffProfile(
        {
          userId: user._id,
          employeeCode: payload.employeeCode,
          employmentType: payload.employmentType,
          joiningDate: payload.joiningDate,
          dateOfBirth: payload.dateOfBirth,
          status: payload.status,
          // salary: payload.salary,
          address: payload.address,
          city: payload.city,
          cnic: payload.cnic,
          gender: payload.gender,
          vehicleType: payload.vehicleType,
          vehicleNumber: payload.vehicleNumber,
          vehicleRegistration: payload.vehicleRegistration,
          emergencyContact: payload.emergencyContact,
          notes: payload.notes,
          role,
          name: payload.name,
        } as any,
        createdBy,
        restaurantId,
        branchId,
        ownSession,
      );

      await UserModel.findByIdAndUpdate(
        user._id,
        {
          staffProfileId: staff._id,
          roleRef: undefined,
          role,
          status: 'Active',
          branchId,
          restaurantId,
          managerScope: role === 'manager' ? (payload.managerScope || 'branch') : undefined,
        },
        { session: ownSession },
      );

      if (shouldCommit) await ownSession.commitTransaction();

      return { user, staff, tempPassword };
    } catch (error) {
      if (shouldCommit) await ownSession.abortTransaction();
      throw error;
    } finally {
      if (shouldCommit) ownSession.endSession();
    }
  }

  async getStaffById(
    id: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<IStaffProfile> {
    const profile = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
    if (!profile) throw new AppError('Staff profile not found', 404);
    return profile;
  }

  async getAllStaff(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ) {
    return staffRepository.findAll(restaurantId, branchId, options);
  }

  async getStaffWithCurrentShift(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    filters: any,
    options: PaginationOptions,
  ) {
    return staffRepository.findAll(restaurantId, branchId, options, filters);
  }

  async getStaffWithFilters(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    filters: {
      status?: string;
      role?: string;
      employmentType?: string;
      search?: string;
    },
    options?: PaginationOptions,
  ) {
    return staffRepository.findWithFilters(restaurantId, branchId, filters, options);
  }

  async searchStaff(
    query: string,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ) {
    return staffRepository.search(query, restaurantId, branchId, options);
  }

  // async updateStaffProfile(
  //   id: string | Types.ObjectId,
  //   updateData: StaffUpdateInput,
  //   updatedBy: string | Types.ObjectId,
  //   restaurantId: string | Types.ObjectId,
  //   branchId: string | Types.ObjectId,
  // ): Promise<IStaffProfile> {
  //   const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
  //   if (!existing) throw new AppError('Staff profile not found', 404);

  //   const profileUpdates = buildProfileFields(updateData as any);

  //   const updated = await staffRepository.update(
  //     id,
  //     restaurantId,
  //     branchId,
  //     profileUpdates as Partial<IStaffProfile>,
  //     updatedBy,
  //   );

  //   if (!updated) throw new AppError('Failed to update staff profile', 500);

  //   if (existing.userId) {
  //     const userUpdate: any = {};

  //     const userFields = buildUserFields(updateData as any);
  //     if (userFields.name) userUpdate.name = userFields.name;
  //     if (userFields.email) userUpdate.email = userFields.email;
  //     if (userFields.phone) userUpdate.phone = userFields.phone;
  //     if (userFields.role) userUpdate.role = userFields.role;

  //     if (updateData.status) {
  //       userUpdate.status = mapStaffStatusToUserStatus(updateData.status);
  //     }

  //     if (Object.keys(userUpdate).length > 0) {
  //       await UserModel.findByIdAndUpdate(existing.userId, userUpdate);
  //     }
  //   }

  //   return updated;
  // }

  async updateStaffProfile(
  id: string | Types.ObjectId,
  updateData: StaffUpdateInput,
  updatedBy: string | Types.ObjectId,
  restaurantId: string | Types.ObjectId,
  branchId: string | Types.ObjectId,
): Promise<IStaffProfile> {
  const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
  if (!existing) throw new AppError('Staff profile not found', 404);

  const profileUpdates = buildProfileFields(updateData as any);

  const updated = await staffRepository.update(
    id,
    restaurantId,
    branchId,
    profileUpdates as Partial<IStaffProfile>,
    updatedBy,
  );

  if (!updated) throw new AppError('Failed to update staff profile', 500);

  if (existing.userId) {
    const userUpdate: any = {};

    const userFields = buildUserFields(updateData as any);
    if (userFields.name) userUpdate.name = userFields.name;
    if (userFields.email) userUpdate.email = userFields.email;
    if (userFields.phone) userUpdate.phone = userFields.phone;
    if (userFields.role) userUpdate.role = userFields.role;

    if (updateData.status) {
      userUpdate.status = mapStaffStatusToUserStatus(updateData.status);
    }

    if (Object.keys(userUpdate).length > 0) {
      await UserModel.findByIdAndUpdate(existing.userId, userUpdate);
    }
  }

  const shouldSyncSalary =  updateData.status !== undefined;

  if (shouldSyncSalary) {
    await this.syncPayrollSalaryProfile({
      staffProfileId: updated._id,
      userId: updated.userId,
      restaurantId,
      branchId,
      // salary: updateData.salary !== undefined ? roundMoney(updateData.salary) : updated.salary,
      employmentType: updateData.employmentType || updated.employmentType,
      isActive: updated.status === 'active',
      updatedBy,
    });
  }

  return updated;
}

  // async deleteStaff(
  //   id: string | Types.ObjectId,
  //   restaurantId: string | Types.ObjectId,
  //   branchId: string | Types.ObjectId,
  // ): Promise<boolean> {
  //   const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
  //   if (!existing) throw new AppError('Staff profile not found', 404);

  //   const deleted = await staffRepository.delete(id, restaurantId, branchId, true);

  //   if (deleted && existing.userId) {
  //     await UserModel.findByIdAndUpdate(existing.userId, {
  //       status: 'Inactive',
  //     });
  //   }

  //   return deleted;
  // }

  async deleteStaff(
  id: string | Types.ObjectId,
  restaurantId: string | Types.ObjectId,
  branchId: string | Types.ObjectId,
): Promise<boolean> {
  const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
  if (!existing) throw new AppError('Staff profile not found', 404);

  const deleted = await staffRepository.delete(id, restaurantId, branchId, true);

  if (deleted && existing.userId) {
    await UserModel.findByIdAndUpdate(existing.userId, {
      status: 'Inactive',
    });

    await this.syncPayrollSalaryProfile({
      staffProfileId: existing._id,
      userId: existing.userId,
      restaurantId,
      branchId,
      // salary: existing.salary,
      employmentType: existing.employmentType,
      isActive: false,
      updatedBy: existing.createdBy,
    });
  }

  return deleted;
}

  async addDocument(
    staffId: string | Types.ObjectId,
    documentData: Partial<IStaffDocument>,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IStaffProfile> {
    const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);
    if (!profile) throw new AppError('Staff profile not found', 404);

    profile.documents.push({
      type: (documentData.type as any) || 'other',
      isVerified: false,
      ...documentData,
    } as IStaffDocument);

    await profile.save();
    return profile;
  }

  async verifyDocument(
    staffId: string | Types.ObjectId,
    docId: string,
    isVerified: boolean,
    verifiedBy: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    notes?: string,
  ): Promise<IStaffProfile> {
    const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);
    if (!profile) throw new AppError('Staff profile not found', 404);

    const doc = profile.documents.find((d) => (d as any)._id?.toString() === docId);
    if (!doc) throw new AppError('Document not found', 404);

    doc.isVerified = isVerified;
    doc.verifiedBy = new Types.ObjectId(verifiedBy);
    doc.verifiedAt = new Date();
    if (notes) doc.notes = notes;

    await profile.save();
    return profile;
  }

  async getStaffCountByStatus(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ) {
    return staffRepository.countByStatus(restaurantId, branchId);
  }

  async getActiveStaffCount(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<number> {
    return staffRepository.getActiveCount(restaurantId, branchId);
  }

  async getStaffByType(
    role: string,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ) {
    return staffRepository.findByRole(role, restaurantId, branchId, options);
  }

  async staffExists(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<boolean> {
    return staffRepository.exists(staffId, restaurantId, branchId);
  }
}

export const staffService = new StaffService();