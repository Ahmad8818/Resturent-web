// import { Types } from 'mongoose';
// import AttendanceModel, { IAttendance, AttendanceStatus } from './attendance.model';
// import attendanceRepository, { PaginationOptions } from './attendance.repository';
// import AppError from '../../utils/AppError';
// import { shiftService } from '../shift/shift.service';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ATTENDANCE SERVICE - Business Logic Layer
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Implements business logic for attendance management.
 * - Mark check-in/check-out
 * - Manual attendance entry
 * - Generate attendance reports
 * - Calculate metrics (working hours, late, etc.)
 * 
 * All operations delegate to AttendanceRepository for data access.
 */

// export class AttendanceService {

//     private async resolveActiveShiftId(
//   staffProfileId: string | Types.ObjectId,
//   restaurantId: string | Types.ObjectId,
//   branchId: string | Types.ObjectId,
// ) {
//   const currentShift = await shiftService.getCurrentStaffShift(
//     staffProfileId,
//     restaurantId,
//     branchId,
//   );

//   return currentShift?.shift?._id ? new Types.ObjectId(currentShift.shift._id) : undefined;
// }

//     /**
//      * Create attendance record
//      */
//     // async createAttendance(
//     //     data: Partial<IAttendance>,
//     //     restaurantId: string | Types.ObjectId,
//     //     branchId: string | Types.ObjectId
//     // ): Promise<IAttendance> {
//     //     // Validate required fields
//     //     if (!data.staffProfileId || !data.userId || !data.date) {
//     //         throw new AppError('Staff ID, User ID, and Date are required', 400);
//     //     }

//     //     // Check if attendance already exists for this day
//     //     const existing = await attendanceRepository.findByStaffAndDate(
//     //         data.staffProfileId,
//     //         data.date,
//     //         restaurantId,
//     //         branchId
//     //     );

//     //     if (existing) {
//     //         throw new AppError('Attendance already recorded for this date', 409);
//     //     }

//     //     return attendanceRepository.create(
//     //         {
//     //             ...data,
//     //             restaurantId: new Types.ObjectId(restaurantId),
//     //             branchId: new Types.ObjectId(branchId),
//     //             status: data.status || 'absent',
//     //         }
//     //     );
//     // }

//     async createAttendance(
//   data: Partial<IAttendance>,
//   restaurantId: string | Types.ObjectId,
//   branchId: string | Types.ObjectId
// ): Promise<IAttendance> {
//   if (!data.staffProfileId || !data.userId || !data.date) {
//     throw new AppError('Staff ID, User ID, and Date are required', 400);
//   }

//   const existing = await attendanceRepository.findByStaffAndDate(
//     data.staffProfileId,
//     data.date,
//     restaurantId,
//     branchId
//   );

//   if (existing) {
//     throw new AppError('Attendance already recorded for this date', 409);
//   }

//   const shiftId =
//     data.shiftId ||
//     (await this.resolveActiveShiftId(data.staffProfileId, restaurantId, branchId));

//   return attendanceRepository.create({
//     ...data,
//     shiftId,
//     restaurantId: new Types.ObjectId(restaurantId),
//     branchId: new Types.ObjectId(branchId),
//     status: data.status || 'absent',
//   });
// }

//     /**
//      * Get attendance by ID
//      */
//     async getAttendanceById(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IAttendance> {
//         const attendance = await attendanceRepository.findByIdInBranch(
//             attendanceId,
//             restaurantId,
//             branchId
//         );

//         if (!attendance) {
//             throw new AppError('Attendance record not found', 404);
//         }

//         return attendance;
//     }

//     /**
//      * Get staff attendance for date range
//      */
//     async getStaffAttendance(
//         staffProfileId: string | Types.ObjectId,
//         startDate: Date,
//         endDate: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options?: PaginationOptions
//     ) {
//         return attendanceRepository.findByStaffAndDateRange(
//             staffProfileId,
//             startDate,
//             endDate,
//             restaurantId,
//             branchId,
//             options
//         );
//     }

//     /**
//      * Get daily attendance for branch
//      */
//     async getDailyAttendance(
//         date: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options?: PaginationOptions
//     ) {
//         return attendanceRepository.findByDateInBranch(
//             date,
//             restaurantId,
//             branchId,
//             options
//         );
//     }

//     /**
//      * Mark staff check-in
//      */
//     async markCheckIn(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         checkInTime?: Date
//     ): Promise<IAttendance> {
//         const attendance = await attendanceRepository.findByIdInBranch(
//             attendanceId,
//             restaurantId,
//             branchId
//         );

//         if (!attendance) {
//             throw new AppError('Attendance record not found', 404);
//         }

//         const checkInDate = checkInTime || new Date();

//         const updated = await attendanceRepository.markCheckIn(
//             attendanceId,
//             restaurantId,
//             branchId,
//             checkInDate
//         );

//         if (!updated) {
//             throw new AppError('Failed to mark check-in', 500);
//         }

//         return updated;
//     }

//     /**
//      * Mark staff check-out
//      */
//     async markCheckOut(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         checkOutTime?: Date
//     ): Promise<IAttendance> {
//         const attendance = await attendanceRepository.findByIdInBranch(
//             attendanceId,
//             restaurantId,
//             branchId
//         );

//         if (!attendance) {
//             throw new AppError('Attendance record not found', 404);
//         }

//         if (!attendance.checkIn) {
//             throw new AppError('Must check-in before check-out', 400);
//         }

//         const checkOutDate = checkOutTime || new Date();

//         const updated = await attendanceRepository.markCheckOut(
//             attendanceId,
//             restaurantId,
//             branchId,
//             checkOutDate
//         );

//         if (!updated) {
//             throw new AppError('Failed to mark check-out', 500);
//         }

//         return updated;
//     }

//     /**
//      * Update attendance record
//      */
//     async updateAttendance(
//         attendanceId: string | Types.ObjectId,
//         updateData: Partial<IAttendance>,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IAttendance> {
//         // Verify exists first
//         const existing = await attendanceRepository.findByIdInBranch(
//             attendanceId,
//             restaurantId,
//             branchId
//         );

//         if (!existing) {
//             throw new AppError('Attendance record not found', 404);
//         }

//         const updated = await attendanceRepository.update(
//             attendanceId,
//             restaurantId,
//             branchId,
//             updateData
//         );

//         if (!updated) {
//             throw new AppError('Failed to update attendance', 500);
//         }

//         return updated;
//     }

//     /**
//      * Manually record attendance (for manager)
//      */
//     // async recordManualAttendance(
//     //     staffProfileId: string | Types.ObjectId,
//     //     userId: string | Types.ObjectId,
//     //     date: Date,
//     //     status: AttendanceStatus,
//     //     restaurantId: string | Types.ObjectId,
//     //     branchId: string | Types.ObjectId,
//     //     recordedBy: string | Types.ObjectId,
//     //     notes?: string
//     // ): Promise<IAttendance> {
//     //     // Check if attendance already exists
//     //     const existing = await attendanceRepository.findByStaffAndDate(
//     //         staffProfileId,
//     //         date,
//     //         restaurantId,
//     //         branchId
//     //     );

//     //     if (existing) {
//     //         // Update existing
//     //         return attendanceRepository.update(
//     //             existing._id,
//     //             restaurantId,
//     //             branchId,
//     //             {
//     //                 status,
//     //                 isManualEntry: true,
//     //                 manualEntryBy: new Types.ObjectId(recordedBy),
//     //                 notes,
//     //             }
//     //         ) as Promise<IAttendance>;
//     //     }

//     //     // Create new
//     //     return attendanceRepository.create(
//     //         {
//     //             staffProfileId: new Types.ObjectId(staffProfileId),
//     //             userId: new Types.ObjectId(userId),
//     //             date,
//     //             status,
//     //             isManualEntry: true,
//     //             manualEntryBy: new Types.ObjectId(recordedBy),
//     //             notes,
//     //             restaurantId: new Types.ObjectId(restaurantId),
//     //             branchId: new Types.ObjectId(branchId),
//     //         }
//     //     );
//     // }

//     async recordManualAttendance(
//   staffProfileId: string | Types.ObjectId,
//   userId: string | Types.ObjectId,
//   date: Date,
//   status: AttendanceStatus,
//   restaurantId: string | Types.ObjectId,
//   branchId: string | Types.ObjectId,
//   recordedBy: string | Types.ObjectId,
//   notes?: string
// ): Promise<IAttendance> {
//   const existing = await attendanceRepository.findByStaffAndDate(
//     staffProfileId,
//     date,
//     restaurantId,
//     branchId
//   );

//   if (existing) {
//     return attendanceRepository.update(
//       existing._id,
//       restaurantId,
//       branchId,
//       {
//         status,
//         isManualEntry: true,
//         manualEntryBy: new Types.ObjectId(recordedBy),
//         notes,
//       }
//     ) as Promise<IAttendance>;
//   }

//   const shiftId = await this.resolveActiveShiftId(staffProfileId, restaurantId, branchId);

