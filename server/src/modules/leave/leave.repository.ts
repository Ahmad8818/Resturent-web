// import { Types, FilterQuery } from 'mongoose';
// import LeaveRequestModel, { ILeaveRequest, LeaveStatus } from './leave.model';
// import AppError from '../../utils/AppError';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * LEAVE REPOSITORY - Data Access Layer
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Manages all leave request data access with built-in branch safety.
//  * 
//  * SECURITY:
//  * - ALL queries include restaurantId + branchId filters
//  * - Cannot access leave requests from other branches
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

// export class LeaveRepository {
//     private buildBaseFilter(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         additionalFilters?: Record<string, any>
//     ): FilterQuery<ILeaveRequest> {
//         return {
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             ...additionalFilters,
//         };
//     }

//     private getPopulateStrategy() {
//         return [
//             {
//                 path: 'staffProfileId',
//                 select: 'name employeeCode staffType',
//             },
//             {
//                 path: 'userId',
//                 select: 'name email',
//             },
//             {
//                 path: 'reviewedBy',
//                 select: 'name email',
//             },
//         ];
//     }

//     /**
//      * Create leave request
//      */
//     async create(
//         data: Partial<ILeaveRequest> & {
//             restaurantId: string | Types.ObjectId;
//             branchId: string | Types.ObjectId;
//         }
//     ): Promise<ILeaveRequest> {
//         const leaveData = {
//             ...data,
//             restaurantId: new Types.ObjectId(data.restaurantId),
//             branchId: new Types.ObjectId(data.branchId),
//         };

//         const leave = await LeaveRequestModel.create(leaveData);
//         return this.findByIdInBranch(
//             leave._id.toString(),
//             data.restaurantId.toString(),
//             data.branchId.toString()
//         ) as Promise<ILeaveRequest>;
//     }

//     /**
//      * Find leave by ID with branch isolation
//      */
//     async findByIdInBranch(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<ILeaveRequest | null> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(leaveId),
//         });

//         return LeaveRequestModel.findOne(filter).populate(this.getPopulateStrategy());
//     }

//     /**
//      * Get all leave requests for staff in date range
//      */
//     async findByStaffAndDateRange(
//         staffProfileId: string | Types.ObjectId,
//         startDate: Date,
//         endDate: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options?: PaginationOptions
//     ): Promise<PaginatedResult<ILeaveRequest>> {
//         const page = options?.page || 1;
//         const limit = options?.limit || 30;
//         const sortBy = options?.sortBy || 'dateFrom';
//         const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             dateFrom: { $gte: startDate },
//             dateTo: { $lte: endDate },
//         });

//         const [data, total] = await Promise.all([
//             LeaveRequestModel.find(filter)
//                 .populate(this.getPopulateStrategy())
//                 .sort({ [sortBy]: sortOrder })
//                 .skip((page - 1) * limit)
//                 .limit(limit),
//             LeaveRequestModel.countDocuments(filter),
//         ]);

//         return {
//             data,
//             pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//         };
//     }

//     /**
//      * Get all leave requests by status in branch
//      */
//     async findByStatus(
//         status: LeaveStatus,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options?: PaginationOptions
//     ): Promise<PaginatedResult<ILeaveRequest>> {
//         const page = options?.page || 1;
//         const limit = options?.limit || 50;

//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             status,
//         });

//         const [data, total] = await Promise.all([
//             LeaveRequestModel.find(filter)
//                 .populate(this.getPopulateStrategy())
//                 .sort({ createdAt: -1 })
//                 .skip((page - 1) * limit)
//                 .limit(limit),
//             LeaveRequestModel.countDocuments(filter),
//         ]);

//         return {
//             data,
//             pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//         };
//     }

//     /**
//      * Check for overlapping leave requests
//      */
//     async checkOverlap(
//         staffProfileId: string | Types.ObjectId,
//         dateFrom: Date,
//         dateTo: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         excludeLeaveId?: string | Types.ObjectId
//     ): Promise<ILeaveRequest | null> {
//         const filter: any = {
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             status: { $in: ['pending', 'approved'] },
//             $or: [
//                 { dateFrom: { $lte: dateTo }, dateTo: { $gte: dateFrom } },
//             ],
//         };

