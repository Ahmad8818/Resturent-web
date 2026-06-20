// import { Types } from 'mongoose';
// import StaffProfileModel, { IStaffProfile, IStaffDocument } from './staff.model';
// import UserModel from '../../models/User';
// import AppError from '../../utils/AppError';
// import { generateEmployeeCode } from './staff.schema';
// import staffRepository, { PaginationOptions } from './staff.repository';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * STAFF SERVICE - Business Logic Layer
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Implements business logic for staff management.
//  * - Input validation & data transformation
//  * - Business rule enforcement
//  * - Cross-domain operations (Staff + User sync)
//  * - Delegates all data access to StaffRepository (no direct model queries)
//  * 
//  * KEY FEATURES:
//  * ✅ Uses StaffRepository for all data access (encapsulation)
//  * ✅ Type-safe with proper TypeScript interfaces
//  * ✅ Branch safety guaranteed by repository
//  * ✅ Complete CRUD + advanced operations
//  * ✅ User model synchronization
//  * ✅ Comprehensive error handling
//  */

// type StaffCreateInput = Partial<IStaffProfile> & {
//     name?: string;
//     position?: string;
// };

// export class StaffService {
//     /**
//      * Create new staff profile
//      * - Validates employee code uniqueness
//      * - Maps position to staffType
//      * - Creates audit trail
//      * - Syncs with User model if userId provided
//      */
//     async createStaffProfile(
//         data: StaffCreateInput,
//         createdBy: string,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IStaffProfile> {
//         // Auto-generate employeeCode if not provided
//         const employeeCode = data.employeeCode || generateEmployeeCode(data.name || 'STAFF');

//         // Map position to staffType if staffType not provided
//         const staffType = (data.staffType ||
//             (data.position ? (data.position.toLowerCase() as any) : 'other')) as IStaffProfile['staffType'];

//         // Set default joiningDate to today if not provided
//         const joiningDate = data.joiningDate || new Date();

//         // Prepare the staff data
//         const staffData: Partial<IStaffProfile> = {
//             ...data,
//             employeeCode,
//             staffType,
//             joiningDate,
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//         };

//         // Create via repository (ensures branch context)
//         const profile = await staffRepository.create(staffData as any, createdBy);

//         // If userId provided, update the User document with the staffProfileId
//         if (data.userId) {
//             const userUpdate: any = {
//                 staffProfileId: profile._id,
//             };

//             if (data.roleId) {
//                 userUpdate.roleRef = data.roleId;
//             }

//             if (data.status === 'suspended') {
//                 userUpdate.status = 'Suspended';
//             } else if (data.status === 'active') {
//                 userUpdate.status = 'Active';
//             }

//             await UserModel.findByIdAndUpdate(data.userId, userUpdate);
//         }

//         return profile;
//     }

//     /**
//      * Get single staff by ID with branch isolation
//      */
//     async getStaffById(
//         id: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId
//     ): Promise<IStaffProfile> {
//         const profile = await staffRepository.findByIdInBranch(id, restaurantId, branchId);

//         if (!profile) {
//             throw new AppError('Staff profile not found', 404);
//         }

//         return profile;
//     }

//     /**
//      * Get all staff with pagination
//      */
//     async getAllStaff(
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId,
//         options?: PaginationOptions
//     ) {
//         return staffRepository.findAll(restaurantId, branchId, options);
//     }

//     /**
//      * Get staff with advanced filtering
//      */
//     async getStaffWithFilters(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         filters: {
//             status?: string;
//             staffType?: string;
//             employmentType?: string;
//             roleId?: string;
//             search?: string;
//         },
//         options?: PaginationOptions
//     ) {
//         return staffRepository.findWithFilters(restaurantId, branchId, filters, options);
//     }

//     /**
//      * Search staff by name, code, or CNIC
//      */
//     async searchStaff(
//         query: string,
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId,
//         options?: PaginationOptions
//     ) {
//         return staffRepository.search(query, restaurantId, branchId, options);
//     }

//     /**
//      * Update staff profile
//      * - Validates employee code uniqueness if changed
//      * - Syncs role/status with User model
//      * - Logs update activity
//      */
//     async updateStaffProfile(
//         id: string | Types.ObjectId,
//         updateData: Partial<IStaffProfile>,
//         updatedBy: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IStaffProfile> {
//         // Verify staff exists in branch first
//         const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//         if (!existing) {
//             throw new AppError('Staff profile not found', 404);
//         }

//         // Update via repository
//         const updated = await staffRepository.update(id, restaurantId, branchId, updateData, updatedBy);

//         if (!updated) {
//             throw new AppError('Failed to update staff profile', 500);
//         }

//         // Sync with User model if needed
//         if (existing.userId) {
//             const userUpdate: any = {};

//             if (updateData.roleId) {
//                 userUpdate.roleRef = updateData.roleId;
//             }

//             if (updateData.status === 'suspended') {
//                 userUpdate.status = 'Suspended';
//             } else if (updateData.status === 'active') {
//                 userUpdate.status = 'Active';
//             }

//             if (Object.keys(userUpdate).length > 0) {
//                 await UserModel.findByIdAndUpdate(existing.userId, userUpdate);
//             }
//         }

//         return updated;
//     }

