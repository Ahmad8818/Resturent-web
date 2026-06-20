// import { Types, FilterQuery } from 'mongoose';
// import AttendanceModel, { IAttendance, AttendanceStatus } from './attendance.model';
// import AppError from '../../utils/AppError';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * ATTENDANCE REPOSITORY - Data Access Layer
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Manages all attendance data access with built-in branch safety.
//  * 
//  * SECURITY:
//  * - ALL queries include restaurantId + branchId filters
//  * - Cannot access attendance from other branches
//  * - Cannot be bypassed by passing custom IDs
//  */

// export interface PaginationOptions {
//     page?: number;
//     limit?: number;
//     sortBy?: string;
//     sortOrder?: 'asc' | 'desc';
// }

// export interface PaginatedResult<T> {
//     data: T[];
//     pagination: {
//         total: number;
//         page: number;
//         limit: number;
//         pages: number;
//     };
// }

// export class AttendanceRepository {
//     private buildBaseFilter(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         additionalFilters?: Record<string, any>
//     ): FilterQuery<IAttendance> {
//         return {
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             ...additionalFilters,
//         };
//     }

//     // private getPopulateStrategy() {
//     //     return [
//     //         {
//     //             path: 'staffProfileId',
//     //             select: 'name employeeCode staffType',
//     //         },
//     //         {
//     //             path: 'userId',
//     //             select: 'name email',
//     //         },
//     //         {
//     //             path: 'shiftId',
//     //             select: 'name startTime endTime',
//     //         },
//     //         {
//     //             path: 'manualEntryBy',
//     //             select: 'name email',
//     //         },
//     //     ];
//     // }
// private getPopulateStrategy() {
//   return [
//     {
//       path: 'staffProfileId',
//       select: 'name employeeCode userId branchId',
//       populate: {
//         path: 'userId',
//         select: 'name email role phone avatar status',
//       },
//     },
//     {
//       path: 'userId',
//       select: 'name email role',
//     },
//     {
//       path: 'shiftId',
//       select: 'name startTime endTime workingDays shiftType isActive',
//     },
//     {
//       path: 'manualEntryBy',
//       select: 'name email',
//     },
//   ];
// }
//     /**
//      * Create attendance record
//      */
//     async create(
//         data: Partial<IAttendance> & {
//             restaurantId: string | Types.ObjectId;
//             branchId: string | Types.ObjectId;
//         }
//     ): Promise<IAttendance> {
//         const attendanceData = {
//             ...data,
//             restaurantId: new Types.ObjectId(data.restaurantId),
//             branchId: new Types.ObjectId(data.branchId),
//         };

//         const attendance = await AttendanceModel.create(attendanceData);
//         return this.findByIdInBranch(
//             attendance._id.toString(),
//             data.restaurantId.toString(),
//             data.branchId.toString()
//         ) as Promise<IAttendance>;
//     }

//     /**
//      * Find attendance by ID with branch isolation
//      */
//     async findByIdInBranch(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IAttendance | null> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(attendanceId),
//         });

//         return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy());
//     }

//     /**
//      * Find attendance for specific staff on specific date
//      */
//     async findByStaffAndDate(
//         staffProfileId: string | Types.ObjectId,
//         date: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IAttendance | null> {
//         const dateStart = new Date(date);
//         dateStart.setHours(0, 0, 0, 0);
//         const dateEnd = new Date(date);
//         dateEnd.setHours(23, 59, 59, 999);

//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             date: { $gte: dateStart, $lte: dateEnd },
//         });

//         return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy());
//     }

//     /**
//      * Get staff attendance for a date range
//      */
//     async findByStaffAndDateRange(
//         staffProfileId: string | Types.ObjectId,
//         startDate: Date,
//         endDate: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options?: PaginationOptions
//     ): Promise<PaginatedResult<IAttendance>> {
//         const page = options?.page || 1;
//         const limit = options?.limit || 30;
//         const sortBy = options?.sortBy || 'date';
//         const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             date: { $gte: startDate, $lte: endDate },
//         });