//         if (excludeLeaveId) {
//             filter._id = { $ne: new Types.ObjectId(excludeLeaveId) };
//         }

//         return LeaveRequestModel.findOne(filter);
//     }

//     /**
//      * Update leave request
//      */
//     async update(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         updateData: Partial<ILeaveRequest>
//     ): Promise<ILeaveRequest | null> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(leaveId),
//         });

//         return LeaveRequestModel.findOneAndUpdate(filter, updateData, {
//             new: true,
//             runValidators: true,
//         }).populate(this.getPopulateStrategy());
//     }

//     /**
//      * Review leave (approve/reject)
//      */
//     async review(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         status: LeaveStatus,
//         reviewedBy: string | Types.ObjectId,
//         rejectionReason?: string
//     ): Promise<ILeaveRequest | null> {
//         const updateData: any = {
//             status,
//             reviewedBy: new Types.ObjectId(reviewedBy),
//             reviewedAt: new Date(),
//         };

//         if (rejectionReason) {
//             updateData.rejectionReason = rejectionReason;
//         }

//         return this.update(leaveId, restaurantId, branchId, updateData);
//     }

//     /**
//      * Get leave statistics by type
//      */
//     async getStatsByType(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<Record<string, number>> {
//         const filter = this.buildBaseFilter(restaurantId, branchId);

//         const stats = await LeaveRequestModel.aggregate([
//             { $match: filter },
//             {
//                 $group: {
//                     _id: '$leaveType',
//                     count: { $sum: 1 },
//                 },
//             },
//         ]);

//         const result: Record<string, number> = {
//             annual: 0,
//             sick: 0,
//             casual: 0,
//             unpaid: 0,
//             emergency: 0,
//             maternity: 0,
//             paternity: 0,
//         };

//         stats.forEach((item) => {
//             if (item._id in result) {
//                 result[item._id] = item.count;
//             }
//         });

//         return result;
//     }

//     /**
//      * Delete leave request
//      */
//     async delete(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<boolean> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(leaveId),
//         });

//         const result = await LeaveRequestModel.deleteOne(filter);
//         return result.deletedCount > 0;
//     }

//     /**
//      * Check if leave exists
//      */
//     async exists(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<boolean> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(leaveId),
//         });

//         return (await LeaveRequestModel.countDocuments(filter)) > 0;
//     }

//     /**
//      * Calculate total approved leave days for staff in period
//      */
//     async getTotalLeaveDays(
//         staffProfileId: string | Types.ObjectId,
//         startDate: Date,
//         endDate: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         leaveType?: string
//     ): Promise<number> {
//         const filter: any = {
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             status: 'approved',
//             dateFrom: { $gte: startDate },
//             dateTo: { $lte: endDate },
//         };

//         if (leaveType) {
//             filter.leaveType = leaveType;
//         }

//         const result = await LeaveRequestModel.aggregate([
//             { $match: filter },
//             {
//                 $group: {
//                     _id: null,
//                     totalDays: { $sum: '$totalDays' },
//                 },
//             },
//         ]);

//         return result.length > 0 ? result[0].totalDays : 0;
//     }
// }

// export default new LeaveRepository();

// import { Types, FilterQuery } from 'mongoose';
// import LeaveRequestModel, { ILeaveRequest, LeaveStatus } from './leave.model';

// // export interface PaginationOptions {
// //   page?: number;
// //   limit?: number;
// //   sortBy?: string;
// //   sortOrder?: 'asc' | 'desc';
// // }

// export interface PaginationOptions {
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
//   status?: 'pending' | 'approved' | 'rejected' | 'cancelled';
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

// export class LeaveRepository {
//   private buildBaseFilter(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     additionalFilters?: Record<string, any>,
//   ): FilterQuery<ILeaveRequest> {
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
//         path: 'reviewedBy',
//         select: 'name email role',
//       },
//     ];
//   }