//     /**
//      * Delete staff profile (soft delete)
//      * Marks as terminated with exit date
//      */
//     async deleteStaff(
//         id: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         updatedBy?: string | Types.ObjectId
//     ): Promise<boolean> {
//         // Verify exists first
//         const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//         if (!existing) {
//             throw new AppError('Staff profile not found', 404);
//         }

//         // Soft delete (set terminated)
//         return staffRepository.delete(id, restaurantId, branchId, true);
//     }

//     /**
//      * Add document to staff profile
//      */
//     async addDocument(
//         staffId: string | Types.ObjectId,
//         documentData: Partial<IStaffDocument>,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IStaffProfile> {
//         const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);

//         if (!profile) {
//             throw new AppError('Staff profile not found', 404);
//         }

//         // Add document with metadata
//         profile.documents.push({
//             type: (documentData.type as any) || 'other',
//             isVerified: false,
//             ...documentData,
//         } as IStaffDocument);

//         await profile.save();
//         return profile;
//     }

//     /**
//      * Verify staff document
//      */
//     async verifyDocument(
//         staffId: string | Types.ObjectId,
//         docId: string,
//         isVerified: boolean,
//         verifiedBy: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         notes?: string
//     ): Promise<IStaffProfile> {
//         const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);

//         if (!profile) {
//             throw new AppError('Staff profile not found', 404);
//         }

//         const doc = profile.documents.find((d) => (d as any)._id?.toString() === docId);
//         if (!doc) {
//             throw new AppError('Document not found', 404);
//         }

//         doc.isVerified = isVerified;
//         doc.verifiedBy = new Types.ObjectId(verifiedBy);
//         doc.verifiedAt = new Date();
//         if (notes) {
//             doc.notes = notes;
//         }

//         await profile.save();
//         return profile;
//     }

//     /**
//      * Get staff count by status
//      */
//     async getStaffCountByStatus(
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId
//     ) {
//         return staffRepository.countByStatus(restaurantId, branchId);
//     }

//     /**
//      * Get active staff count
//      */
//     async getActiveStaffCount(
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId
//     ): Promise<number> {
//         return staffRepository.getActiveCount(restaurantId, branchId);
//     }

//     /**
//      * Get staff by type
//      */
//     async getStaffByType(
//         staffType: string,
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId,
//         options?: PaginationOptions
//     ) {
//         return staffRepository.findByType(staffType, restaurantId, branchId, options);
//     }

//     /**
//      * Check if staff exists in branch
//      */
//     async staffExists(
//         staffId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId
//     ): Promise<boolean> {
//         return staffRepository.exists(staffId, restaurantId, branchId);
//     }
// }

// export const staffService = new StaffService();


// import mongoose, { Types, ClientSession } from 'mongoose';
// import StaffProfileModel, { IStaffProfile, IStaffDocument, StaffType } from './staff.model';
// import UserModel from '../../models/User';
// import AppError from '../../utils/AppError';
// import { generateEmployeeCode } from './staff.schema';
// import staffRepository, { PaginationOptions } from './staff.repository';

// type StaffCreateInput = {
//   name: string;
//   email: string;
//   phone?: string;
//   password?: string;
//   role?: string;
//   staffType?: StaffType;
//   position?: string;
//   roleId?: string | Types.ObjectId;
//   userId?: string | Types.ObjectId;
//   employmentType?: IStaffProfile['employmentType'];
//   employeeCode?: string;
//   joiningDate?: Date;
//   dateOfBirth?: Date;
//   status?: IStaffProfile['status'];
//   address?: string;
//   city?: string;
//   cnic?: string;
//   gender?: 'male' | 'female' | 'other';
//   salary?: number;
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: IStaffProfile['emergencyContact'];
//   notes?: string;
//   managerScope?: 'restaurant' | 'branch';
//   permissions?: string[];
// };

// // type StaffUpdateInput = Partial<StaffCreateInput> & Partial<IStaffProfile>;
// export type StaffUpdateInput = Partial<Omit<
//   IStaffProfile,
//   "userId" | "branchId"
// >>;

// function normalizeStaffType(input?: string): StaffType {
//   const raw = String(input || '').trim().toLowerCase();
//   const allowed: StaffType[] = [
//     'manager',
//     'waiter',
//     'chef',
//     'kitchen',
//     'delivery',
//     'cashier',
//     'cleaner',
//     'security',
//     'other',
//   ];
//   return allowed.includes(raw as StaffType) ? (raw as StaffType) : 'other';
// }

// function mapStaffStatusToUserStatus(status?: string): 'Active' | 'Inactive' | 'Suspended' {
//   switch ((status || '').toLowerCase()) {
//     case 'suspended':
//       return 'Suspended';
//     case 'terminated':
//     case 'resigned':
//       return 'Inactive';
//     case 'on_leave':
//     case 'active':
//     default:
//       return 'Active';
//   }
// }

// function pickStaffFields(data: Record<string, any>) {
//   return {
//     staffType: data.staffType,
//     employmentType: data.employmentType,
//     employeeCode: data.employeeCode,
//     joiningDate: data.joiningDate,
//     dateOfBirth: data.dateOfBirth,
//     status: data.status,
//     address: data.address,
//     city: data.city,
//     cnic: data.cnic,
//     gender: data.gender,
//     salary: data.salary,
//     vehicleType: data.vehicleType,
//     vehicleNumber: data.vehicleNumber,
//     vehicleRegistration: data.vehicleRegistration,
//     emergencyContact: data.emergencyContact,
//     notes: data.notes,
//     roleId: data.roleId,
//   };
// }

