// import { Types } from 'mongoose';
// import leaveRepository, { PaginationOptions } from './leave.repository';
// import AppError from '../../utils/AppError';
// import { LeaveStatus, LeaveType } from './leave.model';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * LEAVE SERVICE - Business Logic Layer
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Implements business logic for leave request management.
//  * - Create leave requests with overlap checking
//  * - Review/approve/reject leave requests
//  * - Generate leave reports
//  * - Calculate leave balances
//  * 
//  * All operations delegate to LeaveRepository for data access.
//  */

// export class LeaveService {
//     /**
//      * Calculate days between two dates (inclusive)
//      */
//     private calculateDays(startDate: Date, endDate: Date): number {
//         const start = new Date(startDate);
//         const end = new Date(endDate);
        
//         // Include both start and end dates
//         const diffMs = end.getTime() - start.getTime();
//         const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
        
//         return days > 0 ? days : 0.5; // Minimum half day
//     }

//     /**
//      * Create leave request
//      */
//     async createLeaveRequest(
//         staffProfileId: string | Types.ObjectId,
//         leaveType: LeaveType,
//         dateFrom: Date,
//         dateTo: Date,
//         reason: string,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         userId: string | Types.ObjectId,
//         isPaid: boolean = true
//     ) {
//         // Validate dates
//         if (dateTo < dateFrom) {
//             throw new AppError('End date cannot be before start date', 400);
//         }

//         // Check for overlapping leave requests
//         const overlapping = await leaveRepository.checkOverlap(
//             staffProfileId,
//             dateFrom,
//             dateTo,
//             restaurantId,
//             branchId
//         );

//         if (overlapping) {
//             throw new AppError(
//                 `Overlapping ${overlapping.status} leave request exists for these dates`,
//                 409
//             );
//         }

//         // Calculate total days
//         const totalDays = this.calculateDays(dateFrom, dateTo);

//         return leaveRepository.create({
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             userId: new Types.ObjectId(userId),
//             leaveType,
//             dateFrom,
//             dateTo,
//             reason,
//             isPaid,
//             totalDays,
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//         });
//     }

//     /**
//      * Get leave request by ID
//      */
//     async getLeaveById(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ) {
//         const leave = await leaveRepository.findByIdInBranch(
//             leaveId,
//             restaurantId,
//             branchId
//         );

//         if (!leave) {
//             throw new AppError('Leave request not found', 404);
//         }

//         return leave;
//     }

//     /**
//      * Get staff leave history
//      */
//     async getStaffLeaveHistory(
//         staffProfileId: string | Types.ObjectId,
//         startDate: Date,
//         endDate: Date,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options?: PaginationOptions
//     ) {
//         return leaveRepository.findByStaffAndDateRange(
//             staffProfileId,
//             startDate,
//             endDate,
//             restaurantId,
//             branchId,
//             options
//         );
//     }

//     /**
//      * Get pending leave requests
//      */
//     async getPendingLeaves(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options?: PaginationOptions
//     ) {
//         return leaveRepository.findByStatus('pending', restaurantId, branchId, options);
//     }

//     /**
//      * Approve leave request
//      */
//     async approveLeave(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         approvedBy: string | Types.ObjectId,
//         isPaid: boolean = true
//     ) {
//         const leave = await leaveRepository.findByIdInBranch(
//             leaveId,
//             restaurantId,
//             branchId
//         );

//         if (!leave) {
//             throw new AppError('Leave request not found', 404);
//         }

//         if (leave.status !== 'pending') {
//             throw new AppError(
//                 `Cannot approve a ${leave.status} leave request`,
//                 400
//             );
//         }

//         return leaveRepository.review(
//             leaveId,
//             restaurantId,
//             branchId,
//             'approved',
//             approvedBy
//         );
//     }

//     /**
//      * Reject leave request
//      */
//     async rejectLeave(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         rejectedBy: string | Types.ObjectId,
//         rejectionReason: string
//     ) {
//         const leave = await leaveRepository.findByIdInBranch(
//             leaveId,
//             restaurantId,
//             branchId
//         );

//         if (!leave) {
//             throw new AppError('Leave request not found', 404);
//         }

//         if (leave.status !== 'pending') {
//             throw new AppError(
//                 `Cannot reject a ${leave.status} leave request`,
//                 400
//             );
//         }