//   async create(
//     data: Partial<ILeaveRequest> & {
//       restaurantId: string | Types.ObjectId;
//       branchId: string | Types.ObjectId;
//     },
//   ): Promise<ILeaveRequest> {
//     const leaveData = {
//       ...data,
//       restaurantId: new Types.ObjectId(data.restaurantId),
//       branchId: new Types.ObjectId(data.branchId),
//     };

//     const leave = await LeaveRequestModel.create(leaveData);

//     const populated = await this.findByIdInBranch(
//       leave._id.toString(),
//       data.restaurantId.toString(),
//       data.branchId.toString(),
//     );

//     if (!populated) {
//       throw new Error('Leave created but failed to populate record');
//     }

//     return populated;
//   }

//   async findByIdInBranch(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<ILeaveRequest | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(leaveId),
//     });

//     return LeaveRequestModel.findOne(filter).populate(this.getPopulateStrategy());
//   }

// //   async findByStaffAndDateRange(
// //     staffProfileId: string | Types.ObjectId,
// //     startDate: Date,
// //     endDate: Date,
// //     restaurantId: string | Types.ObjectId,
// //     branchId: string | Types.ObjectId,
// //     options?: PaginationOptions,
// //   ): Promise<PaginatedResult<ILeaveRequest>> {
// //     const page = options?.page || 1;
// //     const limit = options?.limit || 30;
// //     const sortBy = options?.sortBy || 'dateFrom';
// //     const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

// //     const filter = this.buildBaseFilter(restaurantId, branchId, {
// //       staffProfileId: new Types.ObjectId(staffProfileId),
// //       dateFrom: { $lte: endDate },
// //       dateTo: { $gte: startDate },
// //     });

// //     const [data, total] = await Promise.all([
// //       LeaveRequestModel.find(filter)
// //         .populate(this.getPopulateStrategy())
// //         .sort({ [sortBy]: sortOrder })
// //         .skip((page - 1) * limit)
// //         .limit(limit),
// //       LeaveRequestModel.countDocuments(filter),
// //     ]);

// //     return {
// //       data,
// //       pagination: { total, page, limit, pages: Math.ceil(total / limit) },
// //     };
// //   }

// async findByStaffAndDateRange(
//   staffProfileId: string | Types.ObjectId,
//   startDate: Date,
//   endDate: Date,
//   restaurantId: string | Types.ObjectId,
//   branchId: string | Types.ObjectId,
//   options?: PaginationOptions,
// ): Promise<PaginatedResult<ILeaveRequest>> {


//   const page = options?.page || 1;

//   const limit = options?.limit || 30;

//   const sortBy = options?.sortBy || 'dateFrom';

//   const sortOrder =
//     options?.sortOrder === 'asc'
//       ? 1
//       : -1;



//   const filter:any = this.buildBaseFilter(
//     restaurantId,
//     branchId,
//     {

//       staffProfileId:
//         new Types.ObjectId(staffProfileId),


//       dateFrom:{
//         $lte:endDate
//       },


//       dateTo:{
//         $gte:startDate
//       },

//     }
//   );



//   // IMPORTANT FIX
//   if(options?.status){

//     filter.status = options.status;

//   }





//   const [data,total] =
//   await Promise.all([


//     LeaveRequestModel.find(filter)

//       .populate(
//         this.getPopulateStrategy()
//       )

//       .sort({
//         [sortBy]:sortOrder
//       })

//       .skip(
//         (page - 1) * limit
//       )

//       .limit(limit),




//     LeaveRequestModel.countDocuments(
//       filter
//     )


//   ]);




//   return {

//     data,


//     pagination:{

//       total,

//       page,

//       limit,

//       pages:
//       Math.ceil(
//         total / limit
//       )

//     }

//   };


// }

//   async findByStatus(
//     status: LeaveStatus,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<ILeaveRequest>> {
//     const page = options?.page || 1;
//     const limit = options?.limit || 50;

//     const filter = this.buildBaseFilter(restaurantId, branchId, { status });