// function pickUserFields(data: Record<string, any>) {
//   return {
//     name: data.name,
//     email: data.email,
//     phone: data.phone,
//   };
// }

// export class StaffService {
//   async createStaffProfile(
//     data: StaffCreateInput,
//     createdBy: string,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     session?: ClientSession,
//   ): Promise<IStaffProfile> {
//     const employeeCode = data.employeeCode || generateEmployeeCode(data.name || 'STAFF');
//     const staffType = normalizeStaffType(data.staffType || data.position);
//     const joiningDate = data.joiningDate || new Date();

//     const staffData: Partial<IStaffProfile> = {
//       ...pickStaffFields(data as any),
//       staffType,
//       joiningDate,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//     };

//     const profile = await staffRepository.create(staffData as any, createdBy, session as any);

//     if (data.userId) {
//       const userUpdate: any = {
//         staffProfileId: profile._id,
//         restaurantId: new Types.ObjectId(restaurantId),
//         branchId: new Types.ObjectId(branchId),
//       };

//       if (data.roleId) userUpdate.roleRef = data.roleId;
//       userUpdate.role = staffType;
//       userUpdate.status = mapStaffStatusToUserStatus(data.status);

//       const userFields = pickUserFields(data as any);
//       Object.assign(userUpdate, {
//         ...(userFields.name ? { name: userFields.name } : {}),
//         ...(userFields.email ? { email: userFields.email } : {}),
//         ...(userFields.phone ? { phone: userFields.phone } : {}),
//       });

//       await UserModel.findByIdAndUpdate(data.userId, userUpdate, { session });
//     }

//     return profile;
//   }

//   async createUserAndStaff(
//     payload: StaffCreateInput,
//     createdBy: string,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     userRole: string,
//     managerScope: 'restaurant' | 'branch' = 'branch',
//     session?: ClientSession,
//   ) {
//     if (!payload.name || !payload.email) {
//       throw new AppError('Name and email are required', 400);
//     }

//     const normalizedRole = normalizeStaffType(userRole);
//     const tempPassword =
//       payload.password ||
//       Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 4);

//     const ownSession = session || await mongoose.startSession();
//     const shouldCommit = !session;

//     try {
//       if (shouldCommit) ownSession.startTransaction();

//       const [user] = await UserModel.create(
//         [
//           {
//             name: payload.name,
//             email: payload.email,
//             phone: payload.phone || '',
//             password: tempPassword,
//             // role: normalizedRole,
//             role: normalizedRole === "manager"
//  ? "manager"
//  : "staff",
//             restaurantId,
//             branchId,
//             managerScope: normalizedRole === 'manager' ? managerScope : 'branch',
//             status: 'Active',
//             permissions: payload.permissions || [],
//           },
//         ],
//         { session: ownSession },
//       );

//       const staff = await this.createStaffProfile(
//         {
//           ...payload,
//           userId: user._id,
//           staffType: normalizedRole,
//         },
//         createdBy,
//         restaurantId,
//         branchId,
//         ownSession,
//       );

//       await UserModel.findByIdAndUpdate(
//         user._id,
//         {
//           staffProfileId: staff._id,
//           roleRef: payload.roleId || undefined,
//           role: normalizedRole,
//           status: 'Active',
//         },
//         { session: ownSession },
//       );

//       if (shouldCommit) await ownSession.commitTransaction();

//       return { user, staff, tempPassword };
//     } catch (error) {
//       if (shouldCommit) await ownSession.abortTransaction();
//       throw error;
//     } finally {
//       if (shouldCommit) ownSession.endSession();
//     }
//   }

//   async getStaffById(
//     id: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);
//     return profile;
//   }

//   async getAllStaff(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findAll(restaurantId, branchId, options);
//   }

//   async getStaffWithFilters(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     filters: {
//       status?: string;
//       staffType?: string;
//       employmentType?: string;
//       roleId?: string;
//       search?: string;
//     },
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findWithFilters(restaurantId, branchId, filters, options);
//   }

//   async searchStaff(
//     query: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.search(query, restaurantId, branchId, options);
//   }

//   async updateStaffProfile(
//     id: string | Types.ObjectId,
//     updateData: StaffUpdateInput,
//     updatedBy: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IStaffProfile> {
//     const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//     if (!existing) throw new AppError('Staff profile not found', 404);

//     const staffType = normalizeStaffType(
//       updateData.staffType || existing.staffType,
//     );

//     const staffUpdates: Partial<IStaffProfile> = {
//       ...pickStaffFields(updateData as any),
//       staffType,
//     };

//     delete (staffUpdates as any).roleId;
//     // delete (staffUpdates as any).staffType;
//     delete (staffUpdates as any).joiningDate;
//     delete (staffUpdates as any).employeeCode;

//     const updated = await staffRepository.update(
//       id,
//       restaurantId,
//       branchId,
//       {
//         ...staffUpdates,
//         staffType,
//       } as Partial<IStaffProfile>,
//       updatedBy,
//     );

//     if (!updated) throw new AppError('Failed to update staff profile', 500);