//   return attendanceRepository.create({
//     staffProfileId: new Types.ObjectId(staffProfileId),
//     userId: new Types.ObjectId(userId),
//     date,
//     status,
//     shiftId,
//     isManualEntry: true,
//     manualEntryBy: new Types.ObjectId(recordedBy),
//     notes,
//     restaurantId: new Types.ObjectId(restaurantId),
//     branchId: new Types.ObjectId(branchId),
//   });
// }
//     /**
//      * Delete attendance record
//      */
//     async deleteAttendance(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<boolean> {
//         const exists = await attendanceRepository.exists(
//             attendanceId,
//             restaurantId,
//             branchId
//         );

//         if (!exists) {
//             throw new AppError('Attendance record not found', 404);
//         }

//         return attendanceRepository.delete(attendanceId, restaurantId, branchId);
//     }

//     /**
//      * Get attendance statistics for branch
//      */
//     async getAttendanceStats(
//         date: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ) {
//         return attendanceRepository.getStatsByStatus(restaurantId, branchId, date);
//     }

//     /**
//      * Get monthly attendance report for staff
//      */
//     async getMonthlyReport(
//         staffProfileId: string | Types.ObjectId,
//         year: number,
//         month: number,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ) {
//         const startDate = new Date(year, month - 1, 1);
//         const endDate = new Date(year, month, 0);

//         const result = await attendanceRepository.findByStaffAndDateRange(
//             staffProfileId,
//             startDate,
//             endDate,
//             restaurantId,
//             branchId,
//             { page: 1, limit: 100 } // Get all records for month
//         );

//         // Calculate summary
//         const stats = {
//             totalDays: result.data.length,
//             presentDays: result.data.filter((a) => a.status === 'present').length,
//             absentDays: result.data.filter((a) => a.status === 'absent').length,
//             lateDays: result.data.filter((a) => a.status === 'late').length,
//             sickDays: result.data.filter((a) => a.status === 'sick').length,
//             onLeaveDays: result.data.filter((a) => a.status === 'on_leave').length,
//             halfDays: result.data.filter((a) => a.status === 'half_day').length,
//             totalWorkingHours: result.data.reduce((sum, a) => sum + (a.workingHours || 0), 0),
//             averageWorkingHours:
//                 result.data.length > 0
//                     ? result.data.reduce((sum, a) => sum + (a.workingHours || 0), 0) / result.data.length
//                     : 0,
//         };

//         return {
//             records: result.data,
//             summary: stats,
//             month,
//             year,
//         };
//     }
// }

// export const attendanceService = new AttendanceService();


// import { Types } from 'mongoose';
// import { IAttendance, AttendanceStatus } from './attendance.model';
// import attendanceRepository, { PaginationOptions } from './attendance.repository';
// import AppError from '../../utils/AppError';
// import { shiftService } from '../shift/shift.service';
// import {
//   calculateAttendanceMetrics,
//   ShiftTimingLike,
//   buildShiftSnapshot,
// } from './attendance.utils';

// type AttendanceWithShift = IAttendance & {
//   shiftId?: any;
//   shiftSnapshot?: any;
// };

// export class AttendanceService {
//   private async resolveActiveShiftId(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     try {
//       const currentShift = await shiftService.getCurrentStaffShift(
//         staffProfileId,
//         restaurantId,
//         branchId,
//       );

//       if (currentShift?.shift?._id) {
//         return new Types.ObjectId(currentShift.shift._id);
//       }

//       return undefined;
//     } catch {
//       return undefined;
//     }
//   }

//   private extractShiftTiming(shift: any): ShiftTimingLike | null {
//     if (!shift) return null;

//     if (typeof shift === 'object' && shift.startTime && shift.endTime) {
//       return {
//         _id: shift._id?.toString?.() || shift._id,
//         name: shift.name,
//         shiftType: shift.shiftType,
//         startTime: shift.startTime,
//         endTime: shift.endTime,
//         breakMinutes: shift.breakMinutes ?? 0,
//         lateGraceMinutes: shift.lateGraceMinutes ?? 0,
//         overtimeAllowedAfterMinutes: shift.overtimeAllowedAfterMinutes ?? 0,
//       };
//     }

//     return null;
//   }