//     const [data, total] = await Promise.all([
//       LeaveRequestModel.find(filter)
//         .populate(this.getPopulateStrategy())
//         .sort({ createdAt: -1 })
//         .skip((page - 1) * limit)
//         .limit(limit),
//       LeaveRequestModel.countDocuments(filter),
//     ]);

//     return {
//       data,
//       pagination: { total, page, limit, pages: Math.ceil(total / limit) },
//     };
//   }

//   async checkOverlap(
//     staffProfileId: string | Types.ObjectId,
//     dateFrom: Date,
//     dateTo: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     excludeLeaveId?: string | Types.ObjectId,
//   ): Promise<ILeaveRequest | null> {
//     const filter: any = {
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       status: { $in: ['pending', 'approved'] },
//       dateFrom: { $lte: dateTo },
//       dateTo: { $gte: dateFrom },
//     };

//     if (excludeLeaveId) {
//       filter._id = { $ne: new Types.ObjectId(excludeLeaveId) };
//     }

//     return LeaveRequestModel.findOne(filter);
//   }

//   async update(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<ILeaveRequest>,
//   ): Promise<ILeaveRequest | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(leaveId),
//     });

//     return LeaveRequestModel.findOneAndUpdate(filter, updateData, {
//       new: true,
//       runValidators: true,
//     }).populate(this.getPopulateStrategy());
//   }

//   async review(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     status: LeaveStatus,
//     reviewedBy: string | Types.ObjectId,
//     rejectionReason?: string,
//     isPaid?: boolean,
//   ): Promise<ILeaveRequest | null> {
//     const updateData: any = {
//       status,
//       reviewedBy: new Types.ObjectId(reviewedBy),
//       reviewedAt: new Date(),
//     };

//     if (rejectionReason) updateData.rejectionReason = rejectionReason;
//     if (typeof isPaid === 'boolean') updateData.isPaid = isPaid;

//     return this.update(leaveId, restaurantId, branchId, updateData);
//   }

//   async getStatsByType(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<{
//     byType: Record<string, number>;
//     byPayment: { paid: number; unpaid: number };
//     byStatus: Record<string, number>;
//   }> {
//     const filter = this.buildBaseFilter(restaurantId, branchId);

//     const byTypeAgg = await LeaveRequestModel.aggregate([
//       { $match: filter },
//       { $group: { _id: '$leaveType', count: { $sum: 1 } } },
//     ]);

//     const byStatusAgg = await LeaveRequestModel.aggregate([
//       { $match: filter },
//       { $group: { _id: '$status', count: { $sum: 1 } } },
//     ]);

//     const paymentAgg = await LeaveRequestModel.aggregate([
//       { $match: filter },
//       { $group: { _id: '$isPaid', count: { $sum: 1 } } },
//     ]);

//     const byType: Record<string, number> = {
//       annual: 0,
//       sick: 0,
//       casual: 0,
//       unpaid: 0,
//       emergency: 0,
//       maternity: 0,
//       paternity: 0,
//     };

//     const byStatus: Record<string, number> = {
//       pending: 0,
//       approved: 0,
//       rejected: 0,
//       cancelled: 0,
//     };

//     byTypeAgg.forEach((item) => {
//       if (item._id in byType) byType[item._id] = item.count;
//     });

//     byStatusAgg.forEach((item) => {
//       if (item._id in byStatus) byStatus[item._id] = item.count;
//     });

//     const byPayment = { paid: 0, unpaid: 0 };
//     paymentAgg.forEach((item) => {
//       if (item._id === true) byPayment.paid = item.count;
//       if (item._id === false) byPayment.unpaid = item.count;
//     });

//     return { byType, byPayment, byStatus };
//   }

//   async delete(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(leaveId),
//     });

//     const result = await LeaveRequestModel.deleteOne(filter);
//     return result.deletedCount > 0;
//   }

//   async exists(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(leaveId),
//     });

//     return (await LeaveRequestModel.countDocuments(filter)) > 0;
//   }