//     if (existing.userId) {
//       const userUpdate: any = {};

//       const userFields = pickUserFields(updateData as any);
//       if (userFields.name) userUpdate.name = userFields.name;
//       if (userFields.email) userUpdate.email = userFields.email;
//       if (userFields.phone) userUpdate.phone = userFields.phone;

//       userUpdate.role = staffType;

//       if (updateData.roleId) userUpdate.roleRef = updateData.roleId;
//       if (updateData.status) userUpdate.status = mapStaffStatusToUserStatus(updateData.status as string);

//       if (Object.keys(userUpdate).length > 0) {
//         await UserModel.findByIdAndUpdate(existing.userId, userUpdate);
//       }
//     }

//     return updated;
//   }

//   async deleteStaff(
//     id: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//     if (!existing) throw new AppError('Staff profile not found', 404);

//     const deleted = await staffRepository.delete(id, restaurantId, branchId, true);

//     if (deleted && existing.userId) {
//       await UserModel.findByIdAndUpdate(existing.userId, {
//         status: 'Inactive',
//       });
//     }

//     return deleted;
//   }

//   async addDocument(
//     staffId: string | Types.ObjectId,
//     documentData: Partial<IStaffDocument>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);

//     profile.documents.push({
//       type: (documentData.type as any) || 'other',
//       isVerified: false,
//       ...documentData,
//     } as IStaffDocument);

//     await profile.save();
//     return profile;
//   }

//   async verifyDocument(
//     staffId: string | Types.ObjectId,
//     docId: string,
//     isVerified: boolean,
//     verifiedBy: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     notes?: string,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);

//     const doc = profile.documents.find((d) => (d as any)._id?.toString() === docId);
//     if (!doc) throw new AppError('Document not found', 404);

//     doc.isVerified = isVerified;
//     doc.verifiedBy = new Types.ObjectId(verifiedBy);
//     doc.verifiedAt = new Date();
//     if (notes) doc.notes = notes;

//     await profile.save();
//     return profile;
//   }

//   async getStaffCountByStatus(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ) {
//     return staffRepository.countByStatus(restaurantId, branchId);
//   }

//   async getActiveStaffCount(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<number> {
//     return staffRepository.getActiveCount(restaurantId, branchId);
//   }

//   async getStaffByType(
//     staffType: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findByType(staffType, restaurantId, branchId, options);
//   }

//   async staffExists(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<boolean> {
//     return staffRepository.exists(staffId, restaurantId, branchId);
//   }
// }

// export const staffService = new StaffService();



// import mongoose, { Types, ClientSession } from 'mongoose';
// import StaffProfileModel, { IStaffProfile, IStaffDocument, StaffRole, EmploymentType, StaffStatus } from './staff.model';
// import UserModel from '../../models/User';
// import AppError from '../../utils/AppError';
// import staffRepository, { PaginationOptions } from './staff.repository';

// export type StaffCreateInput = {
//   name: string;
//   email: string;
//   password?: string;
//   phone?: string;
//   role: StaffRole;
//   branchId?: string | Types.ObjectId;
//   employmentType?: EmploymentType;
//   joiningDate?: Date | string;
//   dateOfBirth?: Date | string;
//   status?: StaffStatus;
//   salary?: number;
//   address?: string;
//   city?: string;
//   cnic?: string;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: IStaffProfile['emergencyContact'];
//   notes?: string;
// };

// export type StaffUpdateInput = {
//   name?: string;
//   email?: string;
//   phone?: string;
//   role?: StaffRole;
//   employmentType?: EmploymentType;
//   joiningDate?: Date | string;
//   dateOfBirth?: Date | string;
//   status?: StaffStatus;
//   salary?: number;
//   address?: string;
//   city?: string;
//   cnic?: string;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: IStaffProfile['emergencyContact'];
//   notes?: string;
// };

// const ALLOWED_ROLES: StaffRole[] = [
//   'manager',
//   'waiter',
//   'chef',
//   'kitchen',
//   'delivery',
//   'cashier',
//   'cleaner',
//   'security',
//   'other',
// ];

// function normalizeRole(input?: string): StaffRole {
//   const raw = String(input || '').trim().toLowerCase();
//   return ALLOWED_ROLES.includes(raw as StaffRole) ? (raw as StaffRole) : 'other';
// }

// function mapStaffStatusToUserStatus(status?: string): 'Active' | 'Inactive' | 'Suspended' {
//   switch ((status || '').toLowerCase()) {
//     case 'suspended':
//       return 'Suspended';
//     case 'terminated':
//     case 'resigned':
//       return 'Inactive';
//     case 'on_leave':
//     case 'active':
//     default:
//       return 'Active';
//   }
// }

// function parseDateMaybe(value?: Date | string) {
//   if (!value) return undefined;
//   const date = value instanceof Date ? value : new Date(value);
//   return Number.isNaN(date.getTime()) ? undefined : date;
// }

// function buildProfileFields(data: Record<string, any>) {
//   return {
//     employmentType: data.employmentType,
//     joiningDate: parseDateMaybe(data.joiningDate),
//     dateOfBirth: parseDateMaybe(data.dateOfBirth),
//     status: data.status,
//     salary: data.salary,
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

// function buildUserFields(data: Record<string, any>) {
//   return {
//     name: data.name,
//     email: data.email,
//     phone: data.phone,
//     role: normalizeRole(data.role),
//   };
// }

