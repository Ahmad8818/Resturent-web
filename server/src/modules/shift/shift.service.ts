// import { Types } from 'mongoose';
// import { IShift, IShiftAssignment } from './shift.model';
// import shiftRepository, { PaginationOptions } from './shift.repository';
// import AppError from '../../utils/AppError';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * SHIFT SERVICE - Business Logic Layer
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Implements business logic for shift management.
//  * - Create and manage shifts
//  * - Assign shifts to staff
//  * - Query shift schedules
//  * - Track shift history
//  * 
//  * All operations delegate to ShiftRepository for data access.
//  */

// export class ShiftService {
//     /**
//      * Create new shift
//      */
//     async createShift(
//         data: Partial<IShift>,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         createdBy: string | Types.ObjectId
//     ): Promise<IShift> {
//         // Validate time format
//         const validateTime = (time: string): boolean => /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
//         if (!validateTime(data.startTime!)) {
//             throw new AppError('Invalid start time format (HH:mm)', 400);
//         }
//         if (!validateTime(data.endTime!)) {
//             throw new AppError('Invalid end time format (HH:mm)', 400);
//         }

//         // Validate working days
//         if (!data.workingDays || data.workingDays.length === 0) {
//             throw new AppError('At least one working day is required', 400);
//         }

//         const shift = await shiftRepository.create({
//             ...data,
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             createdBy: new Types.ObjectId(createdBy),
//         });

//         return shift;
//     }

//     /**
//      * Get shift by ID
//      */
//     async getShiftById(
//         shiftId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IShift> {
//         const shift = await shiftRepository.findByIdInBranch(shiftId, restaurantId, branchId);
//         if (!shift) {
//             throw new AppError('Shift not found', 404);
//         }
//         return shift;
//     }

//     /**
//      * List shifts with pagination
//      */
//     async listShifts(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options: PaginationOptions = {}
//     ) {
//         return shiftRepository.list(restaurantId, branchId, options);
//     }

//     /**
//      * Get shifts by type
//      */
//     async getShiftsByType(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         shiftType: string
//     ): Promise<IShift[]> {
//         return shiftRepository.findByType(restaurantId, branchId, shiftType);
//     }

//     /**
//      * Update shift
//      */
//     async updateShift(
//         shiftId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         updateData: Partial<IShift>,
//         updatedBy: string | Types.ObjectId
//     ): Promise<IShift> {
//         // Verify shift exists
//         const shift = await this.getShiftById(shiftId, restaurantId, branchId);

//         // Validate times if provided
//         if (updateData.startTime) {
//             if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(updateData.startTime)) {
//                 throw new AppError('Invalid start time format (HH:mm)', 400);
//             }
//         }
//         if (updateData.endTime) {
//             if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(updateData.endTime)) {
//                 throw new AppError('Invalid end time format (HH:mm)', 400);
//             }
//         }

//         const updated = await shiftRepository.update(
//             shiftId,
//             restaurantId,
//             branchId,
//             {
//                 ...updateData,
//                 updatedBy: new Types.ObjectId(updatedBy),
//             }
//         );

//         if (!updated) {
//             throw new AppError('Failed to update shift', 500);
//         }

//         return updated;
//     }

//     /**
//      * Delete shift
//      */
//     async deleteShift(
//         shiftId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<boolean> {
//         // Verify shift exists
//         await this.getShiftById(shiftId, restaurantId, branchId);

//         // Check if there are active assignments
//         const activeAssignments = await shiftRepository.getShiftAssignments(
//             shiftId,
//             restaurantId,
//             branchId,
//             true
//         );

//         if (activeAssignments.length > 0) {
//             throw new AppError(
//                 'Cannot delete shift with active staff assignments',
//                 400
//             );
//         }

//         return shiftRepository.delete(shiftId, restaurantId, branchId);
//     }

//     // ─── SHIFT ASSIGNMENTS ────────────────────────────────────────────────────────