//         const [data, total] = await Promise.all([
//             AttendanceModel.find(filter)
//                 .populate(this.getPopulateStrategy())
//                 .sort({ [sortBy]: sortOrder })
//                 .skip((page - 1) * limit)
//                 .limit(limit),
//             AttendanceModel.countDocuments(filter),
//         ]);

//         return {
//             data,
//             pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//         };
//     }

//     /**
//      * Get all attendance in branch for a date
//      */
//     async findByDateInBranch(
//         date: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options?: PaginationOptions
//     ): Promise<PaginatedResult<IAttendance>> {
//         const page = options?.page || 1;
//         const limit = options?.limit || 50;

//         const dateStart = new Date(date);
//         dateStart.setHours(0, 0, 0, 0);
//         const dateEnd = new Date(date);
//         dateEnd.setHours(23, 59, 59, 999);

//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             date: { $gte: dateStart, $lte: dateEnd },
//         });

//         const [data, total] = await Promise.all([
//             AttendanceModel.find(filter)
//                 .populate(this.getPopulateStrategy())
//                 .skip((page - 1) * limit)
//                 .limit(limit),
//             AttendanceModel.countDocuments(filter),
//         ]);

//         return {
//             data,
//             pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//         };
//     }

//     /**
//      * Update attendance record
//      */
//     async update(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         updateData: Partial<IAttendance>
//     ): Promise<IAttendance | null> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(attendanceId),
//         });

//         return AttendanceModel.findOneAndUpdate(filter, updateData, {
//             new: true,
//             runValidators: true,
//         }).populate(this.getPopulateStrategy());
//     }

//     /**
//      * Mark check-in
//      */
//     async markCheckIn(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         checkInTime: Date
//     ): Promise<IAttendance | null> {
//         return this.update(
//             attendanceId,
//             restaurantId,
//             branchId,
//             {
//                 checkIn: checkInTime,
//                 status: 'present',
//             }
//         );
//     }

//     /**
//      * Mark check-out and calculate working hours
//      */
//     async markCheckOut(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         checkOutTime: Date
//     ): Promise<IAttendance | null> {
//         const attendance = await this.findByIdInBranch(
//             attendanceId,
//             restaurantId,
//             branchId
//         );

//         if (!attendance) {
//             throw new AppError('Attendance record not found', 404);
//         }

//         // Calculate working hours
//         let workingHours = 0;
//         if (attendance.checkIn) {
//             const diffMs = checkOutTime.getTime() - attendance.checkIn.getTime();
//             workingHours = diffMs / (1000 * 60 * 60);
//         }

//         return this.update(
//             attendanceId,
//             restaurantId,
//             branchId,
//             {
//                 checkOut: checkOutTime,
//                 workingHours,
//                 status: 'present',
//             }
//         );
//     }

//     /**
//      * Get attendance statistics for branch
//      */
//     async getStatsByStatus(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         date: Date
//     ): Promise<Record<AttendanceStatus, number>> {
//         const dateStart = new Date(date);
//         dateStart.setHours(0, 0, 0, 0);
//         const dateEnd = new Date(date);
//         dateEnd.setHours(23, 59, 59, 999);

//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             date: { $gte: dateStart, $lte: dateEnd },
//         });

//         const stats = await AttendanceModel.aggregate([
//             { $match: filter },
//             {
//                 $group: {
//                     _id: '$status',
//                     count: { $sum: 1 },
//                 },
//             },
//         ]);

//         const result: Record<AttendanceStatus, number> = {
//             present: 0,
//             absent: 0,
//             late: 0,
//             half_day: 0,
//             on_leave: 0,
//             holiday: 0,
//             sick: 0,
//         };

//         stats.forEach((item) => {
//             result[item._id as AttendanceStatus] = item.count;
//         });

//         return result;
//     }

//     /**
//      * Delete attendance record (soft or hard delete)
//      */
//     async delete(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<boolean> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(attendanceId),
//         });

//         const result = await AttendanceModel.deleteOne(filter);
//         return result.deletedCount > 0;
//     }

//     /**
//      * Check if attendance exists
//      */
//     async exists(
//         attendanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<boolean> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(attendanceId),
//         });

//         return (await AttendanceModel.countDocuments(filter)) > 0;
//     }