// export class StaffService {
//   // async createStaffProfile(
//   //   data: { userId: string | Types.ObjectId } & Partial<Omit<StaffCreateInput, 'name' | 'email' | 'phone' | 'password' | 'role'>> & {
//   //     employmentType?: EmploymentType;
//   //     status?: StaffStatus;
//   //   },
//   //   createdBy: string,
//   //   restaurantId: string | Types.ObjectId,
//   //   branchId: string | Types.ObjectId,
//   //   session?: ClientSession,
//   // ): Promise<IStaffProfile> {
//   //   if (!data.userId) {
//   //     throw new AppError('userId is required to create staff profile', 400);
//   //   }

//   //   const profileData: Partial<IStaffProfile> = {
//   //     userId: new Types.ObjectId(data.userId),
//   //     restaurantId: new Types.ObjectId(restaurantId),
//   //     branchId: new Types.ObjectId(branchId),
//   //     employmentType: data.employmentType || 'full_time',
//   //     joiningDate: data.joiningDate ? parseDateMaybe(data.joiningDate) || new Date() : new Date(),
//   //     status: data.status || 'active',
//   //     salary: data.salary ?? 0,
//   //     address: data.address,
//   //     city: data.city,
//   //     cnic: data.cnic,
//   //     dateOfBirth: parseDateMaybe(data.dateOfBirth),
//   //     gender: data.gender,
//   //     vehicleType: data.vehicleType,
//   //     vehicleNumber: data.vehicleNumber,
//   //     vehicleRegistration: data.vehicleRegistration,
//   //     emergencyContact: data.emergencyContact,
//   //     notes: data.notes,
//   //     createdBy: new Types.ObjectId(createdBy),
//   //   };

//   //   const profile = await staffRepository.create(profileData as any, createdBy, session as any);
//   //   return profile;
//   // }

//   async createStaffProfile(
//   data: { userId: string | Types.ObjectId } &
//   Partial<Omit<StaffCreateInput, 'name' | 'email' | 'phone' | 'password' | 'role'>> & {
//     employmentType?: EmploymentType;
//     status?: StaffStatus;
//   },
//   createdBy: string,
//   restaurantId: string | Types.ObjectId,
//   branchId: string | Types.ObjectId,
//   session?: ClientSession,
// ): Promise<IStaffProfile> {

//   if (!data.userId) {
//     throw new AppError(
//       'userId is required to create staff profile',
//       400
//     );
//   }


//   const profileData: Partial<IStaffProfile> = {

//     userId: new Types.ObjectId(data.userId),

//     restaurantId:
//       new Types.ObjectId(restaurantId),

//     branchId:
//       new Types.ObjectId(branchId),

//     employmentType:
//       data.employmentType || 'full_time',

//     joiningDate:
//       data.joiningDate
//       ? parseDateMaybe(data.joiningDate) || new Date()
//       : new Date(),

//     status:
//       data.status || 'active',

//     salary:
//       data.salary ?? 0,

//     address:data.address,

//     city:data.city,

//     cnic:data.cnic,

//     dateOfBirth:
//       parseDateMaybe(data.dateOfBirth),

//     gender:data.gender,

//     vehicleType:data.vehicleType,

//     vehicleNumber:data.vehicleNumber,

//     vehicleRegistration:data.vehicleRegistration,

//     emergencyContact:data.emergencyContact,

//     notes:data.notes,

//     createdBy:
//       new Types.ObjectId(createdBy),
//   };


//   const profile =
//     await staffRepository.create(
//       profileData as any
//     );


//   return profile;
// }

//   async createUserAndStaff(
//     payload: StaffCreateInput,
//     createdBy: string,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     session?: ClientSession,
//   ) {
//     if (!payload.name || !payload.email) {
//       throw new AppError('Name and email are required', 400);
//     }

//     const role = normalizeRole(payload.role);
//     const tempPassword =
//       payload.password ||
//       Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 4);

//     const ownSession = session || (await mongoose.startSession());
//     const shouldCommit = !session;

//     try {
//       if (shouldCommit) ownSession.startTransaction();

//       const [user] = await UserModel.create(
//         [
//           {
//             name: payload.name,
//             email: payload.email,
//             phone: payload.phone || '',
//             password: tempPassword,
//             role,
//             restaurantId,
//             branchId,
//             status: 'Active',
//           },
//         ],
//         { session: ownSession },
//       );

//       const staff = await this.createStaffProfile(
//         {
//           userId: user._id,
//           employmentType: payload.employmentType,
//           joiningDate: payload.joiningDate,
//           dateOfBirth: payload.dateOfBirth,
//           status: payload.status,
//           salary: payload.salary,
//           address: payload.address,
//           city: payload.city,
//           cnic: payload.cnic,
//           gender: payload.gender,
//           vehicleType: payload.vehicleType,
//           vehicleNumber: payload.vehicleNumber,
//           vehicleRegistration: payload.vehicleRegistration,
//           emergencyContact: payload.emergencyContact,
//           notes: payload.notes,
//         },
//         createdBy,
//         restaurantId,
//         branchId,
//         ownSession,
//       );

//       if (shouldCommit) await ownSession.commitTransaction();