//   async getTotalLeaveDays(
//     staffProfileId: string | Types.ObjectId,
//     startDate: Date,
//     endDate: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     leaveType?: string,
//   ): Promise<number> {
//     const filter: any = {
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       status: 'approved',
//       dateFrom: { $lte: endDate },
//       dateTo: { $gte: startDate },
//     };

//     if (leaveType) filter.leaveType = leaveType;

//     const result = await LeaveRequestModel.aggregate([
//       { $match: filter },
//       {
//         $group: {
//           _id: null,
//           totalDays: { $sum: '$totalDays' },
//         },
//       },
//     ]);

//     return result.length > 0 ? result[0].totalDays : 0;
//   }
// }

// export default new LeaveRepository();



// server/src/modules/leave/leave.repository.ts
import { actorReferences, employeeRecordFilter, employeeReferences } from '../staff/workforceOwnership';
import { Types, FilterQuery } from 'mongoose';
import LeaveRequestModel, { ILeaveRequest, LeaveStatus } from './leave.model';

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  status?: LeaveStatus;
  search?: string;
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

export class LeaveRepository {
  private async buildBaseFilter(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId,
    additional: FilterQuery<ILeaveRequest> = {}): Promise<FilterQuery<ILeaveRequest>> {
    return { ...await employeeRecordFilter(restaurantId, branchId, additional.staffProfileId), ...additional };
  }

  private async getPopulateStrategy(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId) {
    return [...employeeReferences(restaurantId, branchId, true), ...await actorReferences(restaurantId, branchId, ['reviewedBy'])];
  }

  async create(
    data: Partial<ILeaveRequest> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
  ): Promise<ILeaveRequest> {
    const leaveData = {
      ...data,
      restaurantId: new Types.ObjectId(data.restaurantId),
      branchId: new Types.ObjectId(data.branchId),
    };

    const leave = await LeaveRequestModel.create(leaveData);

    const populated = await this.findByIdInBranch(
      leave._id.toString(),
      data.restaurantId.toString(),
      data.branchId.toString(),
    );

    if (!populated) {
      throw new Error('Leave created but failed to populate record');
    }

    return populated;
  }

  async findByIdInBranch(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ILeaveRequest | null> {
    const filter = await this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(leaveId),
    });