//     /**
//      * Assign shift to staff
//      */
//     async assignShift(
//         staffProfileId: string | Types.ObjectId,
//         shiftId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         effectiveFrom: Date,
//         effectiveTo?: Date,
//         assignedBy?: string | Types.ObjectId
//     ): Promise<IShiftAssignment> {
//         // Verify shift exists
//         const shift = await this.getShiftById(shiftId, restaurantId, branchId);

//         // Deactivate current assignments for this staff
//         await shiftRepository.deactivateStaffAssignments(
//             staffProfileId,
//             restaurantId,
//             branchId
//         );

//         // Create new assignment
//         const assignment = await shiftRepository.createAssignment({
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             shiftId: new Types.ObjectId(shiftId),
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             effectiveFrom,
//             effectiveTo: effectiveTo || undefined,
//             isActive: true,
//             assignedBy: new Types.ObjectId(assignedBy || '000000000000000000000000'),
//         });

//         return assignment;
//     }

//     /**
//      * Get staff current shift
//      */
//     async getStaffCurrentShift(
//         staffProfileId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IShiftAssignment | null> {
//         return shiftRepository.getStaffActiveShift(staffProfileId, restaurantId, branchId);
//     }

//     /**
//      * Get staff shift history
//      */
//     async getStaffShiftHistory(
//         staffProfileId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options: PaginationOptions = {}
//     ) {
//         return shiftRepository.getStaffAssignments(
//             staffProfileId,
//             restaurantId,
//             branchId,
//             options
//         );
//     }

//     /**
//      * Get staff assigned to shift
//      */
//     async getShiftStaffAssignments(
//         shiftId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IShiftAssignment[]> {
//         return shiftRepository.getShiftAssignments(shiftId, restaurantId, branchId, true);
//     }

//     /**
//      * Update shift assignment
//      */
//     async updateAssignment(
//         assignmentId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         updateData: Partial<IShiftAssignment>
//     ): Promise<IShiftAssignment> {
//         // Verify assignment exists
//         const assignment = await shiftRepository.findAssignmentByIdInBranch(
//             assignmentId,
//             restaurantId,
//             branchId
//         );

//         if (!assignment) {
//             throw new AppError('Shift assignment not found', 404);
//         }

//         const updated = await shiftRepository.updateAssignment(
//             assignmentId,
//             restaurantId,
//             branchId,
//             updateData
//         );

//         if (!updated) {
//             throw new AppError('Failed to update assignment', 500);
//         }

//         return updated;
//     }

//     /**
//      * End current shift assignment for staff
//      */
//     async endStaffAssignment(
//         staffProfileId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         endDate: Date
//     ): Promise<boolean> {
//         // Get active assignment
//         const assignment = await shiftRepository.getStaffActiveShift(
//             staffProfileId,
//             restaurantId,
//             branchId
//         );

//         if (!assignment) {
//             throw new AppError('No active shift assignment found', 404);
//         }

//         const updated = await shiftRepository.updateAssignment(
//             assignment._id,
//             restaurantId,
//             branchId,
//             {
//                 isActive: false,
//                 effectiveTo: endDate,
//             }
//         );

//         return !!updated;
//     }
// }

// export const shiftService = new ShiftService();



// import mongoose, { Types } from 'mongoose';
// import AppError from '../../utils/AppError';
// import shiftRepository, { PaginationOptions } from './shift.repository';
// import { IShift, IShiftAssignment } from './shift.model';
// import staffRepository from '../staff/staff.repository';

// export type ShiftManagerRole = 'admin' | 'manager';

// function getStaffRole(staff: any): string {
//   const user = typeof staff?.userId === 'object' ? staff.userId : null;
//   return String(user?.role || staff?.role || '').toLowerCase();
// }

// export class ShiftService {
//   async createShift(
//     data: Partial<IShift>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     createdBy: string | Types.ObjectId,
//   ): Promise<IShift> {
//     const validateTime = (time: string): boolean => /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);

//     if (!data.startTime || !validateTime(data.startTime)) {
//       throw new AppError('Invalid start time format (HH:mm)', 400);
//     }

//     if (!data.endTime || !validateTime(data.endTime)) {
//       throw new AppError('Invalid end time format (HH:mm)', 400);
//     }