//       return { user, staff, tempPassword };
//     } catch (error) {
//       if (shouldCommit) await ownSession.abortTransaction();
//       throw error;
//     } finally {
//       if (shouldCommit) ownSession.endSession();
//     }
//   }

//   async getStaffById(
//     id: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);
//     return profile;
//   }

//   async getAllStaff(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findAll(restaurantId, branchId, options);
//   }

//   async getStaffWithFilters(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     filters: {
//       status?: string;
//       role?: string;
//       staffType?: string;
//       employmentType?: string;
//       search?: string;
//     },
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findWithFilters(restaurantId, branchId, filters, options);
//   }

//   async searchStaff(
//     query: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.search(query, restaurantId, branchId, options);
//   }

//   async updateStaffProfile(
//     id: string | Types.ObjectId,
//     updateData: StaffUpdateInput,
//     updatedBy: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IStaffProfile> {
//     const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//     if (!existing) throw new AppError('Staff profile not found', 404);

//     const profileUpdates = buildProfileFields(updateData as any);

//     const updated = await staffRepository.update(
//       id,
//       restaurantId,
//       branchId,
//       profileUpdates as Partial<IStaffProfile>,
//       updatedBy,
//     );

//     if (!updated) throw new AppError('Failed to update staff profile', 500);

//     if (existing.userId) {
//       const userUpdate: any = {};

//       const userFields = buildUserFields(updateData as any);
//       if (userFields.name) userUpdate.name = userFields.name;
//       if (userFields.email) userUpdate.email = userFields.email;
//       if (userFields.phone) userUpdate.phone = userFields.phone;
//       if (userFields.role) userUpdate.role = userFields.role;

//       if (updateData.status) {
//         userUpdate.status = mapStaffStatusToUserStatus(updateData.status);
//       }

//       if (Object.keys(userUpdate).length > 0) {
//         await UserModel.findByIdAndUpdate(existing.userId, userUpdate);
//       }
//     }

//     return updated;
//   }

//   async deleteStaff(
//     id: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//     if (!existing) throw new AppError('Staff profile not found', 404);

//     const deleted = await staffRepository.delete(id, restaurantId, branchId, true);

//     if (deleted && existing.userId) {
//       await UserModel.findByIdAndUpdate(existing.userId, {
//         status: 'Inactive',
//       });
//     }

//     return deleted;
//   }

//   async addDocument(
//     staffId: string | Types.ObjectId,
//     documentData: Partial<IStaffDocument>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);

//     profile.documents.push({
//       type: (documentData.type as any) || 'other',
//       isVerified: false,
//       ...documentData,
//     } as IStaffDocument);

//     await profile.save();
//     return profile;
//   }

//   async verifyDocument(
//     staffId: string | Types.ObjectId,
//     docId: string,
//     isVerified: boolean,
//     verifiedBy: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     notes?: string,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);

//     const doc = profile.documents.find((d) => (d as any)._id?.toString() === docId);
//     if (!doc) throw new AppError('Document not found', 404);

//     doc.isVerified = isVerified;
//     doc.verifiedBy = new Types.ObjectId(verifiedBy);
//     doc.verifiedAt = new Date();
//     if (notes) doc.notes = notes;

//     await profile.save();
//     return profile;
//   }

//   async getStaffCountByStatus(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ) {
//     return staffRepository.countByStatus(restaurantId, branchId);
//   }

//   async getActiveStaffCount(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<number> {
//     return staffRepository.getActiveCount(restaurantId, branchId);
//   }

//   async getStaffByType(
//     role: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findByRole(role, restaurantId, branchId, options);
//   }

//   async staffExists(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<boolean> {
//     return staffRepository.exists(staffId, restaurantId, branchId);
//   }
// }

// export const staffService = new StaffService();


// import mongoose, { Types, ClientSession } from 'mongoose';
// import StaffProfileModel, {
//   IStaffProfile,
//   IStaffDocument,
//   StaffRole,
//   EmploymentType,
//   StaffStatus,
// } from './staff.model';
// import UserModel from '../../models/User';
// import AppError from '../../utils/AppError';
// import staffRepository, { PaginationOptions } from './staff.repository';
// import { generateEmployeeCode } from './staff.schema';
// import { shiftService } from '../shift/shift.service';

// export type StaffCreateInput = {
//   name: string;
//   email: string;
//   password?: string;
//   phone?: string;
//   role: StaffRole;
//   branchId?: string | Types.ObjectId;
//   managerScope?: 'restaurant' | 'branch';
//   employeeCode?: string;
//   employmentType?: EmploymentType;
//   joiningDate?: Date | string;
//   dateOfBirth?: Date | string;
//   status?: StaffStatus;
//   salary?: number;
//   address?: string;
//   city?: string;
//   cnic?: string;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: IStaffProfile['emergencyContact'];
//   notes?: string;
// };

// export type StaffUpdateInput = {
//   name?: string;
//   email?: string;
//   phone?: string;
//   role?: StaffRole;
//   employeeCode?: string;
//   employmentType?: EmploymentType;
//   joiningDate?: Date | string;
//   dateOfBirth?: Date | string;
//   status?: StaffStatus;
//   salary?: number;
//   address?: string;
//   city?: string;
//   cnic?: string;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: IStaffProfile['emergencyContact'];
//   notes?: string;
// };