//     async findCurrentStaffShift(
//   staffProfileId: string | Types.ObjectId,
//   restaurantId: string | Types.ObjectId,
//   branchId: string | Types.ObjectId,
// ) {
//   return AttendanceModel.findOne({
//     staffProfileId: new Types.ObjectId(staffProfileId),
//     restaurantId: new Types.ObjectId(restaurantId),
//     branchId: new Types.ObjectId(branchId),
//   })
//     .sort({ date: -1 })
//     .populate(this.getPopulateStrategy());
// }
// }

// export default new AttendanceRepository();



// import { Types, FilterQuery } from 'mongoose';
// import AttendanceModel, { IAttendance, AttendanceStatus } from './attendance.model';
// import AppError from '../../utils/AppError';

// export interface PaginationOptions {
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
// }

// export interface PaginatedResult<T> {
//   data: T[];
//   pagination: {
//     total: number;
//     page: number;
//     limit: number;
//     pages: number;
//   };
// }

// function toUtcDayRange(date: Date) {
//   const start = new Date(date);
//   start.setUTCHours(0, 0, 0, 0);

//   const end = new Date(date);
//   end.setUTCHours(23, 59, 59, 999);

//   return { start, end };
// }

// export class AttendanceRepository {
//   private buildBaseFilter(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     additionalFilters?: Record<string, any>,
//   ): FilterQuery<IAttendance> {
//     return {
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       ...additionalFilters,
//     };
//   }

//   private getPopulateStrategy() {
//     return [
//       {
//         path: 'staffProfileId',
//         select: 'name employeeCode userId branchId',
//         populate: {
//           path: 'userId',
//           select: 'name email role phone avatar status',
//         },
//       },
//       {
//         path: 'userId',
//         select: 'name email role',
//       },
//       {
//         path: 'shiftId',
//         select: 'name startTime endTime workingDays shiftType isActive',
//       },
//       {
//         path: 'manualEntryBy',
//         select: 'name email',
//       },
//     ];
//   }

// async create(
//   data: Partial<IAttendance> & {
//     restaurantId: string | Types.ObjectId;
//     branchId: string | Types.ObjectId;
//   },
// ): Promise<IAttendance> {

//   const attendanceData = {
//     ...data,
//     restaurantId: new Types.ObjectId(data.restaurantId),
//     branchId: new Types.ObjectId(data.branchId),
//   };

//   const attendance = await AttendanceModel.create(attendanceData);


//   const populatedAttendance = await this.findByIdInBranch(
//     attendance._id.toString(),
//     data.restaurantId.toString(),
//     data.branchId.toString(),
//   );


//   if (!populatedAttendance) {
//     throw new AppError(
//       'Attendance created but failed to fetch record',
//       500
//     );
//   }


//   return populatedAttendance;
// }

//   async findByIdInBranch(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(attendanceId),
//     });

//     return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy());
//   }