//         if (!rejectionReason || rejectionReason.length < 5) {
//             throw new AppError('Rejection reason is required (minimum 5 characters)', 400);
//         }

//         return leaveRepository.review(
//             leaveId,
//             restaurantId,
//             branchId,
//             'rejected',
//             rejectedBy,
//             rejectionReason
//         );
//     }

//     /**
//      * Cancel leave request
//      */
//     async cancelLeave(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ) {
//         const leave = await leaveRepository.findByIdInBranch(
//             leaveId,
//             restaurantId,
//             branchId
//         );

//         if (!leave) {
//             throw new AppError('Leave request not found', 404);
//         }

//         if (leave.status === 'rejected' || leave.status === 'cancelled') {
//             throw new AppError(
//                 `Cannot cancel a ${leave.status} leave request`,
//                 400
//             );
//         }

//         return leaveRepository.update(leaveId, restaurantId, branchId, {
//             status: 'cancelled',
//         });
//     }

//     /**
//      * Update leave request (only if pending)
//      */
//     async updateLeaveRequest(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         updateData: Partial<{
//             dateFrom: Date;
//             dateTo: Date;
//             reason: string;
//             leaveType: LeaveType;
//             isPaid: boolean;
//         }>
//     ) {
//         const leave = await leaveRepository.findByIdInBranch(
//             leaveId,
//             restaurantId,
//             branchId
//         );

//         if (!leave) {
//             throw new AppError('Leave request not found', 404);
//         }

//         if (leave.status !== 'pending') {
//             throw new AppError(
//                 `Cannot update a ${leave.status} leave request`,
//                 400
//             );
//         }

//         // If dates are being updated, check for overlaps (excluding current request)
//         if (updateData.dateFrom || updateData.dateTo) {
//             const dateFrom = updateData.dateFrom || leave.dateFrom;
//             const dateTo = updateData.dateTo || leave.dateTo;

//             const overlapping = await leaveRepository.checkOverlap(
//                 leave.staffProfileId,
//                 dateFrom,
//                 dateTo,
//                 restaurantId,
//                 branchId,
//                 leaveId
//             );

//             if (overlapping) {
//                 throw new AppError('Overlapping leave request exists for new dates', 409);
//             }

//             // Recalculate days if dates changed
//             updateData.dateFrom = dateFrom;
//             updateData.dateTo = dateTo;
//             (updateData as any).totalDays = this.calculateDays(dateFrom, dateTo);
//         }

//         return leaveRepository.update(leaveId, restaurantId, branchId, updateData as any);
//     }

//     /**
//      * Delete leave request (only if pending)
//      */
//     async deleteLeaveRequest(
//         leaveId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ) {
//         const leave = await leaveRepository.findByIdInBranch(
//             leaveId,
//             restaurantId,
//             branchId
//         );

//         if (!leave) {
//             throw new AppError('Leave request not found', 404);
//         }

//         if (leave.status !== 'pending') {
//             throw new AppError(
//                 `Cannot delete a ${leave.status} leave request`,
//                 400
//             );
//         }

//         return leaveRepository.delete(leaveId, restaurantId, branchId);
//     }

//     /**
//      * Get leave statistics for branch
//      */
//     async getLeaveStats(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId) {
//         return leaveRepository.getStatsByType(restaurantId, branchId);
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
//         leaveType?: LeaveType
//     ) {
//         return leaveRepository.getTotalLeaveDays(
//             staffProfileId,
//             startDate,
//             endDate,
//             restaurantId,
//             branchId,
//             leaveType
//         );
//     }
// }

// export const leaveService = new LeaveService();


// import { Types } from 'mongoose';
// import leaveRepository, { PaginationOptions } from './leave.repository';
// import AppError from '../../utils/AppError';
// import LeaveRequestModel, { LeaveType } from './leave.model';

// export class LeaveService {
//   private calculateDays(startDate: Date, endDate: Date): number {
//     const start = new Date(startDate);
//     const end = new Date(endDate);

//     start.setHours(0, 0, 0, 0);
//     end.setHours(0, 0, 0, 0);

//     const diffMs = end.getTime() - start.getTime();
//     const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;

//     return days > 0 ? days : 0;
//   }