// const ALLOWED_ROLES: StaffRole[] = [
//   'manager',
//   'waiter',
//   'chef',
//   'kitchen',
//   'delivery',
//   'cashier',
//   'cleaner',
//   'security',
//   'other',
// ];

// function normalizeRole(input?: string): StaffRole {
//   const raw = String(input || '').trim().toLowerCase();
//   return ALLOWED_ROLES.includes(raw as StaffRole) ? (raw as StaffRole) : 'other';
// }

// function mapStaffStatusToUserStatus(status?: string): 'Active' | 'Inactive' | 'Suspended' {
//   switch ((status || '').toLowerCase()) {
//     case 'suspended':
//       return 'Suspended';
//     case 'terminated':
//     case 'resigned':
//       return 'Inactive';
//     case 'on_leave':
//     case 'active':
//     default:
//       return 'Active';
//   }
// }

// function parseDateMaybe(value?: Date | string) {
//   if (!value) return undefined;
//   const date = value instanceof Date ? value : new Date(value);
//   return Number.isNaN(date.getTime()) ? undefined : date;
// }

// function buildProfileFields(data: Record<string, any>) {
//   return {
//     employeeCode: data.employeeCode,
//     employmentType: data.employmentType,
//     joiningDate: parseDateMaybe(data.joiningDate),
//     dateOfBirth: parseDateMaybe(data.dateOfBirth),
//     status: data.status,
//     salary: data.salary,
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

// function buildUserFields(data: Record<string, any>) {
//   return {
//     name: data.name,
//     email: data.email,
//     phone: data.phone,
//     role: data.role ? normalizeRole(data.role) : undefined,
//   };
// }

// export class StaffService {
//   async createStaffProfile(
//     data: { userId: string | Types.ObjectId } & Partial<StaffCreateInput>,
//     createdBy: string,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     session?: ClientSession,
//   ): Promise<IStaffProfile> {
//     if (!data.userId) {
//       throw new AppError('userId is required to create staff profile', 400);
//     }

//     const profileData: Partial<IStaffProfile> = {
//       userId: new Types.ObjectId(data.userId),
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       employeeCode: data.employeeCode || generateEmployeeCode(data.name || 'STAFF'),
//       employmentType: data.employmentType || 'full_time',
//       joiningDate: data.joiningDate ? parseDateMaybe(data.joiningDate) || new Date() : new Date(),
//       status: data.status || 'active',
//       salary: data.salary ?? 0,
//       address: data.address,
//       city: data.city,
//       cnic: data.cnic,
//       dateOfBirth: parseDateMaybe(data.dateOfBirth),
//       gender: data.gender,
//       vehicleType: data.vehicleType,
//       vehicleNumber: data.vehicleNumber,
//       vehicleRegistration: data.vehicleRegistration,
//       emergencyContact: data.emergencyContact,
//       notes: data.notes,
//       createdBy: new Types.ObjectId(createdBy),
//     };

//     const profile = await staffRepository.create(profileData as any, createdBy, session);
//     return profile;
//   }

//   async createUserAndStaff(
//     payload: StaffCreateInput,
//     createdBy: string,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     session?: ClientSession,
//   ) {
//     if (!payload.name || !payload.email) {
//       throw new AppError('Name and email are required', 400);
//     }

//     const role = normalizeRole(payload.role);
//     const tempPassword =
//       payload.password ||
//       Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 4);

//     const ownSession = session || (await mongoose.startSession());
//     const shouldCommit = !session;

//     try {
//       if (shouldCommit) ownSession.startTransaction();

//       const [user] = await UserModel.create(
//         [
//           {
//             name: payload.name,
//             email: payload.email,
//             phone: payload.phone || '',
//             password: tempPassword,
//             role,
//             restaurantId,
//             branchId,
//             managerScope: role === 'manager' ? (payload.managerScope || 'branch') : undefined,
//             status: 'Active',
//             signUpWithGoogle: false,
//           },
//         ],
//         { session: ownSession },
//       );

//       const staff = await this.createStaffProfile(
//         {
//           userId: user._id,
//           employeeCode: payload.employeeCode,
//           employmentType: payload.employmentType,
//           joiningDate: payload.joiningDate,
//           dateOfBirth: payload.dateOfBirth,
//           status: payload.status,
//           salary: payload.salary,
//           address: payload.address,
//           city: payload.city,
//           cnic: payload.cnic,
//           gender: payload.gender,
//           vehicleType: payload.vehicleType,
//           vehicleNumber: payload.vehicleNumber,
//           vehicleRegistration: payload.vehicleRegistration,
//           emergencyContact: payload.emergencyContact,
//           notes: payload.notes,
//           role,
//           name: payload.name,
//         } as any,
//         createdBy,
//         restaurantId,
//         branchId,
//         ownSession,
//       );

//       await UserModel.findByIdAndUpdate(
//         user._id,
//         {
//           staffProfileId: staff._id,
//           roleRef: undefined,
//           role,
//           status: 'Active',
//           branchId,
//           restaurantId,
//           managerScope: role === 'manager' ? (payload.managerScope || 'branch') : undefined,
//         },
//         { session: ownSession },
//       );

//       if (shouldCommit) await ownSession.commitTransaction();

//       return { user, staff, tempPassword };
//     } catch (error) {
//       if (shouldCommit) await ownSession.abortTransaction();
//       throw error;
//     } finally {
//       if (shouldCommit) ownSession.endSession();
//     }
//   }