//   private async resolveShiftContextForAttendance(
//     attendanceOrStaffId: AttendanceWithShift | { staffProfileId: Types.ObjectId | string; shiftId?: any; shiftSnapshot?: any },
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<ShiftTimingLike | null> {
//     try {
//       const snapshot = this.extractShiftTiming((attendanceOrStaffId as any).shiftSnapshot);
//       if (snapshot) return snapshot;

//       const existingShift = (attendanceOrStaffId as AttendanceWithShift).shiftId;
//       const existingShiftTiming = this.extractShiftTiming(existingShift);
//       if (existingShiftTiming) return existingShiftTiming;

//       if (existingShift && typeof existingShift === 'string') {
//         const shift = await shiftService.getShiftById(existingShift, restaurantId, branchId);
//         return this.extractShiftTiming(shift);
//       }

//       const shiftId = await this.resolveActiveShiftId(
//         (attendanceOrStaffId as any).staffProfileId,
//         restaurantId,
//         branchId,
//       );

//       if (!shiftId) return null;

//       const shift = await shiftService.getShiftById(shiftId, restaurantId, branchId);
//       return this.extractShiftTiming(shift);
//     } catch {
//       return null;
//     }
//   }

//   async createAttendance(
//     data: Partial<IAttendance>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     if (!data.staffProfileId || !data.userId || !data.date) {
//       throw new AppError('Staff ID, User ID, and Date are required', 400);
//     }

//     const existing = await attendanceRepository.findByStaffAndDate(
//       data.staffProfileId,
//       data.date,
//       restaurantId,
//       branchId,
//     );

//     if (existing) {
//       throw new AppError('Attendance already recorded for this date', 409);
//     }

//     const shift = await this.resolveShiftContextForAttendance(
//       { staffProfileId: data.staffProfileId, shiftId: data.shiftId, shiftSnapshot: (data as any).shiftSnapshot },
//       restaurantId,
//       branchId,
//     );

//     const checkIn = data.checkIn ? new Date(data.checkIn) : undefined;
//     const checkOut = data.checkOut ? new Date(data.checkOut) : undefined;

//     const metrics = calculateAttendanceMetrics({
//       checkIn,
//       checkOut,
//       shift,
//     });

//     const status =
//       data.status && !['present', 'late'].includes(data.status)
//         ? data.status
//         : checkIn
//           ? metrics.lateMinutes > 0
//             ? 'late'
//             : 'present'
//           : (data.status || 'absent');

//     return attendanceRepository.create({
//       ...data,
//       shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : (data.shiftId as any) || null,
//       shiftSnapshot: buildShiftSnapshot(shift) as any,
//       checkIn,
//       checkOut,
//       scheduledStart: metrics.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       status,
//     });
//   }

//   async getAttendanceById(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     return attendance;
//   }

//   async getStaffAttendance(
//     staffProfileId: string | Types.ObjectId,
//     startDate: Date,
//     endDate: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return attendanceRepository.findByStaffAndDateRange(
//       staffProfileId,
//       startDate,
//       endDate,
//       restaurantId,
//       branchId,
//       options,
//     );
//   }

//   async getDailyAttendance(
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return attendanceRepository.findByDateInBranch(date, restaurantId, branchId, options);
//   }

//   async markCheckIn(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     checkInTime?: Date,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     const checkInDate = checkInTime || new Date();

//     const shift = await this.resolveShiftContextForAttendance(
//       attendance as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     const metrics = calculateAttendanceMetrics({
//       checkIn: checkInDate,
//       shift,
//     });

//     const status = metrics.lateMinutes > 0 ? 'late' : 'present';

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       {
//         checkIn: checkInDate,
//         shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//         shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
//         scheduledStart: metrics.scheduledStart,
//         scheduledEnd: metrics.scheduledEnd,
//         lateMinutes: metrics.lateMinutes,
//         overtimeMinutes: 0,
//         grossWorkingMinutes: 0,
//         breakMinutesApplied: 0,
//         netWorkingMinutes: 0,
//         workingHours: 0,
//         status,
//       },
//     );

//     if (!updated) {
//       throw new AppError('Failed to mark check-in', 500);
//     }

//     return updated;
//   }

//   async markCheckOut(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     checkOutTime?: Date,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     if (!attendance.checkIn) {
//       throw new AppError('Must check-in before check-out', 400);
//     }

//     const checkOutDate = checkOutTime || new Date();

//     const shift = await this.resolveShiftContextForAttendance(
//       attendance as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     const metrics = calculateAttendanceMetrics({
//       checkIn: attendance.checkIn,
//       checkOut: checkOutDate,
//       shift: shift || (attendance.shiftSnapshot as any),
//     });

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       {
//         checkOut: checkOutDate,
//         shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//         shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
//         scheduledStart: metrics.scheduledStart || attendance.scheduledStart,
//         scheduledEnd: metrics.scheduledEnd || attendance.scheduledEnd,
//         lateMinutes: metrics.lateMinutes || attendance.lateMinutes,
//         overtimeMinutes: metrics.overtimeMinutes,
//         grossWorkingMinutes: metrics.grossWorkingMinutes,
//         breakMinutesApplied: metrics.breakMinutesApplied,
//         netWorkingMinutes: metrics.netWorkingMinutes,
//         workingHours: metrics.workingHours,
//         status: attendance.lateMinutes > 0 || metrics.lateMinutes > 0 ? 'late' : 'present',
//       },
//     );

//     if (!updated) {
//       throw new AppError('Failed to mark check-out', 500);
//     }

//     return updated;
//   }

//   async updateAttendance(
//     attendanceId: string | Types.ObjectId,
//     updateData: Partial<IAttendance>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     const existing = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!existing) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     const nextCheckIn = updateData.checkIn ? new Date(updateData.checkIn) : existing.checkIn;
//     const nextCheckOut = updateData.checkOut ? new Date(updateData.checkOut) : existing.checkOut;

//     const shift = await this.resolveShiftContextForAttendance(
//       existing as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     const metrics = calculateAttendanceMetrics({
//       checkIn: nextCheckIn || undefined,
//       checkOut: nextCheckOut || undefined,
//       shift: shift || (existing.shiftSnapshot as any),
//     });

//     const finalUpdate: Partial<IAttendance> = {
//       ...updateData,
//       checkIn: nextCheckIn,
//       checkOut: nextCheckOut,
//       shiftId:
//         updateData.shiftId ||
//         existing.shiftId ||
//         (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//       shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
//       scheduledStart: metrics.scheduledStart || existing.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       status:
//         updateData.status ||
//         (nextCheckIn
//           ? metrics.lateMinutes > 0
//             ? 'late'
//             : 'present'
//           : existing.status),
//     };

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       finalUpdate,
//     );

//     if (!updated) {
//       throw new AppError('Failed to update attendance', 500);
//     }

//     return updated;
//   }

//   async recordManualAttendance(
//     staffProfileId: string | Types.ObjectId,
//     userId: string | Types.ObjectId,
//     date: Date,
//     status: AttendanceStatus,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     recordedBy: string | Types.ObjectId,
//     notes?: string,
//     checkIn?: Date,
//     checkOut?: Date,
//   ): Promise<IAttendance> {
//     const existing = await attendanceRepository.findByStaffAndDate(
//       staffProfileId,
//       date,
//       restaurantId,
//       branchId,
//     );

//     const shift = await this.resolveShiftContextForAttendance(
//       { staffProfileId },
//       restaurantId,
//       branchId,
//     );

//     const metrics = calculateAttendanceMetrics({
//       checkIn,
//       checkOut,
//       shift,
//     });

//     const finalStatus =
//       checkIn && !['absent', 'on_leave', 'holiday', 'sick'].includes(status)
//         ? metrics.lateMinutes > 0
//           ? 'late'
//           : 'present'
//         : status;

//     if (existing) {
//       const updated = await attendanceRepository.update(
//         existing._id,
//         restaurantId,
//         branchId,
//         {
//           status: finalStatus,
//           checkIn: checkIn || existing.checkIn,
//           checkOut: checkOut || existing.checkOut,
//           shiftId:
//             existing.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//           shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
//           scheduledStart: metrics.scheduledStart || existing.scheduledStart,
//           scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
//           lateMinutes: metrics.lateMinutes,
//           overtimeMinutes: metrics.overtimeMinutes,
//           grossWorkingMinutes: metrics.grossWorkingMinutes,
//           breakMinutesApplied: metrics.breakMinutesApplied,
//           netWorkingMinutes: metrics.netWorkingMinutes,
//           workingHours: metrics.workingHours,
//           isManualEntry: true,
//           manualEntryBy: new Types.ObjectId(recordedBy),
//           notes,
//         },
//       );

//       if (!updated) {
//         throw new AppError('Failed to update manual attendance', 500);
//       }

//       return updated;
//     }

//     return attendanceRepository.create({
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       userId: new Types.ObjectId(userId),
//       date,
//       status: finalStatus,
//       shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : undefined,
//       shiftSnapshot: buildShiftSnapshot(shift) as any,
//       checkIn,
//       checkOut,
//       scheduledStart: metrics.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       isManualEntry: true,
//       manualEntryBy: new Types.ObjectId(recordedBy),
//       notes,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//     });
//   }

//   async deleteAttendance(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const exists = await attendanceRepository.exists(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!exists) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     return attendanceRepository.delete(attendanceId, restaurantId, branchId);
//   }

//   async getAttendanceStats(
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     return attendanceRepository.getStatsByStatus(restaurantId, branchId, date);
//   }

//   async getMonthlyReport(
//     staffProfileId: string | Types.ObjectId,
//     year: number,
//     month: number,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     const startDate = new Date(year, month - 1, 1);
//     const endDate = new Date(year, month, 0);

//     const result = await attendanceRepository.findByStaffAndDateRange(
//       staffProfileId,
//       startDate,
//       endDate,
//       restaurantId,
//       branchId,
//       { page: 1, limit: 100 },
//     );

//     const totalLateMinutes = result.data.reduce((sum, a) => sum + (a.lateMinutes || 0), 0);
//     const totalOvertimeMinutes = result.data.reduce((sum, a) => sum + (a.overtimeMinutes || 0), 0);
//     const totalGrossWorkingHours = result.data.reduce(
//       (sum, a) => sum + ((a.grossWorkingMinutes || 0) / 60),
//       0,
//     );
//     const totalNetWorkingHours = result.data.reduce((sum, a) => sum + (a.workingHours || 0), 0);

//     const stats = {
//       totalDays: result.data.length,
//       presentDays: result.data.filter((a) => a.status === 'present').length,
//       absentDays: result.data.filter((a) => a.status === 'absent').length,
//       lateDays: result.data.filter((a) => a.status === 'late').length,
//       sickDays: result.data.filter((a) => a.status === 'sick').length,
//       onLeaveDays: result.data.filter((a) => a.status === 'on_leave').length,
//       halfDays: result.data.filter((a) => a.status === 'half_day').length,
//       totalLateMinutes,
//       totalOvertimeMinutes,
//       totalGrossWorkingHours,
//       totalNetWorkingHours,
//       averageWorkingHours: result.data.length > 0 ? totalNetWorkingHours / result.data.length : 0,
//     };

//     return {
//       records: result.data,
//       summary: stats,
//       month,
//       year,
//     };
//   }
// }

// export const attendanceService = new AttendanceService();



// import { Types } from 'mongoose';
// import { IAttendance, AttendanceStatus } from './attendance.model';
// import attendanceRepository, { PaginationOptions } from './attendance.repository';
// import AppError from '../../utils/AppError';
// import { shiftService } from '../shift/shift.service';
// import {
//   calculateAttendanceMetrics,
//   ShiftTimingLike,
//   buildShiftSnapshot,
// } from './attendance.utils';

// type AttendanceWithShift = IAttendance & {
//   shiftId?: any;
//   shiftSnapshot?: any;
// };

// type AttendanceUiState = 'NO_SHIFT' | 'CAN_CHECK_IN' | 'CAN_CHECK_OUT' | 'COMPLETED';

// function isFinalStatus(status?: AttendanceStatus | string) {
//   return ['absent', 'on_leave', 'holiday', 'sick'].includes(String(status || ''));
// }

// export class AttendanceService {
//   private extractShiftTiming(shift: any): ShiftTimingLike | null {
//     if (!shift) return null;

//     const source = shift?.shift ? shift.shift : shift;

//     if (typeof source === 'object' && source.startTime && source.endTime) {
//       return {
//         _id: source._id?.toString?.() || source._id,
//         name: source.name,
//         shiftType: source.shiftType,
//         startTime: source.startTime,
//         endTime: source.endTime,
//         breakMinutes: source.breakMinutes ?? 0,
//         lateGraceMinutes: source.lateGraceMinutes ?? 0,
//         overtimeAllowedAfterMinutes: source.overtimeAllowedAfterMinutes ?? 0,
//       };
//     }

//     return null;
//   }

//   private async fetchAssignedShiftTiming(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<ShiftTimingLike> {
//     const lookup = (shiftService as any).getAssignedShiftForStaff;

//     if (typeof lookup !== 'function') {
//       throw new AppError('Shift assignment lookup is not configured', 500);
//     }

//     const result = await lookup(staffProfileId, restaurantId, branchId);
//     const shift = this.extractShiftTiming(result);

//     if (!shift || !shift._id) {
//       throw new AppError('No shift assigned for this staff member', 400);
//     }

//     return shift;
//   }

//   private async resolveShiftContextForAttendance(
//     attendanceOrStaffId:
//       | AttendanceWithShift
//       | { staffProfileId: Types.ObjectId | string; shiftId?: any; shiftSnapshot?: any },
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<ShiftTimingLike | null> {
//     try {
//       const snapshot = this.extractShiftTiming((attendanceOrStaffId as any).shiftSnapshot);
//       if (snapshot) return snapshot;

//       const existingShift = (attendanceOrStaffId as AttendanceWithShift).shiftId;
//       const existingShiftTiming = this.extractShiftTiming(existingShift);
//       if (existingShiftTiming) return existingShiftTiming;

//       if (existingShift && typeof existingShift === 'string') {
//         const shift = await (shiftService as any).getShiftById(existingShift, restaurantId, branchId);
//         return this.extractShiftTiming(shift);
//       }

//       const staffProfileId = (attendanceOrStaffId as any).staffProfileId;
//       if (!staffProfileId) return null;

//       return this.fetchAssignedShiftTiming(staffProfileId, restaurantId, branchId);
//     } catch {
//       return null;
//     }
//   }

//   private async requireShiftContextForAttendance(
//     attendanceOrStaffId:
//       | AttendanceWithShift
//       | { staffProfileId: Types.ObjectId | string; shiftId?: any; shiftSnapshot?: any },
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<ShiftTimingLike> {
//     const shift = await this.resolveShiftContextForAttendance(attendanceOrStaffId, restaurantId, branchId);
//     if (!shift) {
//       throw new AppError('No assigned shift found for this attendance record', 400);
//     }
//     return shift;
//   }

//   async createAttendance(
//     data: Partial<IAttendance>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     if (!data.staffProfileId || !data.userId || !data.date) {
//       throw new AppError('Staff ID, User ID, and Date are required', 400);
//     }

//     const existing = await attendanceRepository.findByStaffAndDate(
//       data.staffProfileId,
//       data.date,
//       restaurantId,
//       branchId,
//     );

//     if (existing) {
//       throw new AppError('Attendance already recorded for this date', 409);
//     }

//     const shift = await this.requireShiftContextForAttendance(
//       { staffProfileId: data.staffProfileId, shiftId: data.shiftId, shiftSnapshot: (data as any).shiftSnapshot },
//       restaurantId,
//       branchId,
//     );

//     const checkIn = data.checkIn ? new Date(data.checkIn) : undefined;
//     const checkOut = data.checkOut ? new Date(data.checkOut) : undefined;

//     const metrics = calculateAttendanceMetrics({
//       checkIn,
//       checkOut,
//       shift,
//     });

//     const status =
//       data.status && !['present', 'late'].includes(data.status)
//         ? data.status
//         : checkIn
//           ? metrics.lateMinutes > 0
//             ? 'late'
//             : 'present'
//           : (data.status || 'absent');

//     return attendanceRepository.create({
//       ...data,
//       shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : (data.shiftId as any) || null,
//       shiftSnapshot: buildShiftSnapshot(shift) as any,
//       checkIn,
//       checkOut,
//       scheduledStart: metrics.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       status,
//     });
//   }

//   async getAttendanceById(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     return attendance;
//   }

//   async getStaffAttendance(
//     staffProfileId: string | Types.ObjectId,
//     startDate: Date,
//     endDate: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return attendanceRepository.findByStaffAndDateRange(
//       staffProfileId,
//       startDate,
//       endDate,
//       restaurantId,
//       branchId,
//       options,
//     );
//   }

//   async getDailyAttendance(
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return attendanceRepository.findByDateInBranch(date, restaurantId, branchId, options);
//   }

//   async markCheckIn(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     checkInTime?: Date,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     if (attendance.checkIn) {
//       throw new AppError('Already checked in', 409);
//     }

//     const checkInDate = checkInTime || new Date();

//     const shift = await this.requireShiftContextForAttendance(
//       attendance as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     const metrics = calculateAttendanceMetrics({
//       checkIn: checkInDate,
//       shift,
//     });

//     const status = metrics.lateMinutes > 0 ? 'late' : 'present';

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       {
//         checkIn: checkInDate,
//         shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//         shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
//         scheduledStart: metrics.scheduledStart,
//         scheduledEnd: metrics.scheduledEnd,
//         lateMinutes: metrics.lateMinutes,
//         overtimeMinutes: 0,
//         grossWorkingMinutes: 0,
//         breakMinutesApplied: 0,
//         netWorkingMinutes: 0,
//         workingHours: 0,
//         status,
//       },
//     );

//     if (!updated) {
//       throw new AppError('Failed to mark check-in', 500);
//     }

//     return updated;
//   }

//   async markCheckOut(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     checkOutTime?: Date,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     if (!attendance.checkIn) {
//       throw new AppError('Must check-in before check-out', 400);
//     }

//     if (attendance.checkOut) {
//       throw new AppError('Already checked out', 409);
//     }

//     const checkOutDate = checkOutTime || new Date();

//     const shift = await this.requireShiftContextForAttendance(
//       attendance as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     const metrics = calculateAttendanceMetrics({
//       checkIn: attendance.checkIn,
//       checkOut: checkOutDate,
//       shift: shift || (attendance.shiftSnapshot as any),
//     });

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       {
//         checkOut: checkOutDate,
//         shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//         shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
//         scheduledStart: metrics.scheduledStart || attendance.scheduledStart,
//         scheduledEnd: metrics.scheduledEnd || attendance.scheduledEnd,
//         lateMinutes: metrics.lateMinutes || attendance.lateMinutes,
//         overtimeMinutes: metrics.overtimeMinutes,
//         grossWorkingMinutes: metrics.grossWorkingMinutes,
//         breakMinutesApplied: metrics.breakMinutesApplied,
//         netWorkingMinutes: metrics.netWorkingMinutes,
//         workingHours: metrics.workingHours,
//         status: attendance.lateMinutes > 0 || metrics.lateMinutes > 0 ? 'late' : 'present',
//       },
//     );

//     if (!updated) {
//       throw new AppError('Failed to mark check-out', 500);
//     }

//     return updated;
//   }

//   async updateAttendance(
//     attendanceId: string | Types.ObjectId,
//     updateData: Partial<IAttendance>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     const existing = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!existing) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     const nextCheckIn = updateData.checkIn ? new Date(updateData.checkIn) : existing.checkIn;
//     const nextCheckOut = updateData.checkOut ? new Date(updateData.checkOut) : existing.checkOut;

//     const shift = await this.resolveShiftContextForAttendance(
//       existing as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     const metrics = calculateAttendanceMetrics({
//       checkIn: nextCheckIn || undefined,
//       checkOut: nextCheckOut || undefined,
//       shift: shift || (existing.shiftSnapshot as any),
//     });

//     const finalUpdate: Partial<IAttendance> = {
//       ...updateData,
//       checkIn: nextCheckIn,
//       checkOut: nextCheckOut,
//       shiftId:
//         updateData.shiftId ||
//         existing.shiftId ||
//         (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//       shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
//       scheduledStart: metrics.scheduledStart || existing.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       status:
//         updateData.status ||
//         (nextCheckIn
//           ? metrics.lateMinutes > 0
//             ? 'late'
//             : 'present'
//           : existing.status),
//     };

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       finalUpdate,
//     );

//     if (!updated) {
//       throw new AppError('Failed to update attendance', 500);
//     }

//     return updated;
//   }

//   async recordManualAttendance(
//     staffProfileId: string | Types.ObjectId,
//     userId: string | Types.ObjectId,
//     date: Date,
//     status: AttendanceStatus,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     recordedBy: string | Types.ObjectId,
//     notes?: string,
//     checkIn?: Date,
//     checkOut?: Date,
//     shiftId?: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     const existing = await attendanceRepository.findByStaffAndDate(
//       staffProfileId,
//       date,
//       restaurantId,
//       branchId,
//     );

//     const shiftNeedsToExist =
//       !!checkIn || !!checkOut || !isFinalStatus(status) || !!shiftId;

//     const shift = shiftNeedsToExist
//       ? await this.resolveShiftContextForAttendance(
//           { staffProfileId, shiftId },
//           restaurantId,
//           branchId,
//         )
//       : await this.resolveShiftContextForAttendance(
//           { staffProfileId, shiftId },
//           restaurantId,
//           branchId,
//         ).catch(() => null);

//     const metrics = calculateAttendanceMetrics({
//       checkIn,
//       checkOut,
//       shift,
//     });

//     const finalStatus =
//       checkIn && !['absent', 'on_leave', 'holiday', 'sick'].includes(status)
//         ? metrics.lateMinutes > 0
//           ? 'late'
//           : 'present'
//         : status;

//     if (existing) {
//       const updated = await attendanceRepository.update(
//         existing._id,
//         restaurantId,
//         branchId,
//         {
//           status: finalStatus,
//           checkIn: checkIn || existing.checkIn,
//           checkOut: checkOut || existing.checkOut,
//           shiftId:
//             existing.shiftId ||
//             (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//           shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
//           scheduledStart: metrics.scheduledStart || existing.scheduledStart,
//           scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
//           lateMinutes: metrics.lateMinutes,
//           overtimeMinutes: metrics.overtimeMinutes,
//           grossWorkingMinutes: metrics.grossWorkingMinutes,
//           breakMinutesApplied: metrics.breakMinutesApplied,
//           netWorkingMinutes: metrics.netWorkingMinutes,
//           workingHours: metrics.workingHours,
//           isManualEntry: true,
//           manualEntryBy: new Types.ObjectId(recordedBy),
//           notes,
//         },
//       );

//       if (!updated) {
//         throw new AppError('Failed to update manual attendance', 500);
//       }

//       return updated;
//     }

//     return attendanceRepository.create({
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       userId: new Types.ObjectId(userId),
//       date,
//       status: finalStatus,
//       shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : shiftId ? new Types.ObjectId(String(shiftId)) : undefined,
//       shiftSnapshot: buildShiftSnapshot(shift) as any,
//       checkIn,
//       checkOut,
//       scheduledStart: metrics.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       isManualEntry: true,
//       manualEntryBy: new Types.ObjectId(recordedBy),
//       notes,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//     });
//   }

//   async deleteAttendance(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const exists = await attendanceRepository.exists(attendanceId, restaurantId, branchId);

//     if (!exists) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     return attendanceRepository.delete(attendanceId, restaurantId, branchId);
//   }

//   async getAttendanceStats(
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     return attendanceRepository.getStatsByStatus(restaurantId, branchId, date);
//   }

//   async getMonthlyReport(
//     staffProfileId: string | Types.ObjectId,
//     year: number,
//     month: number,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     const startDate = new Date(year, month - 1, 1);
//     const endDate = new Date(year, month, 0);

//     const result = await attendanceRepository.findByStaffAndDateRange(
//       staffProfileId,
//       startDate,
//       endDate,
//       restaurantId,
//       branchId,
//       { page: 1, limit: 100 },
//     );

//     const totalLateMinutes = result.data.reduce((sum, a) => sum + (a.lateMinutes || 0), 0);
//     const totalOvertimeMinutes = result.data.reduce((sum, a) => sum + (a.overtimeMinutes || 0), 0);
//     const totalGrossWorkingHours = result.data.reduce(
//       (sum, a) => sum + ((a.grossWorkingMinutes || 0) / 60),
//       0,
//     );
//     const totalNetWorkingHours = result.data.reduce((sum, a) => sum + (a.workingHours || 0), 0);

//     const stats = {
//       totalDays: result.data.length,
//       presentDays: result.data.filter((a) => a.status === 'present').length,
//       absentDays: result.data.filter((a) => a.status === 'absent').length,
//       lateDays: result.data.filter((a) => a.status === 'late').length,
//       sickDays: result.data.filter((a) => a.status === 'sick').length,
//       onLeaveDays: result.data.filter((a) => a.status === 'on_leave').length,
//       halfDays: result.data.filter((a) => a.status === 'half_day').length,
//       totalLateMinutes,
//       totalOvertimeMinutes,
//       totalGrossWorkingHours,
//       totalNetWorkingHours,
//       averageWorkingHours: result.data.length > 0 ? totalNetWorkingHours / result.data.length : 0,
//     };

//     return {
//       records: result.data,
//       summary: stats,
//       month,
//       year,
//     };
//   }

//   getUiState(attendance?: Pick<IAttendance, 'checkIn' | 'checkOut' | 'shiftId' | 'shiftSnapshot'> | null): AttendanceUiState {
//     if (!attendance?.shiftId && !attendance?.shiftSnapshot) return 'NO_SHIFT';
//     if (attendance?.checkIn && attendance?.checkOut) return 'COMPLETED';
//     if (attendance?.checkIn && !attendance?.checkOut) return 'CAN_CHECK_OUT';
//     return 'CAN_CHECK_IN';
//   }
// }

// export const attendanceService = new AttendanceService();


// import { Types } from 'mongoose';
// import { IAttendance, AttendanceStatus } from './attendance.model';
// import attendanceRepository, { PaginationOptions } from './attendance.repository';
// import AppError from '../../utils/AppError';
// import { shiftService } from '../shift/shift.service';
// import {
//   calculateAttendanceMetrics,
//   ShiftTimingLike,
//   buildShiftSnapshot,
// } from './attendance.utils';

// type AttendanceWithShift = IAttendance & {
//   shiftId?: any;
//   shiftSnapshot?: any;
// };

// export type AttendanceUiState = 'NO_SHIFT' | 'CAN_CHECK_IN' | 'CAN_CHECK_OUT' | 'COMPLETED';

// function isFinalStatus(status?: AttendanceStatus | string) {
//   return ['absent', 'on_leave', 'holiday', 'sick'].includes(String(status || ''));
// }

// export class AttendanceService {
//   private extractShiftTiming(source: any): ShiftTimingLike | null {
//     if (!source) return null;

//     const shift = source?.shift ? source.shift : source;

//     if (typeof shift === 'object' && shift.startTime && shift.endTime) {
//       return {
//         _id: shift._id?.toString?.() || shift._id,
//         name: shift.name,
//         shiftType: shift.shiftType,
//         startTime: shift.startTime,
//         endTime: shift.endTime,
//         breakMinutes: shift.breakMinutes ?? 0,
//         lateGraceMinutes: shift.lateGraceMinutes ?? 0,
//         overtimeAllowedAfterMinutes: shift.overtimeAllowedAfterMinutes ?? 0,
//       };
//     }

//     return null;
//   }

//   private async resolveAssignedShiftForStaff(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<ShiftTimingLike | null> {
//     const current = await shiftService.getCurrentStaffShift(staffProfileId, restaurantId, branchId);
//     return this.extractShiftTiming(current);
//   }

//   private async requireAssignedShiftForStaff(
//     staffProfileId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<ShiftTimingLike> {
//     const shift = await this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId);

//     if (!shift || !shift._id) {
//       throw new AppError('No assigned shift found for this staff member', 400);
//     }

//     return shift;
//   }

//   private async resolveShiftContextForAttendance(
//     attendanceOrStaffId:
//       | AttendanceWithShift
//       | { staffProfileId: Types.ObjectId | string; shiftId?: any; shiftSnapshot?: any },
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<ShiftTimingLike | null> {
//     try {
//       const snapshot = this.extractShiftTiming((attendanceOrStaffId as any).shiftSnapshot);
//       if (snapshot) return snapshot;

//       const existingShift = (attendanceOrStaffId as AttendanceWithShift).shiftId;
//       const existingShiftTiming = this.extractShiftTiming(existingShift);
//       if (existingShiftTiming) return existingShiftTiming;

//       if (existingShift && typeof existingShift === 'string') {
//         const shift = await shiftService.getShiftById(existingShift, restaurantId, branchId);
//         return this.extractShiftTiming(shift);
//       }

//       const staffProfileId = (attendanceOrStaffId as any).staffProfileId;
//       if (!staffProfileId) return null;

//       return this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId);
//     } catch {
//       return null;
//     }
//   }

//   async createAttendance(
//     data: Partial<IAttendance>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     if (!data.staffProfileId || !data.userId || !data.date) {
//       throw new AppError('Staff ID, User ID, and Date are required', 400);
//     }

//     const existing = await attendanceRepository.findByStaffAndDate(
//       data.staffProfileId,
//       data.date,
//       restaurantId,
//       branchId,
//     );

//     if (existing) {
//       throw new AppError('Attendance already recorded for this date', 409);
//     }

//     const checkIn = data.checkIn ? new Date(data.checkIn) : undefined;
//     const checkOut = data.checkOut ? new Date(data.checkOut) : undefined;
//     const statusValue = String(data.status || 'present');

//     const requiresShift =
//       !!checkIn || !!checkOut || !!data.shiftId || ['present', 'late'].includes(statusValue);

//     const shift = requiresShift
//       ? await this.requireAssignedShiftForStaff(data.staffProfileId, restaurantId, branchId)
//       : await this.resolveAssignedShiftForStaff(data.staffProfileId, restaurantId, branchId).catch(
//           () => null,
//         );

//     const metrics = calculateAttendanceMetrics({
//       checkIn,
//       checkOut,
//       shift,
//     });

//     const status =
//       data.status && !['present', 'late'].includes(data.status)
//         ? data.status
//         : checkIn
//           ? metrics.lateMinutes > 0
//             ? 'late'
//             : 'present'
//           : (data.status || 'absent');

//     return attendanceRepository.create({
//       ...data,
//       shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : (data.shiftId as any) || null,
//       shiftSnapshot: shift ? (buildShiftSnapshot(shift) as any) : null,
//       checkIn,
//       checkOut,
//       scheduledStart: metrics.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       status,
//     });
//   }

//   async getAttendanceById(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     return attendance;
//   }

//   async getStaffAttendance(
//     staffProfileId: string | Types.ObjectId,
//     startDate: Date,
//     endDate: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return attendanceRepository.findByStaffAndDateRange(
//       staffProfileId,
//       startDate,
//       endDate,
//       restaurantId,
//       branchId,
//       options,
//     );
//   }

//   async getDailyAttendance(
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return attendanceRepository.findByDateInBranch(date, restaurantId, branchId, options);
//   }

//   async getAttendanceContextForStaff(
//     staffProfileId: string | Types.ObjectId,
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     const [attendance, shift] = await Promise.all([
//       attendanceRepository.findByStaffAndDate(staffProfileId, date, restaurantId, branchId),
//       this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId),
//     ]);

//     let uiState: AttendanceUiState = 'NO_SHIFT';

//     if (shift) {
//       if (attendance?.checkIn && attendance?.checkOut) uiState = 'COMPLETED';
//       else if (attendance?.checkIn && !attendance?.checkOut) uiState = 'CAN_CHECK_OUT';
//       else uiState = 'CAN_CHECK_IN';
//     }

//     return {
//       date,
//       attendance,
//       shift,
//       uiState,
//       canCheckIn: uiState === 'CAN_CHECK_IN',
//       canCheckOut: uiState === 'CAN_CHECK_OUT',
//       hasShift: !!shift,
//     };
//   }

//   async markCheckIn(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     checkInTime?: Date,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     if (attendance.checkIn) {
//       throw new AppError('Already checked in', 409);
//     }

//     const checkInDate = checkInTime || new Date();

//     const shift = await this.resolveShiftContextForAttendance(
//       attendance as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     if (!shift) {
//       throw new AppError('No assigned shift found for this staff member', 400);
//     }

//     const metrics = calculateAttendanceMetrics({
//       checkIn: checkInDate,
//       shift,
//     });

//     const status = metrics.lateMinutes > 0 ? 'late' : 'present';

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       {
//         checkIn: checkInDate,
//         shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//         shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
//         scheduledStart: metrics.scheduledStart,
//         scheduledEnd: metrics.scheduledEnd,
//         lateMinutes: metrics.lateMinutes,
//         overtimeMinutes: 0,
//         grossWorkingMinutes: 0,
//         breakMinutesApplied: 0,
//         netWorkingMinutes: 0,
//         workingHours: 0,
//         status,
//       },
//     );

//     if (!updated) {
//       throw new AppError('Failed to mark check-in', 500);
//     }

//     return updated;
//   }

//   async markCheckOut(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     checkOutTime?: Date,
//   ): Promise<IAttendance> {
//     const attendance = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     if (!attendance.checkIn) {
//       throw new AppError('Must check-in before check-out', 400);
//     }

//     if (attendance.checkOut) {
//       throw new AppError('Already checked out', 409);
//     }

//     const checkOutDate = checkOutTime || new Date();

//     const shift = await this.resolveShiftContextForAttendance(
//       attendance as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     if (!shift) {
//       throw new AppError('No assigned shift found for this staff member', 400);
//     }

//     const metrics = calculateAttendanceMetrics({
//       checkIn: attendance.checkIn,
//       checkOut: checkOutDate,
//       shift,
//     });

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       {
//         checkOut: checkOutDate,
//         shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//         shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
//         scheduledStart: metrics.scheduledStart || attendance.scheduledStart,
//         scheduledEnd: metrics.scheduledEnd || attendance.scheduledEnd,
//         lateMinutes: metrics.lateMinutes || attendance.lateMinutes,
//         overtimeMinutes: metrics.overtimeMinutes,
//         grossWorkingMinutes: metrics.grossWorkingMinutes,
//         breakMinutesApplied: metrics.breakMinutesApplied,
//         netWorkingMinutes: metrics.netWorkingMinutes,
//         workingHours: metrics.workingHours,
//         status: attendance.lateMinutes > 0 || metrics.lateMinutes > 0 ? 'late' : 'present',
//       },
//     );

//     if (!updated) {
//       throw new AppError('Failed to mark check-out', 500);
//     }

//     return updated;
//   }

//   async updateAttendance(
//     attendanceId: string | Types.ObjectId,
//     updateData: Partial<IAttendance>,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     const existing = await attendanceRepository.findByIdInBranch(
//       attendanceId,
//       restaurantId,
//       branchId,
//     );

//     if (!existing) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     const nextCheckIn = updateData.checkIn ? new Date(updateData.checkIn) : existing.checkIn;
//     const nextCheckOut = updateData.checkOut ? new Date(updateData.checkOut) : existing.checkOut;

//     const shift = await this.resolveShiftContextForAttendance(
//       existing as AttendanceWithShift,
//       restaurantId,
//       branchId,
//     );

//     const metrics = calculateAttendanceMetrics({
//       checkIn: nextCheckIn || undefined,
//       checkOut: nextCheckOut || undefined,
//       shift: shift || (existing.shiftSnapshot as any),
//     });

//     const finalUpdate: Partial<IAttendance> = {
//       ...updateData,
//       checkIn: nextCheckIn,
//       checkOut: nextCheckOut,
//       shiftId:
//         updateData.shiftId ||
//         existing.shiftId ||
//         (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//       shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
//       scheduledStart: metrics.scheduledStart || existing.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       status:
//         updateData.status ||
//         (nextCheckIn ? (metrics.lateMinutes > 0 ? 'late' : 'present') : existing.status),
//     };

//     const updated = await attendanceRepository.update(
//       attendanceId,
//       restaurantId,
//       branchId,
//       finalUpdate,
//     );

//     if (!updated) {
//       throw new AppError('Failed to update attendance', 500);
//     }

//     return updated;
//   }

//   async recordManualAttendance(
//     staffProfileId: string | Types.ObjectId,
//     userId: string | Types.ObjectId,
//     date: Date,
//     status: AttendanceStatus,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     recordedBy: string | Types.ObjectId,
//     notes?: string,
//     checkIn?: Date,
//     checkOut?: Date,
//     shiftId?: string | Types.ObjectId,
//   ): Promise<IAttendance> {
//     const existing = await attendanceRepository.findByStaffAndDate(
//       staffProfileId,
//       date,
//       restaurantId,
//       branchId,
//     );

//     const shift =
//       checkIn || checkOut || !isFinalStatus(status) || shiftId
//         ? await this.resolveShiftContextForAttendance(
//             { staffProfileId, shiftId },
//             restaurantId,
//             branchId,
//           )
//         : await this.resolveShiftContextForAttendance(
//             { staffProfileId, shiftId },
//             restaurantId,
//             branchId,
//           ).catch(() => null);

//     const metrics = calculateAttendanceMetrics({
//       checkIn,
//       checkOut,
//       shift,
//     });

//     const finalStatus =
//       checkIn && !['absent', 'on_leave', 'holiday', 'sick'].includes(status)
//         ? metrics.lateMinutes > 0
//           ? 'late'
//           : 'present'
//         : status;

//     if (existing) {
//       const updated = await attendanceRepository.update(
//         existing._id,
//         restaurantId,
//         branchId,
//         {
//           status: finalStatus,
//           checkIn: checkIn || existing.checkIn,
//           checkOut: checkOut || existing.checkOut,
//           shiftId:
//             existing.shiftId ||
//             (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
//           shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
//           scheduledStart: metrics.scheduledStart || existing.scheduledStart,
//           scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
//           lateMinutes: metrics.lateMinutes,
//           overtimeMinutes: metrics.overtimeMinutes,
//           grossWorkingMinutes: metrics.grossWorkingMinutes,
//           breakMinutesApplied: metrics.breakMinutesApplied,
//           netWorkingMinutes: metrics.netWorkingMinutes,
//           workingHours: metrics.workingHours,
//           isManualEntry: true,
//           manualEntryBy: new Types.ObjectId(recordedBy),
//           notes,
//         },
//       );

//       if (!updated) {
//         throw new AppError('Failed to update manual attendance', 500);
//       }

//       return updated;
//     }

//     return attendanceRepository.create({
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       userId: new Types.ObjectId(userId),
//       date,
//       status: finalStatus,
//       shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : shiftId ? new Types.ObjectId(String(shiftId)) : undefined,
//       shiftSnapshot: buildShiftSnapshot(shift) as any,
//       checkIn,
//       checkOut,
//       scheduledStart: metrics.scheduledStart,
//       scheduledEnd: metrics.scheduledEnd,
//       lateMinutes: metrics.lateMinutes,
//       overtimeMinutes: metrics.overtimeMinutes,
//       grossWorkingMinutes: metrics.grossWorkingMinutes,
//       breakMinutesApplied: metrics.breakMinutesApplied,
//       netWorkingMinutes: metrics.netWorkingMinutes,
//       workingHours: metrics.workingHours,
//       isManualEntry: true,
//       manualEntryBy: new Types.ObjectId(recordedBy),
//       notes,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//     });
//   }

//   async deleteAttendance(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const exists = await attendanceRepository.exists(attendanceId, restaurantId, branchId);

//     if (!exists) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     return attendanceRepository.delete(attendanceId, restaurantId, branchId);
//   }

//   async getAttendanceStats(
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     return attendanceRepository.getStatsByStatus(restaurantId, branchId, date);
//   }

//   async getMonthlyReport(
//     staffProfileId: string | Types.ObjectId,
//     year: number,
//     month: number,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     const startDate = new Date(year, month - 1, 1);
//     const endDate = new Date(year, month, 0);

//     const result = await attendanceRepository.findByStaffAndDateRange(
//       staffProfileId,
//       startDate,
//       endDate,
//       restaurantId,
//       branchId,
//       { page: 1, limit: 100 },
//     );

//     const totalLateMinutes = result.data.reduce((sum, a) => sum + (a.lateMinutes || 0), 0);
//     const totalOvertimeMinutes = result.data.reduce((sum, a) => sum + (a.overtimeMinutes || 0), 0);
//     const totalGrossWorkingHours = result.data.reduce(
//       (sum, a) => sum + ((a.grossWorkingMinutes || 0) / 60),
//       0,
//     );
//     const totalNetWorkingHours = result.data.reduce((sum, a) => sum + (a.workingHours || 0), 0);

//     const stats = {
//       totalDays: result.data.length,
//       presentDays: result.data.filter((a) => a.status === 'present').length,
//       absentDays: result.data.filter((a) => a.status === 'absent').length,
//       lateDays: result.data.filter((a) => a.status === 'late').length,
//       sickDays: result.data.filter((a) => a.status === 'sick').length,
//       onLeaveDays: result.data.filter((a) => a.status === 'on_leave').length,
//       halfDays: result.data.filter((a) => a.status === 'half_day').length,
//       totalLateMinutes,
//       totalOvertimeMinutes,
//       totalGrossWorkingHours,
//       totalNetWorkingHours,
//       averageWorkingHours: result.data.length > 0 ? totalNetWorkingHours / result.data.length : 0,
//     };

//     return {
//       records: result.data,
//       summary: stats,
//       month,
//       year,
//     };
//   }

//   getUiState(
//     attendance?: Pick<IAttendance, 'checkIn' | 'checkOut' | 'shiftId' | 'shiftSnapshot'> | null,
//   ): AttendanceUiState {
//     if (!attendance?.shiftId && !attendance?.shiftSnapshot) return 'NO_SHIFT';
//     if (attendance?.checkIn && attendance?.checkOut) return 'COMPLETED';
//     if (attendance?.checkIn && !attendance?.checkOut) return 'CAN_CHECK_OUT';
//     return 'CAN_CHECK_IN';
//   }
// }

// export const attendanceService = new AttendanceService();


import { Types } from 'mongoose';
import { IAttendance, AttendanceStatus } from './attendance.model';
import attendanceRepository, { PaginationOptions } from './attendance.repository';
import AppError from '../../utils/AppError';
import { shiftService } from '../shift/shift.service';
import {
  calculateAttendanceMetrics,
  ShiftTimingLike,
  buildShiftSnapshot,
} from './attendance.utils';

type AttendanceWithShift = IAttendance & {
  shiftId?: any;
  shiftSnapshot?: any;
};

type AttendanceUiState = 'NO_SHIFT' | 'CAN_CHECK_IN' | 'CAN_CHECK_OUT' | 'COMPLETED';

function isFinalStatus(status?: AttendanceStatus | string) {
  return ['absent', 'on_leave', 'holiday', 'sick'].includes(String(status || ''));
}

export class AttendanceService {
  private extractShiftTiming(source: any): ShiftTimingLike | null {
    if (!source) return null;

    const shift = source?.shift ? source.shift : source;

    if (typeof shift === 'object' && shift.startTime && shift.endTime) {
      return {
        _id: shift._id?.toString?.() || shift._id,
        name: shift.name,
        shiftType: shift.shiftType,
        startTime: shift.startTime,
        endTime: shift.endTime,
        breakMinutes: shift.breakMinutes ?? 0,
        lateGraceMinutes: shift.lateGraceMinutes ?? 0,
        overtimeAllowedAfterMinutes: shift.overtimeAllowedAfterMinutes ?? 0,
      };
    }

    return null;
  }

  private async resolveAssignedShiftForStaff(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ShiftTimingLike | null> {
    const current = await shiftService.getCurrentStaffShift(staffProfileId, restaurantId, branchId);
    return this.extractShiftTiming(current);
  }

  private async requireAssignedShiftForStaff(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ShiftTimingLike> {
    const shift = await this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId);

    if (!shift || !shift._id) {
      throw new AppError('No assigned shift found for this staff member', 400);
    }

    return shift;
  }

  private async resolveShiftContextForAttendance(
    attendanceOrStaffId:
      | AttendanceWithShift
      | { staffProfileId: Types.ObjectId | string; shiftId?: any; shiftSnapshot?: any },
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ShiftTimingLike | null> {
    try {
      const snapshot = this.extractShiftTiming((attendanceOrStaffId as any).shiftSnapshot);
      if (snapshot) return snapshot;

      const existingShift = (attendanceOrStaffId as AttendanceWithShift).shiftId;
      const existingShiftTiming = this.extractShiftTiming(existingShift);
      if (existingShiftTiming) return existingShiftTiming;

      if (existingShift && typeof existingShift === 'string') {
        const shift = await shiftService.getShiftById(existingShift, restaurantId, branchId);
        return this.extractShiftTiming(shift);
      }

      const staffProfileId = (attendanceOrStaffId as any).staffProfileId;
      if (!staffProfileId) return null;

      return this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId);
    } catch {
      return null;
    }
  }

  async createAttendance(
    data: Partial<IAttendance>,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAttendance> {
    if (!data.staffProfileId || !data.userId || !data.date) {
      throw new AppError('Staff ID, User ID, and Date are required', 400);
    }

    const existing = await attendanceRepository.findByStaffAndDate(
      data.staffProfileId,
      data.date,
      restaurantId,
      branchId,
    );

    if (existing) {
      throw new AppError('Attendance already recorded for this date', 409);
    }

    const checkIn = data.checkIn ? new Date(data.checkIn) : undefined;
    const checkOut = data.checkOut ? new Date(data.checkOut) : undefined;
    const statusValue = String(data.status || 'present');

    const requiresShift =
      !!checkIn || !!checkOut || !!data.shiftId || ['present', 'late'].includes(statusValue);

    const shift = requiresShift
      ? await this.requireAssignedShiftForStaff(data.staffProfileId, restaurantId, branchId)
      : await this.resolveAssignedShiftForStaff(data.staffProfileId, restaurantId, branchId).catch(
          () => null,
        );

    const metrics = calculateAttendanceMetrics({
      checkIn,
      checkOut,
      shift,
    });

    const status =
      data.status && !['present', 'late'].includes(data.status)
        ? data.status
        : checkIn
          ? metrics.lateMinutes > 0
            ? 'late'
            : 'present'
          : (data.status || 'absent');

    return attendanceRepository.create({
      ...data,
      shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : (data.shiftId as any) || null,
      shiftSnapshot: shift ? (buildShiftSnapshot(shift) as any) : null,
      checkIn,
      checkOut,
      scheduledStart: metrics.scheduledStart,
      scheduledEnd: metrics.scheduledEnd,
      lateMinutes: metrics.lateMinutes,
      overtimeMinutes: metrics.overtimeMinutes,
      grossWorkingMinutes: metrics.grossWorkingMinutes,
      breakMinutesApplied: metrics.breakMinutesApplied,
      netWorkingMinutes: metrics.netWorkingMinutes,
      workingHours: metrics.workingHours,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      status,
    });
  }

  async getAttendanceById(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAttendance> {
    const attendance = await attendanceRepository.findByIdInBranch(
      attendanceId,
      restaurantId,
      branchId,
    );

    if (!attendance) {
      throw new AppError('Attendance record not found', 404);
    }

    return attendance;
  }

  async getStaffAttendance(
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ) {
    return attendanceRepository.findByStaffAndDateRange(
      staffProfileId,
      startDate,
      endDate,
      restaurantId,
      branchId,
      options,
    );
  }

  async getDailyAttendance(
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ) {
    return attendanceRepository.findByDateInBranch(date, restaurantId, branchId, options);
  }

  async getAttendanceContextForStaff(
    staffProfileId: string | Types.ObjectId,
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    const [attendance, shift] = await Promise.all([
      attendanceRepository.findByStaffAndDate(staffProfileId, date, restaurantId, branchId),
      this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId),
    ]);

    let uiState: AttendanceUiState = 'NO_SHIFT';

    if (shift) {
      if (attendance?.checkIn && attendance?.checkOut) uiState = 'COMPLETED';
      else if (attendance?.checkIn && !attendance?.checkOut) uiState = 'CAN_CHECK_OUT';
      else uiState = 'CAN_CHECK_IN';
    }

    return {
      date,
      attendance,
      shift,
      uiState,
      canCheckIn: uiState === 'CAN_CHECK_IN',
      canCheckOut: uiState === 'CAN_CHECK_OUT',
      hasShift: !!shift,
    };
  }

  async markCheckIn(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    checkInTime?: Date,
  ): Promise<IAttendance> {
    const attendance = await attendanceRepository.findByIdInBranch(
      attendanceId,
      restaurantId,
      branchId,
    );

    if (!attendance) {
      throw new AppError('Attendance record not found', 404);
    }

    if (attendance.checkIn) {
      throw new AppError('Already checked in', 409);
    }

    const checkInDate = checkInTime || new Date();

    const shift = await this.resolveShiftContextForAttendance(
      attendance as AttendanceWithShift,
      restaurantId,
      branchId,
    );

    if (!shift) {
      throw new AppError('No assigned shift found for this staff member', 400);
    }

    const metrics = calculateAttendanceMetrics({
      checkIn: checkInDate,
      shift,
    });

    const status = metrics.lateMinutes > 0 ? 'late' : 'present';

    const updated = await attendanceRepository.update(
      attendanceId,
      restaurantId,
      branchId,
      {
        checkIn: checkInDate,
        shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
        shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
        scheduledStart: metrics.scheduledStart,
        scheduledEnd: metrics.scheduledEnd,
        lateMinutes: metrics.lateMinutes,
        overtimeMinutes: 0,
        grossWorkingMinutes: 0,
        breakMinutesApplied: 0,
        netWorkingMinutes: 0,
        workingHours: 0,
        status,
      },
    );

    if (!updated) {
      throw new AppError('Failed to mark check-in', 500);
    }

    return updated;
  }

  async markCheckOut(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    checkOutTime?: Date,
  ): Promise<IAttendance> {
    const attendance = await attendanceRepository.findByIdInBranch(
      attendanceId,
      restaurantId,
      branchId,
    );

    if (!attendance) {
      throw new AppError('Attendance record not found', 404);
    }

    if (!attendance.checkIn) {
      throw new AppError('Must check-in before check-out', 400);
    }

    if (attendance.checkOut) {
      throw new AppError('Already checked out', 409);
    }

    const checkOutDate = checkOutTime || new Date();

    const shift = await this.resolveShiftContextForAttendance(
      attendance as AttendanceWithShift,
      restaurantId,
      branchId,
    );

    if (!shift) {
      throw new AppError('No assigned shift found for this staff member', 400);
    }

    const metrics = calculateAttendanceMetrics({
      checkIn: attendance.checkIn,
      checkOut: checkOutDate,
      shift,
    });

    const updated = await attendanceRepository.update(
      attendanceId,
      restaurantId,
      branchId,
      {
        checkOut: checkOutDate,
        shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
        shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
        scheduledStart: metrics.scheduledStart || attendance.scheduledStart,
        scheduledEnd: metrics.scheduledEnd || attendance.scheduledEnd,
        lateMinutes: metrics.lateMinutes || attendance.lateMinutes,
        overtimeMinutes: metrics.overtimeMinutes,
        grossWorkingMinutes: metrics.grossWorkingMinutes,
        breakMinutesApplied: metrics.breakMinutesApplied,
        netWorkingMinutes: metrics.netWorkingMinutes,
        workingHours: metrics.workingHours,
        status: attendance.lateMinutes > 0 || metrics.lateMinutes > 0 ? 'late' : 'present',
      },
    );

    if (!updated) {
      throw new AppError('Failed to mark check-out', 500);
    }

    return updated;
  }

  async updateAttendance(
    attendanceId: string | Types.ObjectId,
    updateData: Partial<IAttendance>,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAttendance> {
    const existing = await attendanceRepository.findByIdInBranch(
      attendanceId,
      restaurantId,
      branchId,
    );

    if (!existing) {
      throw new AppError('Attendance record not found', 404);
    }

    const nextCheckIn = updateData.checkIn ? new Date(updateData.checkIn) : existing.checkIn;
    const nextCheckOut = updateData.checkOut ? new Date(updateData.checkOut) : existing.checkOut;

    const shift = await this.resolveShiftContextForAttendance(
      existing as AttendanceWithShift,
      restaurantId,
      branchId,
    );

    const metrics = calculateAttendanceMetrics({
      checkIn: nextCheckIn || undefined,
      checkOut: nextCheckOut || undefined,
      shift: shift || (existing.shiftSnapshot as any),
    });

    const finalUpdate: Partial<IAttendance> = {
      ...updateData,
      checkIn: nextCheckIn,
      checkOut: nextCheckOut,
      shiftId:
        updateData.shiftId ||
        existing.shiftId ||
        (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
      shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
      scheduledStart: metrics.scheduledStart || existing.scheduledStart,
      scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
      lateMinutes: metrics.lateMinutes,
      overtimeMinutes: metrics.overtimeMinutes,
      grossWorkingMinutes: metrics.grossWorkingMinutes,
      breakMinutesApplied: metrics.breakMinutesApplied,
      netWorkingMinutes: metrics.netWorkingMinutes,
      workingHours: metrics.workingHours,
      status:
        updateData.status ||
        (nextCheckIn
          ? metrics.lateMinutes > 0
            ? 'late'
            : 'present'
          : existing.status),
    };

    const updated = await attendanceRepository.update(
      attendanceId,
      restaurantId,
      branchId,
      finalUpdate,
    );

    if (!updated) {
      throw new AppError('Failed to update attendance', 500);
    }

    return updated;
  }

  async recordManualAttendance(
    staffProfileId: string | Types.ObjectId,
    userId: string | Types.ObjectId,
    date: Date,
    status: AttendanceStatus,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    recordedBy: string | Types.ObjectId,
    notes?: string,
    checkIn?: Date,
    checkOut?: Date,
    shiftId?: string | Types.ObjectId,
  ): Promise<IAttendance> {
    const existing = await attendanceRepository.findByStaffAndDate(
      staffProfileId,
      date,
      restaurantId,
      branchId,
    );

    const shift =
      checkIn || checkOut || !isFinalStatus(status) || shiftId
        ? await this.resolveShiftContextForAttendance(
            { staffProfileId, shiftId },
            restaurantId,
            branchId,
          )
        : await this.resolveShiftContextForAttendance(
            { staffProfileId, shiftId },
            restaurantId,
            branchId,
          ).catch(() => null);

    const metrics = calculateAttendanceMetrics({
      checkIn,
      checkOut,
      shift,
    });

    const finalStatus =
      checkIn && !['absent', 'on_leave', 'holiday', 'sick'].includes(status)
        ? metrics.lateMinutes > 0
          ? 'late'
          : 'present'
        : status;

    if (existing) {
      const updated = await attendanceRepository.update(
        existing._id,
        restaurantId,
        branchId,
        {
          status: finalStatus,
          checkIn: checkIn || existing.checkIn,
          checkOut: checkOut || existing.checkOut,
          shiftId:
            existing.shiftId ||
            (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
          shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
          scheduledStart: metrics.scheduledStart || existing.scheduledStart,
          scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
          lateMinutes: metrics.lateMinutes,
          overtimeMinutes: metrics.overtimeMinutes,
          grossWorkingMinutes: metrics.grossWorkingMinutes,
          breakMinutesApplied: metrics.breakMinutesApplied,
          netWorkingMinutes: metrics.netWorkingMinutes,
          workingHours: metrics.workingHours,
          isManualEntry: true,
          manualEntryBy: new Types.ObjectId(recordedBy),
          notes,
        },
      );

      if (!updated) {
        throw new AppError('Failed to update manual attendance', 500);
      }

      return updated;
    }

    return attendanceRepository.create({
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: new Types.ObjectId(userId),
      date,
      status: finalStatus,
      shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : shiftId ? new Types.ObjectId(String(shiftId)) : undefined,
      shiftSnapshot: buildShiftSnapshot(shift) as any,
      checkIn,
      checkOut,
      scheduledStart: metrics.scheduledStart,
      scheduledEnd: metrics.scheduledEnd,
      lateMinutes: metrics.lateMinutes,
      overtimeMinutes: metrics.overtimeMinutes,
      grossWorkingMinutes: metrics.grossWorkingMinutes,
      breakMinutesApplied: metrics.breakMinutesApplied,
      netWorkingMinutes: metrics.netWorkingMinutes,
      workingHours: metrics.workingHours,
      isManualEntry: true,
      manualEntryBy: new Types.ObjectId(recordedBy),
      notes,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
    });
  }

  async deleteAttendance(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const exists = await attendanceRepository.exists(attendanceId, restaurantId, branchId);

    if (!exists) {
      throw new AppError('Attendance record not found', 404);
    }

    return attendanceRepository.delete(attendanceId, restaurantId, branchId);
  }

  async getAttendanceStats(
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    return attendanceRepository.getStatsByStatus(restaurantId, branchId, date);
  }

  async getMonthlyReport(
    staffProfileId: string | Types.ObjectId,
    year: number,
    month: number,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const result = await attendanceRepository.findByStaffAndDateRange(
      staffProfileId,
      startDate,
      endDate,
      restaurantId,
      branchId,
      { page: 1, limit: 100 },
    );

    const totalLateMinutes = result.data.reduce((sum, a) => sum + (a.lateMinutes || 0), 0);
    const totalOvertimeMinutes = result.data.reduce((sum, a) => sum + (a.overtimeMinutes || 0), 0);
    const totalGrossWorkingHours = result.data.reduce(
      (sum, a) => sum + ((a.grossWorkingMinutes || 0) / 60),
      0,
    );
    const totalNetWorkingHours = result.data.reduce((sum, a) => sum + (a.workingHours || 0), 0);

    const stats = {
      totalDays: result.data.length,
      presentDays: result.data.filter((a) => a.status === 'present').length,
      absentDays: result.data.filter((a) => a.status === 'absent').length,
      lateDays: result.data.filter((a) => a.status === 'late').length,
      sickDays: result.data.filter((a) => a.status === 'sick').length,
      onLeaveDays: result.data.filter((a) => a.status === 'on_leave').length,
      halfDays: result.data.filter((a) => a.status === 'half_day').length,
      totalLateMinutes,
      totalOvertimeMinutes,
      totalGrossWorkingHours,
      totalNetWorkingHours,
      averageWorkingHours: result.data.length > 0 ? totalNetWorkingHours / result.data.length : 0,
    };

    return {
      records: result.data,
      summary: stats,
      month,
      year,
    };
  }

  getUiState(
    attendance?: Pick<IAttendance, 'checkIn' | 'checkOut' | 'shiftId' | 'shiftSnapshot'> | null,
  ): AttendanceUiState {
    if (!attendance?.shiftId && !attendance?.shiftSnapshot) return 'NO_SHIFT';
    if (attendance?.checkIn && attendance?.checkOut) return 'COMPLETED';
    if (attendance?.checkIn && !attendance?.checkOut) return 'CAN_CHECK_OUT';
    return 'CAN_CHECK_IN';
  }
}

export const attendanceService = new AttendanceService();