//   private normalizePaidValue(leaveType: LeaveType, isPaid?: boolean): boolean {
//     if (leaveType === 'unpaid') return false;
//     return typeof isPaid === 'boolean' ? isPaid : true;
//   }

//   async createLeaveRequest(
//     staffProfileId: string | Types.ObjectId,
//     leaveType: LeaveType,
//     dateFrom: Date,
//     dateTo: Date,
//     reason: string,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     userId: string | Types.ObjectId,
//     isPaid: boolean = true,
//   ) {
//     if (dateTo < dateFrom) {
//       throw new AppError('End date cannot be before start date', 400);
//     }

//     const overlapping = await leaveRepository.checkOverlap(
//       staffProfileId,
//       dateFrom,
//       dateTo,
//       restaurantId,
//       branchId,
//     );

//     if (overlapping) {
//       throw new AppError(`Overlapping ${overlapping.status} leave request exists for these dates`, 409);
//     }

//     const totalDays = this.calculateDays(dateFrom, dateTo);
//     const paidValue = this.normalizePaidValue(leaveType, isPaid);

//     return leaveRepository.create({
//       staffProfileId: new Types.ObjectId(staffProfileId),
//       userId: new Types.ObjectId(userId),
//       leaveType,
//       dateFrom,
//       dateTo,
//       reason,
//       isPaid: paidValue,
//       totalDays,
//       restaurantId: new Types.ObjectId(restaurantId),
//       branchId: new Types.ObjectId(branchId),
//     });
//   }

//   async getLeaveById(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);

//     if (!leave) throw new AppError('Leave request not found', 404);
//     return leave;
//   }

//   async getStaffLeaveHistory(
//     staffProfileId: string | Types.ObjectId,
//     startDate: Date,
//     endDate: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return leaveRepository.findByStaffAndDateRange(
//       staffProfileId,
//       startDate,
//       endDate,
//       restaurantId,
//       branchId,
//       options,
//     );
//   }

//   async getPendingLeaves(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ) {
//     return leaveRepository.findByStatus('pending', restaurantId, branchId, options);
//   }

//   async approveLeave(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     approvedBy: string | Types.ObjectId,
//     isPaid?: boolean,
//   ) {
//     const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);

//     if (!leave) throw new AppError('Leave request not found', 404);
//     if (leave.status !== 'pending') {
//       throw new AppError(`Cannot approve a ${leave.status} leave request`, 400);
//     }

//     return leaveRepository.review(
//       leaveId,
//       restaurantId,
//       branchId,
//       'approved',
//       approvedBy,
//       undefined,
//       typeof isPaid === 'boolean' ? isPaid : leave.isPaid,
//     );
//   }

//   async rejectLeave(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     rejectedBy: string | Types.ObjectId,
//     rejectionReason: string,
//   ) {
//     const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);

//     if (!leave) throw new AppError('Leave request not found', 404);
//     if (leave.status !== 'pending') {
//       throw new AppError(`Cannot reject a ${leave.status} leave request`, 400);
//     }
//     if (!rejectionReason || rejectionReason.length < 5) {
//       throw new AppError('Rejection reason is required (minimum 5 characters)', 400);
//     }

//     return leaveRepository.review(
//       leaveId,
//       restaurantId,
//       branchId,
//       'rejected',
//       rejectedBy,
//       rejectionReason,
//     );
//   }

//   async cancelLeave(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);

//     if (!leave) throw new AppError('Leave request not found', 404);
//     if (leave.status === 'rejected' || leave.status === 'cancelled') {
//       throw new AppError(`Cannot cancel a ${leave.status} leave request`, 400);
//     }

//     return leaveRepository.update(leaveId, restaurantId, branchId, {
//       status: 'cancelled',
//     });
//   }

//   async updateLeaveRequest(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<{
//       dateFrom: Date;
//       dateTo: Date;
//       reason: string;
//       leaveType: LeaveType;
//       isPaid: boolean;
//     }>,
//   ) {
//     const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);

//     if (!leave) throw new AppError('Leave request not found', 404);
//     if (leave.status !== 'pending') {
//       throw new AppError(`Cannot update a ${leave.status} leave request`, 400);
//     }

//     if (updateData.dateFrom || updateData.dateTo) {
//       const dateFrom = updateData.dateFrom || leave.dateFrom;
//       const dateTo = updateData.dateTo || leave.dateTo;