//   async findByStaffAndDate(
//     staffProfileId: string | Types.ObjectId,
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance | null> {
//     const { start, end } = toUtcDayRange(date);

//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       date: { $gte: start, $lte: end },
//     });

//     return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy());
//   }

//   async findByStaffAndDateRange(
//     staffProfileId: string | Types.ObjectId,
//     startDate: Date,
//     endDate: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IAttendance>> {
//     const page = options?.page || 1;
//     const limit = options?.limit || 30;
//     const sortBy = options?.sortBy || 'date';
//     const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

//     const start = new Date(startDate);
//     start.setUTCHours(0, 0, 0, 0);

//     const end = new Date(endDate);
//     end.setUTCHours(23, 59, 59, 999);

//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       date: { $gte: start, $lte: end },
//     });

//     const [data, total] = await Promise.all([
//       AttendanceModel.find(filter)
//         .populate(this.getPopulateStrategy())
//         .sort({ [sortBy]: sortOrder })
//         .skip((page - 1) * limit)
//         .limit(limit),
//       AttendanceModel.countDocuments(filter),
//     ]);

//     return {
//       data,
//       pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//     };
//   }

//   async findByDateInBranch(
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IAttendance>> {
//     const page = options?.page || 1;
//     const limit = options?.limit || 50;

//     const { start, end } = toUtcDayRange(date);

//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       date: { $gte: start, $lte: end },
//     });

//     const [data, total] = await Promise.all([
//       AttendanceModel.find(filter)
//         .populate(this.getPopulateStrategy())
//         .skip((page - 1) * limit)
//         .limit(limit),
//       AttendanceModel.countDocuments(filter),
//     ]);

//     return {
//       data,
//       pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//     };
//   }

//   async update(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<IAttendance>,
//   ): Promise<IAttendance | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(attendanceId),
//     });

//     return AttendanceModel.findOneAndUpdate(
//       filter,
//       updateData,
//       { new: true, runValidators: true },
//     ).populate(this.getPopulateStrategy());
//   }

//   async markCheckIn(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     checkInTime: Date,
//   ): Promise<IAttendance | null> {
//     return this.update(attendanceId, restaurantId, branchId, {
//       checkIn: checkInTime,
//       status: 'present',
//     });
//   }

//   async markCheckOut(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     checkOutTime: Date,
//   ): Promise<IAttendance | null> {
//     const attendance = await this.findByIdInBranch(attendanceId, restaurantId, branchId);

//     if (!attendance) {
//       throw new AppError('Attendance record not found', 404);
//     }

//     let workingHours = 0;
//     if (attendance.checkIn) {
//       const diffMs = checkOutTime.getTime() - attendance.checkIn.getTime();
//       workingHours = diffMs / (1000 * 60 * 60);
//     }

//     return this.update(attendanceId, restaurantId, branchId, {
//       checkOut: checkOutTime,
//       workingHours,
//       status: 'present',
//     });
//   }

//   async getStatsByStatus(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     date: Date,
//   ): Promise<Record<AttendanceStatus, number>> {
//     const { start, end } = toUtcDayRange(date);

//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       date: { $gte: start, $lte: end },
//     });

//     const stats = await AttendanceModel.aggregate([
//       { $match: filter },
//       {
//         $group: {
//           _id: '$status',
//           count: { $sum: 1 },
//         },
//       },
//     ]);

//     const result: Record<AttendanceStatus, number> = {
//       present: 0,
//       absent: 0,
//       late: 0,
//       half_day: 0,
//       on_leave: 0,
//       holiday: 0,
//       sick: 0,
//     };

//     stats.forEach((item) => {
//       result[item._id as AttendanceStatus] = item.count;
//     });

//     return result;
//   }

//   async delete(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(attendanceId),
//     });

//     const result = await AttendanceModel.deleteOne(filter);
//     return result.deletedCount > 0;
//   }

//   async exists(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(attendanceId),
//     });

//     return (await AttendanceModel.countDocuments(filter)) > 0;
//   }
// }

// export default new AttendanceRepository();



// import { Types, FilterQuery } from 'mongoose';
// import AttendanceModel, { IAttendance, AttendanceStatus } from './attendance.model';
// import AppError from '../../utils/AppError';

// export interface PaginationOptions {
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
// }

// export interface PaginatedResult<T> {
//   data: T[];
//   pagination: {
//     total: number;
//     page: number;
//     limit: number;
//     pages: number;
//   };
// }

// function toUtcDayRange(date: Date) {
//   const start = new Date(date);
//   start.setUTCHours(0, 0, 0, 0);

//   const end = new Date(date);
//   end.setUTCHours(23, 59, 59, 999);

//   return { start, end };
// }

// export class AttendanceRepository {
//   private buildBaseFilter(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     additionalFilters?: Record<string, any>,
//   ): FilterQuery<IAttendance> {
//     return {
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       ...additionalFilters,
//     };
//   }

//   private getPopulateStrategy() {
//     return [
//       {
//         path: 'staffProfileId',
//         select: 'name employeeCode userId branchId status',
//         populate: {
//           path: 'userId',
//           select: 'name email role phone avatar status',
//         },
//       },
//       {
//         path: 'userId',
//         select: 'name email role',
//       },
//       {
//         path: 'shiftId',
//         select:
//           'name startTime endTime workingDays shiftType isActive breakMinutes lateGraceMinutes overtimeAllowedAfterMinutes',
//       },
//       {
//         path: 'manualEntryBy',
//         select: 'name email',
//       },
//     ];
//   }

//   async create(
//     data: Partial<IAttendance> & {
//       restaurantId: string | Types.ObjectId;
//       branchId: string | Types.ObjectId;
//     },
//   ): Promise<IAttendance> {
//     const attendanceData = {
//       ...data,
//       restaurantId: new Types.ObjectId(data.restaurantId),
//       branchId: new Types.ObjectId(data.branchId),
//     };

//     const attendance = await AttendanceModel.create(attendanceData);

//     const populatedAttendance = await this.findByIdInBranch(
//       attendance._id.toString(),
//       data.restaurantId.toString(),
//       data.branchId.toString(),
//     );

//     if (!populatedAttendance) {
//       throw new AppError('Attendance created but failed to fetch record', 500);
//     }

//     return populatedAttendance;
//   }

//   async findByIdInBranch(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(attendanceId),
//     });

//     return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy());
//   }

//   async findByStaffAndDate(
//     staffProfileId: string | Types.ObjectId,
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<IAttendance | null> {
//     const { start, end } = toUtcDayRange(date);

//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       date: { $gte: start, $lte: end },
//     });

//     return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy());
//   }

//   async findByStaffAndDateRange(
//     staffProfileId: string | Types.ObjectId,
//     startDate: Date,
//     endDate: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IAttendance>> {
//     const page = options?.page || 1;
//     const limit = options?.limit || 30;
//     const sortBy = options?.sortBy || 'date';
//     const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

//     const start = new Date(startDate);
//     start.setUTCHours(0, 0, 0, 0);

//     const end = new Date(endDate);
//     end.setUTCHours(23, 59, 59, 999);

//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       date: { $gte: start, $lte: end },
//     });

//     const [data, total] = await Promise.all([
//       AttendanceModel.find(filter)
//         .populate(this.getPopulateStrategy())
//         .sort({ [sortBy]: sortOrder })
//         .skip((page - 1) * limit)
//         .limit(limit),
//       AttendanceModel.countDocuments(filter),
//     ]);

//     return {
//       data,
//       pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//     };
//   }

//   async findByDateInBranch(
//     date: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IAttendance>> {
//     const page = options?.page || 1;
//     const limit = options?.limit || 50;

//     const { start, end } = toUtcDayRange(date);

//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       date: { $gte: start, $lte: end },
//     });

//     const [data, total] = await Promise.all([
//       AttendanceModel.find(filter)
//         .populate(this.getPopulateStrategy())
//         .skip((page - 1) * limit)
//         .limit(limit),
//       AttendanceModel.countDocuments(filter),
//     ]);

//     return {
//       data,
//       pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//     };
//   }

//   async update(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<IAttendance>,
//   ): Promise<IAttendance | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(attendanceId),
//     });

//     return AttendanceModel.findOneAndUpdate(filter, updateData, {
//       new: true,
//       runValidators: true,
//     }).populate(this.getPopulateStrategy());
//   }

//   async getStatsByStatus(
//  restaurantId:string|Types.ObjectId,
//  branchId:string|Types.ObjectId,
//  date:Date
// ){

// const {start,end}=toUtcDayRange(date);


// return AttendanceModel.aggregate([

// {
// $match:{
//  restaurantId:new Types.ObjectId(restaurantId),
//  branchId:new Types.ObjectId(branchId),

//  date:{
//   $gte:start,
//   $lte:end
//  }
// }
// },


// {
// $group:{

// _id:"$status",

// count:{
//  $sum:1
// }

// }

// },


// {
// $project:{

// _id:0,

// status:"$_id",

// count:1

// }

// }

// ]);


// }

//   async delete(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(attendanceId),
//     });

//     const result = await AttendanceModel.deleteOne(filter);
//     return result.deletedCount > 0;
//   }

//   async exists(
//     attendanceId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(attendanceId),
//     });

//     return (await AttendanceModel.countDocuments(filter)) > 0;
//   }
// }

// export default new AttendanceRepository();

import { Types, FilterQuery } from 'mongoose';
import AttendanceModel, { IAttendance } from './attendance.model';
import AppError from '../../utils/AppError';
import { getPkDayRange } from './attendance.utils';

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

const ALLOWED_SORT_FIELDS = new Set([
  'date',
  'createdAt',
  'updatedAt',
  'workingHours',
  'lateMinutes',
  'overtimeMinutes',
  'status',
]);

function sanitizeSortBy(sortBy?: string) {
  if (!sortBy) return 'date';
  return ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'date';
}

export class AttendanceRepository {
  private buildBaseFilter(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    additionalFilters?: Record<string, any>,
  ): FilterQuery<IAttendance> {
    return {
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      ...additionalFilters,
    };
  }

  private getPopulateStrategy() {
    return [
      {
        path: 'staffProfileId',
        select: 'name employeeCode userId branchId status',
        populate: {
          path: 'userId',
          select: 'name email role phone avatar status',
        },
      },
      {
        path: 'userId',
        select: 'name email role',
      },
      {
        path: 'shiftId',
        select:
          'name startTime endTime workingDays shiftType isActive breakMinutes lateGraceMinutes overtimeAllowedAfterMinutes',
      },
      {
        path: 'manualEntryBy',
        select: 'name email',
      },
    ];
  }

  async create(
    data: Partial<IAttendance> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
  ): Promise<IAttendance> {
    const attendanceData = {
      ...data,
      restaurantId: new Types.ObjectId(data.restaurantId),
      branchId: new Types.ObjectId(data.branchId),
    };

    const attendance = await AttendanceModel.create(attendanceData);

    const populatedAttendance = await this.findByIdInBranch(
      attendance._id.toString(),
      data.restaurantId.toString(),
      data.branchId.toString(),
    );

    if (!populatedAttendance) {
      throw new AppError('Attendance created but failed to fetch record', 500);
    }

    return populatedAttendance;
  }

  async findByIdInBranch(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAttendance | null> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(attendanceId),
    });

    return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy());
  }

  async findByStaffAndDate(
    staffProfileId: string | Types.ObjectId,
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAttendance | null> {
    const { start, end } = getPkDayRange(date);

    const filter = this.buildBaseFilter(restaurantId, branchId, {
      staffProfileId: new Types.ObjectId(staffProfileId),
      date: { $gte: start, $lte: end },
    });

    return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy());
  }

  async findByStaffAndDateRange(
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IAttendance>> {
    const page = options?.page || 1;
    const limit = options?.limit || 30;
    const sortBy = sanitizeSortBy(options?.sortBy);
    const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

    const start = getPkDayRange(startDate).start;
    const end = getPkDayRange(endDate).end;

    const filter = this.buildBaseFilter(restaurantId, branchId, {
      staffProfileId: new Types.ObjectId(staffProfileId),
      date: { $gte: start, $lte: end },
    });

    const [data, total] = await Promise.all([
      AttendanceModel.find(filter)
        .populate(this.getPopulateStrategy())
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit),
      AttendanceModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async findByDateInBranch(
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IAttendance>> {
    const page = options?.page || 1;
    const limit = options?.limit || 50;
    const { start, end } = getPkDayRange(date);

    const filter = this.buildBaseFilter(restaurantId, branchId, {
      date: { $gte: start, $lte: end },
    });

    const [data, total] = await Promise.all([
      AttendanceModel.find(filter)
        .populate(this.getPopulateStrategy())
        .skip((page - 1) * limit)
        .limit(limit),
      AttendanceModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async update(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IAttendance>,
  ): Promise<IAttendance | null> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(attendanceId),
    });

    return AttendanceModel.findOneAndUpdate(filter, updateData, {
      new: true,
      runValidators: true,
    }).populate(this.getPopulateStrategy());
  }

  async getStatsByStatus(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId, date: Date) {
    const { start, end } = getPkDayRange(date);

    return AttendanceModel.aggregate([
      {
        $match: {
          restaurantId: new Types.ObjectId(restaurantId),
          branchId: new Types.ObjectId(branchId),
          date: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
        },
      },
    ]);
  }

  async delete(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(attendanceId),
    });

    const result = await AttendanceModel.deleteOne(filter);
    return result.deletedCount > 0;
  }

  async exists(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(attendanceId),
    });

    return (await AttendanceModel.countDocuments(filter)) > 0;
  }
}

export default new AttendanceRepository();