//   async getStaffById(
//     id: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);
//     return profile;
//   }

//   async getAllStaff(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findAll(restaurantId, branchId, options);
//   }

// async getStaffWithCurrentShift(
//   restaurantId: string | Types.ObjectId,
//   branchId: string | Types.ObjectId,
//   filters: any,
//   options: PaginationOptions,
// ) {
//   const result = await staffRepository.findAll(
//     restaurantId,
//     branchId,
//     options,
//     filters,
//   );

//   const staffWithShift = await Promise.all(
//     result.data.map(async (staff: any) => {
//       const plainStaff = staff?.toObject ? staff.toObject() : staff;

//       let currentShift = null;

//       try {
//         currentShift = await shiftService.getCurrentStaffShift(
//           plainStaff._id,
//           restaurantId,
//           branchId,
//         );
//       } catch {
//         currentShift = null;
//       }

//       return {
//         ...plainStaff,
//         currentShift,
//       };
//     }),
//   );

//   return {
//     data: staffWithShift,
//     pagination: result.pagination,
//   };
// }

//   async getStaffWithFilters(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     filters: {
//       status?: string;
//       role?: string;
//       employmentType?: string;
//       search?: string;
//     },
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findWithFilters(restaurantId, branchId, filters, options);
//   }

//   async searchStaff(
//     query: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.search(query, restaurantId, branchId, options);
//   }

//   // async updateStaffProfile(
//   //   id: string | Types.ObjectId,
//   //   updateData: StaffUpdateInput,
//   //   updatedBy: string | Types.ObjectId,
//   //   restaurantId: string | Types.ObjectId,
//   //   branchId: string | Types.ObjectId,
//   // ): Promise<IStaffProfile> {
//   //   const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//   //   if (!existing) throw new AppError('Staff profile not found', 404);

//   //   const profileUpdates = buildProfileFields(updateData as any);

//   //   const updated = await staffRepository.update(
//   //     id,
//   //     restaurantId,
//   //     branchId,
//   //     profileUpdates as Partial<IStaffProfile>,
//   //     updatedBy,
//   //   );

//   //   if (!updated) throw new AppError('Failed to update staff profile', 500);

//   //   if (existing.userId) {
//   //     const userUpdate: any = {};
//   //     const userFields = buildUserFields(updateData as any);

//   //     if (userFields.name) userUpdate.name = userFields.name;
//   //     if (userFields.email) userUpdate.email = userFields.email;
//   //     if (userFields.phone) userUpdate.phone = userFields.phone;
//   //     if (userFields.role) userUpdate.role = userFields.role;

//   //     if (updateData.status) {
//   //       userUpdate.status = mapStaffStatusToUserStatus(updateData.status);
//   //     }

//   //     if (Object.keys(userUpdate).length > 0) {
//   //       await UserModel.findByIdAndUpdate(existing.userId, userUpdate);
//   //     }
//   //   }

//   //   return updated;
//   // }

//   async updateStaffProfile(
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

//   async deleteStaff(
//     id: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const existing = await staffRepository.findByIdInBranch(id, restaurantId, branchId);
//     if (!existing) throw new AppError('Staff profile not found', 404);

//     const deleted = await staffRepository.delete(id, restaurantId, branchId, true);

//     if (deleted && existing.userId) {
//       await UserModel.findByIdAndUpdate(existing.userId, {
//         status: 'Inactive',
//       });
//     }

//     return deleted;
//   }

//   async addDocument(
//     staffId: string | Types.ObjectId,
//     documentData: Partial<IStaffDocument>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);

//     profile.documents.push({
//       type: (documentData.type as any) || 'other',
//       isVerified: false,
//       ...documentData,
//     } as IStaffDocument);

//     await profile.save();
//     return profile;
//   }

//   async verifyDocument(
//     staffId: string | Types.ObjectId,
//     docId: string,
//     isVerified: boolean,
//     verifiedBy: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     notes?: string,
//   ): Promise<IStaffProfile> {
//     const profile = await staffRepository.findByIdInBranch(staffId, restaurantId, branchId);
//     if (!profile) throw new AppError('Staff profile not found', 404);

//     const doc = profile.documents.find((d) => (d as any)._id?.toString() === docId);
//     if (!doc) throw new AppError('Document not found', 404);

//     doc.isVerified = isVerified;
//     doc.verifiedBy = new Types.ObjectId(verifiedBy);
//     doc.verifiedAt = new Date();
//     if (notes) doc.notes = notes;

//     await profile.save();
//     return profile;
//   }

//   async getStaffCountByStatus(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ) {
//     return staffRepository.countByStatus(restaurantId, branchId);
//   }

//   async getActiveStaffCount(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<number> {
//     return staffRepository.getActiveCount(restaurantId, branchId);
//   }

//   async getStaffByType(
//     role: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return staffRepository.findByRole(role, restaurantId, branchId, options);
//   }

//   async staffExists(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<boolean> {
//     return staffRepository.exists(staffId, restaurantId, branchId);
//   }
// }

// export const staffService = new StaffService();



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
  salary?: number;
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
  salary?: number;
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

export class StaffService {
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
      salary: data.salary ?? 0,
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
          salary: payload.salary,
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

    return updated;
  }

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