//     if (!data.workingDays || data.workingDays.length === 0) {
//       throw new AppError('At least one working day is required', 400);
//     }

//     return shiftRepository.create({
//       ...data,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       createdBy: new Types.ObjectId(createdBy),
//     });
//   }

//   async getShiftById(
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IShift> {
//     const shift = await shiftRepository.findByIdInBranch(shiftId, restaurantId, branchId);
//     if (!shift) throw new AppError('Shift not found', 404);
//     return shift;
//   }

//   async listShifts(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options: PaginationOptions = {},
//   ) {
//     return shiftRepository.list(restaurantId, branchId, options);
//   }

//   async updateShift(
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<IShift>,
//     updatedBy: string | Types.ObjectId,
//   ): Promise<IShift> {
//     await this.getShiftById(shiftId, restaurantId, branchId);

//     if (updateData.startTime && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(updateData.startTime)) {
//       throw new AppError('Invalid start time format (HH:mm)', 400);
//     }

//     if (updateData.endTime && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(updateData.endTime)) {
//       throw new AppError('Invalid end time format (HH:mm)', 400);
//     }

//     const updated = await shiftRepository.update(
//       shiftId,
//       restaurantId,
//       branchId,
//       { ...updateData, updatedBy: new Types.ObjectId(updatedBy) },
//     );

//     if (!updated) throw new AppError('Failed to update shift', 500);
//     return updated;
//   }

//   async deleteShift(
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     await this.getShiftById(shiftId, restaurantId, branchId);

//     const activeAssignments = await shiftRepository.getShiftAssignments(shiftId, restaurantId, branchId, true);
//     if (activeAssignments.length > 0) {
//       throw new AppError('Cannot delete shift with active staff assignments', 400);
//     }

//     return shiftRepository.delete(shiftId, restaurantId, branchId);
//   }

//   async assignShift(
//     staffProfileId: string | Types.ObjectId,
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     effectiveFrom: Date,
//     effectiveTo: Date | undefined,
//     assignedBy: string | Types.ObjectId,
//     assignedByRole: ShiftManagerRole,
//   ): Promise<IShiftAssignment> {
//     if (assignedByRole !== 'admin' && assignedByRole !== 'manager') {
//       throw new AppError('Only admin or manager can assign shifts', 403);
//     }

//     const shift = await this.getShiftById(shiftId, restaurantId, branchId);
//     const staff = await staffRepository.findByIdInBranch(staffProfileId, restaurantId, branchId);

//     if (!staff) {
//       throw new AppError('Staff profile not found in this branch', 404);
//     }

//     const staffRole = getStaffRole(staff);

//     if (assignedByRole === 'manager' && staffRole === 'manager') {
//       throw new AppError('Manager can assign shifts only to staff members', 403);
//     }

//     if (staff.status !== 'active') {
//       throw new AppError('Only active staff can receive shifts', 400);
//     }

//     if (effectiveTo && effectiveTo <= effectiveFrom) {
//       throw new AppError('End date must be after start date', 400);
//     }

//     const session = await mongoose.startSession();

//     try {
//       session.startTransaction();

//       await shiftRepository.deactivateStaffAssignments(staffProfileId, restaurantId, branchId, session);

//       const activeCount = await shiftRepository.countActiveAssignmentsForShift(
//         shiftId,
//         restaurantId,
//         branchId,
//         session,
//       );

//       if (shift.maxStaff && activeCount >= shift.maxStaff) {
//         throw new AppError('Shift capacity reached', 400);
//       }

//       const userId = typeof staff.userId === 'object' ? staff.userId._id : staff.userId;

//       const assignment = await shiftRepository.createAssignment(
//         {
//           staffProfileId: new Types.ObjectId(staffProfileId),
//           shiftId: new Types.ObjectId(shiftId),
//           restaurantId: new Types.ObjectId(restaurantId),
//           branchId: new Types.ObjectId(branchId),
//           effectiveFrom,
//           effectiveTo: effectiveTo ?? null,
//           isActive: true,
//           assignedBy: new Types.ObjectId(assignedBy),
//           userId: new Types.ObjectId(userId),
//         },
//         session,
//       );

//       await session.commitTransaction();
//       return assignment;
//     } catch (error) {
//       await session.abortTransaction();
//       throw error;
//     } finally {
//       session.endSession();
//     }
//   }

//   async getStaffCurrentShift(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IShiftAssignment | null> {
//     return shiftRepository.getStaffActiveShift(staffProfileId, restaurantId, branchId);
//   }

//   async getStaffShiftHistory(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options: PaginationOptions = {},
//   ) {
//     return shiftRepository.getStaffAssignments(staffProfileId, restaurantId, branchId, options);
//   }

//   async getShiftStaffAssignments(
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IShiftAssignment[]> {
//     return shiftRepository.getShiftAssignments(shiftId, restaurantId, branchId, true);
//   }

//   async updateAssignment(
//     assignmentId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<IShiftAssignment>,
//   ): Promise<IShiftAssignment> {
//     const assignment = await shiftRepository.findAssignmentByIdInBranch(assignmentId, restaurantId, branchId);
//     if (!assignment) throw new AppError('Shift assignment not found', 404);

//     const updated = await shiftRepository.updateAssignment(assignmentId, restaurantId, branchId, updateData);
//     if (!updated) throw new AppError('Failed to update assignment', 500);
//     return updated;
//   }

//   async endStaffAssignment(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     endDate: Date,
//   ): Promise<boolean> {
//     const assignment = await shiftRepository.getStaffActiveShift(staffProfileId, restaurantId, branchId);
//     if (!assignment) throw new AppError('No active shift assignment found', 404);

//     const updated = await shiftRepository.updateAssignment(
//       assignment._id,
//       restaurantId,
//       branchId,
//       { isActive: false, effectiveTo: endDate },
//     );

//     return !!updated;
//   }

// async getCurrentStaffShift(
//   staffProfileId: string | Types.ObjectId,
//   restaurantId: string | Types.ObjectId,
//   branchId: string | Types.ObjectId,
// ) {
//   try {
//     const assignment = await shiftRepository.findCurrentStaffShift(
//       staffProfileId,
//       restaurantId,
//       branchId,
//     );

//     return assignment || null;
//   } catch (error) {
//     // For staff list pages, missing shift should never break the response
//     return null;
//   }
// }

// }

// export const shiftService = new ShiftService();


// import mongoose, { Types } from 'mongoose';
// import AppError from '../../utils/AppError';
// import shiftRepository, { PaginationOptions } from './shift.repository';
// import { IShift, IShiftAssignment } from './shift.model';
// import staffRepository from '../staff/staff.repository';

// export type ShiftManagerRole = 'admin' | 'manager';

// function getStaffRole(staff: any): string {
//   const user = typeof staff?.userId === 'object' ? staff.userId : null;
//   return String(user?.role || staff?.role || '').toLowerCase();
// }

// export class ShiftService {
//   async createShift(
//     data: Partial<IShift>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     createdBy: string | Types.ObjectId,
//   ): Promise<IShift> {
//     const validateTime = (time: string): boolean => /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);

//     if (!data.startTime || !validateTime(data.startTime)) {
//       throw new AppError('Invalid start time format (HH:mm)', 400);
//     }

//     if (!data.endTime || !validateTime(data.endTime)) {
//       throw new AppError('Invalid end time format (HH:mm)', 400);
//     }

//     if (!data.workingDays || data.workingDays.length === 0) {
//       throw new AppError('At least one working day is required', 400);
//     }

//     return shiftRepository.create({
//       ...data,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       createdBy: new Types.ObjectId(createdBy),
//     });
//   }

//   async getShiftById(
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IShift> {
//     const shift = await shiftRepository.findByIdInBranch(shiftId, restaurantId, branchId);
//     if (!shift) throw new AppError('Shift not found', 404);
//     return shift;
//   }

//   async listShifts(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options: PaginationOptions = {},
//   ) {
//     return shiftRepository.list(restaurantId, branchId, options);
//   }

//   async updateShift(
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<IShift>,
//     updatedBy: string | Types.ObjectId,
//   ): Promise<IShift> {
//     await this.getShiftById(shiftId, restaurantId, branchId);

//     if (updateData.startTime && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(updateData.startTime)) {
//       throw new AppError('Invalid start time format (HH:mm)', 400);
//     }

//     if (updateData.endTime && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(updateData.endTime)) {
//       throw new AppError('Invalid end time format (HH:mm)', 400);
//     }

//     const updated = await shiftRepository.update(
//       shiftId,
//       restaurantId,
//       branchId,
//       { ...updateData, updatedBy: new Types.ObjectId(updatedBy) },
//     );

//     if (!updated) throw new AppError('Failed to update shift', 500);
//     return updated;
//   }

//   async deleteShift(
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     await this.getShiftById(shiftId, restaurantId, branchId);

//     const activeAssignments = await shiftRepository.getShiftAssignments(shiftId, restaurantId, branchId, true);
//     if (activeAssignments.length > 0) {
//       throw new AppError('Cannot delete shift with active staff assignments', 400);
//     }

//     return shiftRepository.delete(shiftId, restaurantId, branchId);
//   }

//   async assignShift(
//     staffProfileId: string | Types.ObjectId,
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     effectiveFrom: Date,
//     effectiveTo: Date | undefined,
//     assignedBy: string | Types.ObjectId,
//     assignedByRole: ShiftManagerRole,
//   ): Promise<IShiftAssignment> {
//     if (assignedByRole !== 'admin' && assignedByRole !== 'manager') {
//       throw new AppError('Only admin or manager can assign shifts', 403);
//     }

//     const shift = await this.getShiftById(shiftId, restaurantId, branchId);
//     const staff = await staffRepository.findByIdInBranch(staffProfileId, restaurantId, branchId);

//     if (!staff) {
//       throw new AppError('Staff profile not found in this branch', 404);
//     }

//     const staffRole = getStaffRole(staff);

//     if (assignedByRole === 'manager' && staffRole === 'manager') {
//       throw new AppError('Manager can assign shifts only to staff members', 403);
//     }

//     if (staff.status !== 'active') {
//       throw new AppError('Only active staff can receive shifts', 400);
//     }

//     if (effectiveTo && effectiveTo <= effectiveFrom) {
//       throw new AppError('End date must be after start date', 400);
//     }

//     const session = await mongoose.startSession();

//     try {
//       session.startTransaction();

//       await shiftRepository.deactivateStaffAssignments(staffProfileId, restaurantId, branchId, session);

//       const activeCount = await shiftRepository.countActiveAssignmentsForShift(
//         shiftId,
//         restaurantId,
//         branchId,
//         session,
//       );

//       if (shift.maxStaff && activeCount >= shift.maxStaff) {
//         throw new AppError('Shift capacity reached', 400);
//       }

//       const userId = typeof staff.userId === 'object' ? staff.userId._id : staff.userId;

//       const assignment = await shiftRepository.createAssignment(
//         {
//           staffProfileId: new Types.ObjectId(staffProfileId),
//           shiftId: new Types.ObjectId(shiftId),
//           restaurantId: new Types.ObjectId(restaurantId),
//           branchId: new Types.ObjectId(branchId),
//           effectiveFrom,
//           effectiveTo: effectiveTo ?? null,
//           isActive: true,
//           assignedBy: new Types.ObjectId(assignedBy),
//           userId: new Types.ObjectId(userId),
//         },
//         session,
//       );

//       await session.commitTransaction();
//       return assignment;
//     } catch (error) {
//       await session.abortTransaction();
//       throw error;
//     } finally {
//       session.endSession();
//     }
//   }

//   async getStaffCurrentShift(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IShiftAssignment | null> {
//     return shiftRepository.getStaffActiveShift(staffProfileId, restaurantId, branchId);
//   }

//   async getStaffShiftHistory(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options: PaginationOptions = {},
//   ) {
//     return shiftRepository.getStaffAssignments(staffProfileId, restaurantId, branchId, options);
//   }

//   async getShiftStaffAssignments(
//     shiftId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IShiftAssignment[]> {
//     return shiftRepository.getShiftAssignments(shiftId, restaurantId, branchId, true);
//   }

//   async updateAssignment(
//     assignmentId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<IShiftAssignment>,
//   ): Promise<IShiftAssignment> {
//     const assignment = await shiftRepository.findAssignmentByIdInBranch(assignmentId, restaurantId, branchId);
//     if (!assignment) throw new AppError('Shift assignment not found', 404);

//     const updated = await shiftRepository.updateAssignment(assignmentId, restaurantId, branchId, updateData);
//     if (!updated) throw new AppError('Failed to update assignment', 500);
//     return updated;
//   }

//   async endStaffAssignment(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     endDate: Date,
//   ): Promise<boolean> {
//     const assignment = await shiftRepository.getStaffActiveShift(staffProfileId, restaurantId, branchId);
//     if (!assignment) throw new AppError('No active shift assignment found', 404);

//     const updated = await shiftRepository.updateAssignment(
//       assignment._id,
//       restaurantId,
//       branchId,
//       { isActive: false, effectiveTo: endDate },
//     );

//     return !!updated;
//   }

//   async getCurrentStaffShift(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     try {
//       const assignment = await shiftRepository.findCurrentStaffShift(
//         staffProfileId,
//         restaurantId,
//         branchId,
//       );

//       return assignment || null;
//     } catch {
//       return null;
//     }
//   }
// }

// export const shiftService = new ShiftService();


import mongoose, { Types } from 'mongoose';
import AppError from '../../utils/AppError';
import shiftRepository, { PaginationOptions } from './shift.repository';
import { IShift, IShiftAssignment } from './shift.model';
import staffRepository from '../staff/staff.repository';

export type ShiftManagerRole = 'admin' | 'manager';

function getStaffRole(staff: any): string {
  const user = typeof staff?.userId === 'object' ? staff.userId : null;
  return String(user?.role || staff?.role || '').toLowerCase();
}

export class ShiftService {
  async createShift(
    data: Partial<IShift>,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    createdBy: string | Types.ObjectId,
  ): Promise<IShift> {
    const validateTime = (time: string): boolean => /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);

    if (!data.startTime || !validateTime(data.startTime)) {
      throw new AppError('Invalid start time format (HH:mm)', 400);
    }

    if (!data.endTime || !validateTime(data.endTime)) {
      throw new AppError('Invalid end time format (HH:mm)', 400);
    }

    if (!data.workingDays || data.workingDays.length === 0) {
      throw new AppError('At least one working day is required', 400);
    }

    return shiftRepository.create({
      ...data,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      createdBy: new Types.ObjectId(createdBy),
    });
  }

  async getShiftById(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IShift> {
    const shift = await shiftRepository.findByIdInBranch(shiftId, restaurantId, branchId);
    if (!shift) throw new AppError('Shift not found', 404);
    return shift;
  }

  async listShifts(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ) {
    return shiftRepository.list(restaurantId, branchId, options);
  }

  async updateShift(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IShift>,
    updatedBy: string | Types.ObjectId,
  ): Promise<IShift> {
    await this.getShiftById(shiftId, restaurantId, branchId);

    if (updateData.startTime && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(updateData.startTime)) {
      throw new AppError('Invalid start time format (HH:mm)', 400);
    }

    if (updateData.endTime && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(updateData.endTime)) {
      throw new AppError('Invalid end time format (HH:mm)', 400);
    }

    const updated = await shiftRepository.update(
      shiftId,
      restaurantId,
      branchId,
      { ...updateData, updatedBy: new Types.ObjectId(updatedBy) },
    );

    if (!updated) throw new AppError('Failed to update shift', 500);
    return updated;
  }

  async deleteShift(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    await this.getShiftById(shiftId, restaurantId, branchId);

    const activeAssignments = await shiftRepository.getShiftAssignments(shiftId, restaurantId, branchId, true);
    if (activeAssignments.length > 0) {
      throw new AppError('Cannot delete shift with active staff assignments', 400);
    }

    return shiftRepository.delete(shiftId, restaurantId, branchId);
  }

  async assignShift(
    staffProfileId: string | Types.ObjectId,
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    effectiveFrom: Date,
    effectiveTo: Date | undefined,
    assignedBy: string | Types.ObjectId,
    assignedByRole: ShiftManagerRole,
  ): Promise<IShiftAssignment> {
    if (assignedByRole !== 'admin' && assignedByRole !== 'manager') {
      throw new AppError('Only admin or manager can assign shifts', 403);
    }

    const shift = await this.getShiftById(shiftId, restaurantId, branchId);
    const staff = await staffRepository.findByIdInBranch(staffProfileId, restaurantId, branchId);

    if (!staff) {
      throw new AppError('Staff profile not found in this branch', 404);
    }

    const staffRole = getStaffRole(staff);

    if (assignedByRole === 'manager' && staffRole === 'manager') {
      throw new AppError('Manager can assign shifts only to staff members', 403);
    }

    if (staff.status !== 'active') {
      throw new AppError('Only active staff can receive shifts', 400);
    }

    if (effectiveTo && effectiveTo <= effectiveFrom) {
      throw new AppError('End date must be after start date', 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      await shiftRepository.deactivateStaffAssignments(staffProfileId, restaurantId, branchId, session);

      const activeCount = await shiftRepository.countActiveAssignmentsForShift(
        shiftId,
        restaurantId,
        branchId,
        session,
      );

      if (shift.maxStaff && activeCount >= shift.maxStaff) {
        throw new AppError('Shift capacity reached', 400);
      }

      const userId = typeof staff.userId === 'object' ? staff.userId._id : staff.userId;

      const assignment = await shiftRepository.createAssignment(
        {
          staffProfileId: new Types.ObjectId(staffProfileId),
          shiftId: new Types.ObjectId(shiftId),
          restaurantId: new Types.ObjectId(restaurantId),
          branchId: new Types.ObjectId(branchId),
          effectiveFrom,
          effectiveTo: effectiveTo ?? null,
          isActive: true,
          assignedBy: new Types.ObjectId(assignedBy),
          userId: new Types.ObjectId(userId),
        },
        session,
      );

      await session.commitTransaction();
      return assignment;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async getStaffCurrentShift(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IShiftAssignment | null> {
    return shiftRepository.getStaffActiveShift(staffProfileId, restaurantId, branchId);
  }

  async getStaffShiftHistory(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ) {
    return shiftRepository.getStaffAssignments(staffProfileId, restaurantId, branchId, options);
  }

  async getShiftStaffAssignments(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IShiftAssignment[]> {
    return shiftRepository.getShiftAssignments(shiftId, restaurantId, branchId, true);
  }

  async updateAssignment(
    assignmentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IShiftAssignment>,
  ): Promise<IShiftAssignment> {
    const assignment = await shiftRepository.findAssignmentByIdInBranch(assignmentId, restaurantId, branchId);
    if (!assignment) throw new AppError('Shift assignment not found', 404);

    const updated = await shiftRepository.updateAssignment(assignmentId, restaurantId, branchId, updateData);
    if (!updated) throw new AppError('Failed to update assignment', 500);
    return updated;
  }

  async endStaffAssignment(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    endDate: Date,
  ): Promise<boolean> {
    const assignment = await shiftRepository.getStaffActiveShift(staffProfileId, restaurantId, branchId);
    if (!assignment) throw new AppError('No active shift assignment found', 404);

    const updated = await shiftRepository.updateAssignment(
      assignment._id,
      restaurantId,
      branchId,
      { isActive: false, effectiveTo: endDate },
    );

    return !!updated;
  }

  async getCurrentStaffShift(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    try {
      const assignment = await shiftRepository.findCurrentStaffShift(
        staffProfileId,
        restaurantId,
        branchId,
      );

      return assignment || null;
    } catch {
      return null;
    }
  }
}

export const shiftService = new ShiftService();