//       const overlapping = await leaveRepository.checkOverlap(
//         leave.staffProfileId,
//         dateFrom,
//         dateTo,
//         restaurantId,
//         branchId,
//         leaveId,
//       );

//       if (overlapping) {
//         throw new AppError('Overlapping leave request exists for new dates', 409);
//       }

//       updateData.dateFrom = dateFrom;
//       updateData.dateTo = dateTo;
//       (updateData as any).totalDays = this.calculateDays(dateFrom, dateTo);
//     }

//     if (updateData.leaveType === 'unpaid') {
//       updateData.isPaid = false;
//     }

//     return leaveRepository.update(leaveId, restaurantId, branchId, updateData as any);
//   }

//   async deleteLeaveRequest(
//     leaveId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//   ) {
//     const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);

//     if (!leave) throw new AppError('Leave request not found', 404);
//     if (leave.status !== 'pending') {
//       throw new AppError(`Cannot delete a ${leave.status} leave request`, 400);
//     }

//     return leaveRepository.delete(leaveId, restaurantId, branchId);
//   }

//   async getLeaveStats(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId) {
//     return leaveRepository.getStatsByType(restaurantId, branchId);
//   }

//   async getTotalLeaveDays(
//     staffProfileId: string | Types.ObjectId,
//     startDate: Date,
//     endDate: Date,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     leaveType?: LeaveType,
//   ) {
//     return leaveRepository.getTotalLeaveDays(
//       staffProfileId,
//       startDate,
//       endDate,
//       restaurantId,
//       branchId,
//       leaveType,
//     );
//   }

//   async getLeaves(
//  restaurantId:string,
//  branchId:string,
//  filters:any
// ){

//  const query:any={
//    restaurantId,
//    branchId
//  };


//  if(filters.status){
//    query.status =
//    filters.status.toLowerCase();
//  }


//  const data =
//  await LeaveRequestModel.find(query)
//  .populate({
//    path:'staffProfileId',
//    populate:{
//      path:'userId',
//      select:'name email role'
//    }
//  })
//  .sort({
//    createdAt:-1
//  });


//  const total =
//  await LeaveRequestModel.countDocuments(query);



//  return {

//  data,

//  pagination:{
//    total,
//    page:filters.page || 1,
//    limit:filters.limit || 30,
//    pages:Math.ceil(
//     total/(filters.limit || 30)
//    )
//  }

//  };


// }
// }

// export const leaveService = new LeaveService();


// server/src/modules/leave/leave.service.ts
import { requireEmployee } from '../staff/workforceOwnership';
import { Types } from 'mongoose';
import leaveRepository, { PaginationOptions } from './leave.repository';
import AppError from '../../utils/AppError';
import { LeaveStatus, LeaveType } from './leave.model';

export class LeaveService {
  private calculateDays(startDate: Date, endDate: Date): number {
    const start = new Date(startDate);
    const end = new Date(endDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diffMs = end.getTime() - start.getTime();
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;

    return days > 0 ? days : 0;
  }

  private normalizePaidValue(leaveType: LeaveType, isPaid?: boolean): boolean {
    if (leaveType === 'unpaid') return false;
    return typeof isPaid === 'boolean' ? isPaid : true;
  }

  async createLeaveRequest(
    staffProfileId: string | Types.ObjectId,
    leaveType: LeaveType,
    dateFrom: Date,
    dateTo: Date,
    reason: string,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    isPaid: boolean = true,
  ) {
    if (dateTo < dateFrom) {
      throw new AppError('End date cannot be before start date', 400);
    }

    const staff = await requireEmployee(restaurantId, branchId, staffProfileId);
    const overlapping = await leaveRepository.checkOverlap(
      staffProfileId,
      dateFrom,
      dateTo,
      restaurantId,
      branchId,
    );

    if (overlapping) {
      throw new AppError(`Overlapping ${overlapping.status} leave request exists for these dates`, 409);
    }

    const totalDays = this.calculateDays(dateFrom, dateTo);
    const paidValue = this.normalizePaidValue(leaveType, isPaid);

    return leaveRepository.create({
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: staff.userId,
      leaveType,
      dateFrom,
      dateTo,
      reason,
      isPaid: paidValue,
      totalDays,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
    });
  }

  async getLeaveById(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);
    if (!leave) throw new AppError('Leave request not found', 404);
    return leave;
  }