    return LeaveRequestModel.findOne(filter).populate(await this.getPopulateStrategy(restaurantId, branchId));
  }

  async findByStaffAndDateRange(
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<ILeaveRequest>> {
    const page = options?.page || 1;
    const limit = options?.limit || 30;
    const sortBy = options?.sortBy || 'dateFrom';
    const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

    const filter: any = await this.buildBaseFilter(restaurantId, branchId, {
      staffProfileId: new Types.ObjectId(staffProfileId),
      dateFrom: { $lte: endDate },
      dateTo: { $gte: startDate },
    });

    if (options?.status) {
      filter.status = options.status;
    }

    const [data, total] = await Promise.all([
      LeaveRequestModel.find(filter)
        .populate(await this.getPopulateStrategy(restaurantId, branchId))
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit),
      LeaveRequestModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async findByStatus(
    status: LeaveStatus,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<ILeaveRequest>> {
    return this.findMany(restaurantId, branchId, {
      ...options,
      status,
    });
  }

  async findMany(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<ILeaveRequest>> {
    const page = options?.page || 1;
    const limit = options?.limit || 30;
    const sortBy = options?.sortBy || 'createdAt';
    const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

    const filter: any = await this.buildBaseFilter(restaurantId, branchId, {});

    if (options?.status) {
      filter.status = options.status;
    }

    if (options?.search) {
      const search = options.search.trim();
      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = [
          { reason: { $regex: escaped, $options: 'i' } },
          { leaveType: { $regex: escaped, $options: 'i' } },
        ];
      }
    }

    const [data, total] = await Promise.all([
      LeaveRequestModel.find(filter)
        .populate(await this.getPopulateStrategy(restaurantId, branchId))
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit),
      LeaveRequestModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async checkOverlap(
    staffProfileId: string | Types.ObjectId,
    dateFrom: Date,
    dateTo: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    excludeLeaveId?: string | Types.ObjectId,
  ): Promise<ILeaveRequest | null> {
    const filter: FilterQuery<ILeaveRequest> = {
      ...await this.buildBaseFilter(restaurantId, branchId, { staffProfileId: new Types.ObjectId(staffProfileId) }),
      status: { $in: ['pending', 'approved'] },
      dateFrom: { $lte: dateTo },
      dateTo: { $gte: dateFrom },
    };

    if (excludeLeaveId) {
      filter._id = { $ne: new Types.ObjectId(excludeLeaveId) };
    }

    return LeaveRequestModel.findOne(filter);
  }

  async update(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<ILeaveRequest>,
  ): Promise<ILeaveRequest | null> {
    const filter = await this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(leaveId),
    });

    filter.status = updateData.status === 'cancelled' ? { $in: ['pending', 'approved'] } : 'pending';
    return LeaveRequestModel.findOneAndUpdate(filter, updateData, {
      new: true,
      runValidators: true,
    }).populate(await this.getPopulateStrategy(restaurantId, branchId));
  }

  async review(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    status: LeaveStatus,
    reviewedBy: string | Types.ObjectId,
    rejectionReason?: string,
    isPaid?: boolean,
  ): Promise<ILeaveRequest | null> {
    const updateData: any = {
      status,
      reviewedBy: new Types.ObjectId(reviewedBy),
      reviewedAt: new Date(),
    };

    if (rejectionReason) updateData.rejectionReason = rejectionReason;
    if (typeof isPaid === 'boolean') updateData.isPaid = isPaid;

    return this.update(leaveId, restaurantId, branchId, updateData);
  }

  async getStatsByType(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<{
    byType: Record<string, number>;
    byPayment: { paid: number; unpaid: number };
    byStatus: Record<string, number>;
  }> {
    const filter = await this.buildBaseFilter(restaurantId, branchId);

    const byTypeAgg = await LeaveRequestModel.aggregate([
      { $match: filter },
      { $group: { _id: '$leaveType', count: { $sum: 1 } } },
    ]);

    const byStatusAgg = await LeaveRequestModel.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const paymentAgg = await LeaveRequestModel.aggregate([
      { $match: filter },
      { $group: { _id: '$isPaid', count: { $sum: 1 } } },
    ]);

    const byType: Record<string, number> = {
      annual: 0,
      sick: 0,
      casual: 0,
      unpaid: 0,
      emergency: 0,
      maternity: 0,
      paternity: 0,
    };

    const byStatus: Record<string, number> = {
      pending: 0,
      approved: 0,
      rejected: 0,
      cancelled: 0,
    };

    byTypeAgg.forEach((item) => {
      if (item._id in byType) byType[item._id] = item.count;
    });

    byStatusAgg.forEach((item) => {
      if (item._id in byStatus) byStatus[item._id] = item.count;
    });

    const byPayment = { paid: 0, unpaid: 0 };
    paymentAgg.forEach((item) => {
      if (item._id === true) byPayment.paid = item.count;
      if (item._id === false) byPayment.unpaid = item.count;
    });

    return { byType, byPayment, byStatus };
  }

  async delete(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const filter = await this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(leaveId),
    });

    const result = await LeaveRequestModel.deleteOne({ ...filter, status: 'pending' });
    return result.deletedCount > 0;
  }

  async exists(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const filter = await this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(leaveId),
    });

    return (await LeaveRequestModel.countDocuments(filter)) > 0;
  }

  async getTotalLeaveDays(
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    leaveType?: string,
  ): Promise<number> {
    const filter: FilterQuery<ILeaveRequest> = {
      ...await this.buildBaseFilter(restaurantId, branchId, { staffProfileId: new Types.ObjectId(staffProfileId) }),
      status: 'approved',
      dateFrom: { $lte: endDate },
      dateTo: { $gte: startDate },
    };

    if (leaveType) filter.leaveType = leaveType;

    const result = await LeaveRequestModel.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalDays: { $sum: '$totalDays' },
        },
      },
    ]);

    return result.length > 0 ? result[0].totalDays : 0;
  }
}

export default new LeaveRepository();