  async getStaffLeaveHistory(
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ) {
    return leaveRepository.findByStaffAndDateRange(
      staffProfileId,
      startDate,
      endDate,
      restaurantId,
      branchId,
      options,
    );
  }

  async getLeaves(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    filters: PaginationOptions,
  ) {
    return leaveRepository.findMany(restaurantId, branchId, filters);
  }

  async getPendingLeaves(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ) {
    return leaveRepository.findMany(restaurantId, branchId, {
      ...options,
      status: 'pending',
    });
  }

  async approveLeave(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    approvedBy: string | Types.ObjectId,
    isPaid?: boolean,
  ) {
    const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);
    if (!leave) throw new AppError('Leave request not found', 404);
    if (leave.status !== 'pending') {
      throw new AppError(`Cannot approve a ${leave.status} leave request`, 400);
    }

    return leaveRepository.review(
      leaveId,
      restaurantId,
      branchId,
      'approved',
      approvedBy,
      undefined,
      typeof isPaid === 'boolean' ? isPaid : leave.isPaid,
    );
  }

  async rejectLeave(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    rejectedBy: string | Types.ObjectId,
    rejectionReason: string,
  ) {
    const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);
    if (!leave) throw new AppError('Leave request not found', 404);
    if (leave.status !== 'pending') {
      throw new AppError(`Cannot reject a ${leave.status} leave request`, 400);
    }
    if (!rejectionReason || rejectionReason.length < 5) {
      throw new AppError('Rejection reason is required (minimum 5 characters)', 400);
    }

    return leaveRepository.review(
      leaveId,
      restaurantId,
      branchId,
      'rejected',
      rejectedBy,
      rejectionReason,
    );
  }

  async cancelLeave(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);
    if (!leave) throw new AppError('Leave request not found', 404);
    if (leave.status === 'rejected' || leave.status === 'cancelled') {
      throw new AppError(`Cannot cancel a ${leave.status} leave request`, 400);
    }

    return leaveRepository.update(leaveId, restaurantId, branchId, {
      status: 'cancelled',
    });
  }

  async updateLeaveRequest(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<{
      dateFrom: Date;
      dateTo: Date;
      reason: string;
      leaveType: LeaveType;
      isPaid: boolean;
    }>,
  ) {
    const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);
    if (!leave) throw new AppError('Leave request not found', 404);
    if (leave.status !== 'pending') {
      throw new AppError(`Cannot update a ${leave.status} leave request`, 400);
    }

    let totalDays = leave.totalDays;
    if (updateData.dateFrom || updateData.dateTo) {
      const dateFrom = updateData.dateFrom || leave.dateFrom;
      const dateTo = updateData.dateTo || leave.dateTo;

      if (dateTo < dateFrom) throw new AppError('End date cannot be before start date', 400);
      const overlapping = await leaveRepository.checkOverlap(
        leave.staffProfileId._id,
        dateFrom,
        dateTo,
        restaurantId,
        branchId,
        leaveId,
      );

      if (overlapping) {
        throw new AppError('Overlapping leave request exists for new dates', 409);
      }

      updateData.dateFrom = dateFrom;
      updateData.dateTo = dateTo;
      totalDays = this.calculateDays(dateFrom, dateTo);
    }

    if ((updateData.leaveType ?? leave.leaveType) === 'unpaid') {
      updateData.isPaid = false;
    }

    return leaveRepository.update(leaveId, restaurantId, branchId, { ...updateData, totalDays });
  }

  async deleteLeaveRequest(
    leaveId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    const leave = await leaveRepository.findByIdInBranch(leaveId, restaurantId, branchId);
    if (!leave) throw new AppError('Leave request not found', 404);
    if (leave.status !== 'pending') {
      throw new AppError(`Cannot delete a ${leave.status} leave request`, 400);
    }

    return leaveRepository.delete(leaveId, restaurantId, branchId);
  }

  async getLeaveStats(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId) {
    return leaveRepository.getStatsByType(restaurantId, branchId);
  }

  async getTotalLeaveDays(
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    leaveType?: LeaveType,
  ) {
    return leaveRepository.getTotalLeaveDays(
      staffProfileId,
      startDate,
      endDate,
      restaurantId,
      branchId,
      leaveType,
    );
  }
}

export const leaveService = new LeaveService();