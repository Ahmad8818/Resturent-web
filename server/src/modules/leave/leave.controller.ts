// import { Response, NextFunction } from 'express';
// import { Types } from 'mongoose';
// import { leaveService } from './leave.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import { asyncHandler } from '../../utils/asyncHandler';
// import { AuthenticatedRequest } from '../../types/requests';
// import {
//     createLeaveSchema,
//     reviewLeaveSchema,
//     leaveIdParamSchema,
//     leaveListQuerySchema,
// } from './leave.schema';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * LEAVE CONTROLLER - HTTP Request Handlers
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Handles HTTP requests for leave request management.
//  * - All handlers use asyncHandler for error handling
//  * - All handlers validate with Zod schemas
//  * - All mutations logged to AuditLog
//  */

// /**
//  * Create leave request
//  * POST /api/leave
//  */
// export const createLeaveRequest = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const validated = createLeaveSchema.parse(req.body);

//         const leave = await leaveService.createLeaveRequest(
//             new Types.ObjectId(validated.staffProfileId),
//             validated.leaveType,
//             validated.dateFrom,
//             validated.dateTo,
//             validated.reason,
//             req.restaurantId,
//             req.branchId,
//             req.user._id,
//             validated.isPaid
//         );

//         await AuditLogModel.create({
//             action: 'LEAVE_CREATED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'LEAVE',
//             resourceId: leave._id,
//             details: {
//                 leaveType: leave.leaveType,
//                 totalDays: leave.totalDays,
//                 dateFrom: leave.dateFrom,
//                 dateTo: leave.dateTo,
//             },
//         });

//         res.status(201).json(
//             new ApiResponse('Leave request submitted successfully', leave)
//         );
//     }
// );

// /**
//  * Get leave request by ID
//  * GET /api/leave/:id
//  */
// export const getLeaveById = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = leaveIdParamSchema.parse(req.params);

//         const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);

//         res.json(new ApiResponse('Leave request retrieved', leave));
//     }
// );

// /**
//  * List leave requests
//  * GET /api/leave
//  */
// export const listLeaveRequests = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const validated = leaveListQuerySchema.parse(req.query);

//         // Get staff leave history if staffProfileId provided
//         if (validated.staffProfileId) {
//             const result = await leaveService.getStaffLeaveHistory(
//                 validated.staffProfileId,
//                 validated.startDate,
//                 validated.endDate,
//                 req.restaurantId,
//                 req.branchId,
//                 {
//                     page: validated.page,
//                     limit: validated.limit,
//                     sortBy: validated.sortBy,
//                     sortOrder: validated.sortOrder,
//                 }
//             );

//             return res.json(
//                 new ApiResponse('Staff leave history retrieved', result)
//             );
//         }

//         // Get pending leaves for review if status='pending'
//         if (validated.status === 'pending') {
//             const result = await leaveService.getPendingLeaves(
//                 req.restaurantId,
//                 req.branchId,
//                 { page: validated.page, limit: validated.limit }
//             );

//             return res.json(
//                 new ApiResponse('Pending leave requests retrieved', result)
//             );
//         }

//         throw new AppError(
//             'Either staffProfileId or status=pending query parameter is required',
//             400
//         );
//     }
// );

// /**
//  * Approve leave request
//  * POST /api/leave/:id/approve
//  */
// export const approveLeaveRequest = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = leaveIdParamSchema.parse(req.params);

//         const leave = await leaveService.approveLeave(
//             id,
//             req.restaurantId,
//             req.branchId,
//             req.user._id
//         );

//         if (!leave) throw new AppError('Leave request not found', 404);

//         await AuditLogModel.create({
//             action: 'LEAVE_APPROVED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'LEAVE',
//             resourceId: leave._id,
//             details: {
//                 staffProfileId: leave.staffProfileId,
//                 leaveType: leave.leaveType,
//                 totalDays: leave.totalDays,
//             },
//         });

//         res.json(new ApiResponse('Leave request approved', leave));
//     }
// );

// /**
//  * Reject leave request
//  * POST /api/leave/:id/reject
//  */
// export const rejectLeaveRequest = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = leaveIdParamSchema.parse(req.params);
//         const { rejectionReason } = reviewLeaveSchema.parse(req.body);

//         if (!rejectionReason) {
//             throw new AppError('Rejection reason is required', 400);
//         }

//         const leave = await leaveService.rejectLeave(
//             id,
//             req.restaurantId,
//             req.branchId,
//             req.user._id,
//             rejectionReason
//         );

//         if (!leave) throw new AppError('Leave request not found', 404);

//         await AuditLogModel.create({
//             action: 'LEAVE_REJECTED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'LEAVE',
//             resourceId: leave._id,
//             details: {
//                 rejectionReason: leave.rejectionReason,
//             },
//         });

//         res.json(new ApiResponse('Leave request rejected', leave));
//     }
// );

// /**
//  * Cancel leave request
//  * POST /api/leave/:id/cancel
//  */
// export const cancelLeaveRequest = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = leaveIdParamSchema.parse(req.params);

//         const leave = await leaveService.cancelLeave(id, req.restaurantId, req.branchId);

//         if (!leave) throw new AppError('Leave request not found', 404);

//         await AuditLogModel.create({
//             action: 'LEAVE_CANCELLED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'LEAVE',
//             resourceId: leave._id,
//             details: {
//                 message: 'Leave request cancelled',
//             },
//         });

//         res.json(new ApiResponse('Leave request cancelled', leave));
//     }
// );

// /**
//  * Update leave request
//  * PATCH /api/leave/:id
//  */
// export const updateLeaveRequest = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = leaveIdParamSchema.parse(req.params);
//         const updateData = createLeaveSchema.partial().parse(req.body);

//         const convertedUpdateData: any = { ...updateData };
//         if (updateData.dateFrom) {
//             convertedUpdateData.dateFrom = updateData.dateFrom;
//         }
//         if (updateData.dateTo) {
//             convertedUpdateData.dateTo = updateData.dateTo;
//         }

//         const leave = await leaveService.updateLeaveRequest(
//             id,
//             req.restaurantId,
//             req.branchId,
//             convertedUpdateData
//         );

//         if (!leave) throw new AppError('Leave request not found', 404);

//         await AuditLogModel.create({
//             action: 'LEAVE_UPDATED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'LEAVE',
//             resourceId: leave._id,
//             details: updateData,
//         });

//         res.json(new ApiResponse('Leave request updated', leave));
//     }
// );

// /**
//  * Delete leave request
//  * DELETE /api/leave/:id
//  */
// export const deleteLeaveRequest = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = leaveIdParamSchema.parse(req.params);

//         await leaveService.deleteLeaveRequest(id, req.restaurantId, req.branchId);

//         await AuditLogModel.create({
//             action: 'LEAVE_DELETED',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'LEAVE',
//             resourceId: id,
//             details: {
//                 message: 'Leave request deleted',
//             },
//         });

//         res.json(new ApiResponse('Leave request deleted'));
//     }
// );

// /**
//  * Get leave statistics
//  * GET /api/leave/stats/by-type
//  */
// export const getLeaveStats = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const stats = await leaveService.getLeaveStats(req.restaurantId, req.branchId);

//         res.json(new ApiResponse('Leave statistics retrieved', stats));
//     }
// );

// /**
//  * Get total leave days used
//  * GET /api/leave/balance/used
//  */
// export const getUsedLeaveDays = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { staffProfileId, year, month, leaveType } = req.query;

//         if (!staffProfileId || !year || !month) {
//             throw new AppError(
//                 'staffProfileId, year, and month query parameters are required',
//                 400
//             );
//         }

//         const startDate = new Date(
//             parseInt(year as string),
//             parseInt(month as string) - 1,
//             1
//         );
//         const endDate = new Date(
//             parseInt(year as string),
//             parseInt(month as string),
//             0
//         );

//         const totalDays = await leaveService.getTotalLeaveDays(
//             staffProfileId as string,
//             startDate,
//             endDate,
//             req.restaurantId,
//             req.branchId,
//             (leaveType as any) || undefined
//         );

//         res.json(
//             new ApiResponse('Leave days calculated', {
//                 staffProfileId,
//                 year,
//                 month,
//                 leaveType: leaveType || 'all',
//                 totalDaysUsed: totalDays,
//             })
//         );
//     }
// );

// import { Response, NextFunction } from 'express';
// import { Types } from 'mongoose';
// import { leaveService } from './leave.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import { asyncHandler } from '../../utils/asyncHandler';
// import { AuthenticatedRequest } from '../../types/requests';
// import {
//   createLeaveSchema,
//   reviewLeaveSchema,
//   leaveIdParamSchema,
//   leaveListQuerySchema,
// } from './leave.schema';
// import StaffProfileModel from '../staff/staff.model';

// async function resolveCurrentStaffProfileId(req: AuthenticatedRequest) {
//   const staff = await StaffProfileModel.findOne({
//     userId: req.user._id,
//     restaurantId: req.restaurantId,
//     branchId: req.branchId,
//   })
//     .select('_id')
//     .lean();

//   if (!staff?._id) {
//     throw new AppError('Staff profile not found for current user', 404);
//   }

//   return new Types.ObjectId(staff._id);
// }

// async function assertOwnLeaveAccess(req: AuthenticatedRequest, leave: any) {
//   if (req.user.role === 'admin' || req.user.role === 'manager') return;

//   const currentStaffProfileId = await resolveCurrentStaffProfileId(req);
//   if (leave.staffProfileId.toString() !== currentStaffProfileId.toString()) {
//     throw new AppError('You can only manage your own leave request', 403);
//   }
// }

// export const createLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   const validated = createLeaveSchema.parse(req.body);

//   const targetStaffProfileId =
//     req.user.role === 'admin' || req.user.role === 'manager'
//       ? validated.staffProfileId
//         ? new Types.ObjectId(validated.staffProfileId)
//         : await resolveCurrentStaffProfileId(req)
//       : await resolveCurrentStaffProfileId(req);

//   const leave = await leaveService.createLeaveRequest(
//     targetStaffProfileId,
//     validated.leaveType,
//     validated.dateFrom,
//     validated.dateTo,
//     validated.reason,
//     req.restaurantId,
//     req.branchId,
//     req.user._id,
//     validated.isPaid,
//   );

//   await AuditLogModel.create({
//     action: 'LEAVE_CREATED',
//     performedBy: req.user._id,
//     branch: req.branchId,
//     resourceType: 'LEAVE',
//     resourceId: leave._id,
//     details: {
//       leaveType: leave.leaveType,
//       totalDays: leave.totalDays,
//       dateFrom: leave.dateFrom,
//       dateTo: leave.dateTo,
//       isPaid: leave.isPaid,
//     },
//   });

//   res.status(201).json(new ApiResponse('Leave request submitted successfully', leave));
// });

// export const getLeaveById = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   const { id } = leaveIdParamSchema.parse(req.params);
//   const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);

//   await assertOwnLeaveAccess(req, leave);

//   res.json(new ApiResponse('Leave request retrieved', leave));
// });

// // export const listLeaveRequests = asyncHandler<AuthenticatedRequest>(async (req, res) => {
// //   if (!req.branchId) throw new AppError('Branch context is required', 400);

// //   const validated = leaveListQuerySchema.parse(req.query);

// //   if (req.user.role !== 'admin' && req.user.role !== 'manager') {
// //     const staffProfileId = await resolveCurrentStaffProfileId(req);

// //     const result = await leaveService.getStaffLeaveHistory(
// //       staffProfileId,
// //       validated.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1),
// //       validated.endDate || new Date(),
// //       req.restaurantId,
// //       req.branchId,
// //       {
// //         page: validated.page,
// //         limit: validated.limit,
// //         sortBy: validated.sortBy,
// //         sortOrder: validated.sortOrder,
// //       },
// //     );

// //     return res.json(new ApiResponse('Staff leave history retrieved', result));
// //   }

// //   if (validated.staffProfileId) {
// //     const result = await leaveService.getStaffLeaveHistory(
// //       validated.staffProfileId,
// //       validated.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1),
// //       validated.endDate || new Date(),
// //       req.restaurantId,
// //       req.branchId,
// //       {
// //         page: validated.page,
// //         limit: validated.limit,
// //         sortBy: validated.sortBy,
// //         sortOrder: validated.sortOrder,
// //       },
// //     );

// //     return res.json(new ApiResponse('Staff leave history retrieved', result));
// //   }

// //   if (validated.status) {
// //     const result = await leaveService.getPendingLeaves(req.restaurantId, req.branchId, {
// //       page: validated.page,
// //       limit: validated.limit,
// //     });

// //     return res.json(new ApiResponse('Leave requests retrieved', result));
// //   }

// //   const result = await leaveService.getPendingLeaves(req.restaurantId, req.branchId, {
// //     page: validated.page,
// //     limit: validated.limit,
// //   });

// //   return res.json(new ApiResponse('Pending leave requests retrieved', result));
// // });

// export const listLeaveRequests = asyncHandler<AuthenticatedRequest>(async (req, res) => {

//   if (!req.branchId) {
//     throw new AppError('Branch context is required', 400);
//   }


//   const validated = leaveListQuerySchema.parse(req.query);



//   /**
//    * STAFF USER
//    * only own leaves
//    */
//   if (
//     req.user.role !== 'admin' &&
//     req.user.role !== 'manager'
//   ) {

//     const staffProfileId =
//       await resolveCurrentStaffProfileId(req);


//     const result =
//       await leaveService.getStaffLeaveHistory(

//         staffProfileId,

//         validated.startDate ||
//         new Date(
//           new Date().getFullYear(),
//           new Date().getMonth(),
//           1
//         ),


//         validated.endDate ||
//         new Date(),


//         req.restaurantId,

//         req.branchId,


//         {
//           page: validated.page,
//           limit: validated.limit,
//           sortBy: validated.sortBy,
//           sortOrder: validated.sortOrder,
//         }

//       );


//     return res.json(
//       new ApiResponse(
//         'Staff leave history retrieved',
//         result
//       )
//     );

//   }




//   /**
//    * ADMIN / MANAGER FILTER BY STAFF
//    */
//   if(validated.staffProfileId){


//     const result =
//       await leaveService.getStaffLeaveHistory(

//         validated.staffProfileId,

//         validated.startDate ||
//         new Date(
//           new Date().getFullYear(),
//           new Date().getMonth(),
//           1
//         ),


//         validated.endDate ||
//         new Date(),


//         req.restaurantId,

//         req.branchId,


//         {
//           page: validated.page,
//           limit: validated.limit,
//           sortBy: validated.sortBy,
//           sortOrder: validated.sortOrder,

//           // IMPORTANT
//           status: validated.status
//         }

//       );


//     return res.json(
//       new ApiResponse(
//         'Staff leave history retrieved',
//         result
//       )
//     );

//   }





//   /**
//    * ADMIN / MANAGER ALL LEAVES
//    * WITH STATUS FILTER
//    */


//   const result =
//     await leaveService.getLeaves(
//       req.restaurantId,
//       req.branchId,
//       {

//         status: validated.status,

//         page: validated.page,

//         limit: validated.limit,

//         sortBy: validated.sortBy,

//         sortOrder: validated.sortOrder,

//       }
//     );



//   return res.json(
//     new ApiResponse(
//       'Leave requests retrieved',
//       result
//     )
//   );


// });

// export const approveLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   if (req.user.role !== 'admin' && req.user.role !== 'manager') {
//     throw new AppError('Only admin and manager can approve leave', 403);
//   }

//   const { id } = leaveIdParamSchema.parse(req.params);
//   const { isPaid } = reviewLeaveSchema.partial().parse(req.body || {});

//   const leave = await leaveService.approveLeave(
//     id,
//     req.restaurantId,
//     req.branchId,
//     req.user._id,
//     isPaid,
//   );

//   if (!leave) throw new AppError('Leave request not found', 404);

//   await AuditLogModel.create({
//     action: 'LEAVE_APPROVED',
//     performedBy: req.user._id,
//     branch: req.branchId,
//     resourceType: 'LEAVE',
//     resourceId: leave._id,
//     details: {
//       staffProfileId: leave.staffProfileId,
//       leaveType: leave.leaveType,
//       totalDays: leave.totalDays,
//       isPaid: leave.isPaid,
//     },
//   });

//   res.json(new ApiResponse('Leave request approved', leave));
// });

// export const rejectLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   if (req.user.role !== 'admin' && req.user.role !== 'manager') {
//     throw new AppError('Only admin and manager can reject leave', 403);
//   }

//   const { id } = leaveIdParamSchema.parse(req.params);
//   const { rejectionReason } = reviewLeaveSchema.parse(req.body);

//   if (!rejectionReason) {
//     throw new AppError('Rejection reason is required', 400);
//   }

//   const leave = await leaveService.rejectLeave(
//     id,
//     req.restaurantId,
//     req.branchId,
//     req.user._id,
//     rejectionReason,
//   );

//   if (!leave) throw new AppError('Leave request not found', 404);

//   await AuditLogModel.create({
//     action: 'LEAVE_REJECTED',
//     performedBy: req.user._id,
//     branch: req.branchId,
//     resourceType: 'LEAVE',
//     resourceId: leave._id,
//     details: {
//       rejectionReason: leave.rejectionReason,
//     },
//   });

//   res.json(new ApiResponse('Leave request rejected', leave));
// });

// export const cancelLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   const { id } = leaveIdParamSchema.parse(req.params);
//   const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);
//   await assertOwnLeaveAccess(req, leave);

//   const cancelled = await leaveService.cancelLeave(id, req.restaurantId, req.branchId);

//   if (!cancelled) throw new AppError('Leave request not found', 404);

//   await AuditLogModel.create({
//     action: 'LEAVE_CANCELLED',
//     performedBy: req.user._id,
//     branch: req.branchId,
//     resourceType: 'LEAVE',
//     resourceId: leave._id,
//     details: { message: 'Leave request cancelled' },
//   });

//   res.json(new ApiResponse('Leave request cancelled', cancelled));
// });

// export const updateLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   const { id } = leaveIdParamSchema.parse(req.params);
//   const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);
//   await assertOwnLeaveAccess(req, leave);

//   const updateData = createLeaveSchema.partial().parse(req.body);

//   const leaveUpdated = await leaveService.updateLeaveRequest(id, req.restaurantId, req.branchId, {
//     ...updateData,
//     dateFrom: updateData.dateFrom || undefined,
//     dateTo: updateData.dateTo || undefined,
//   });

//   if (!leaveUpdated) throw new AppError('Leave request not found', 404);

//   await AuditLogModel.create({
//     action: 'LEAVE_UPDATED',
//     performedBy: req.user._id,
//     branch: req.branchId,
//     resourceType: 'LEAVE',
//     resourceId: leaveUpdated._id,
//     details: updateData,
//   });

//   res.json(new ApiResponse('Leave request updated', leaveUpdated));
// });

// export const deleteLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   const { id } = leaveIdParamSchema.parse(req.params);
//   const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);
//   await assertOwnLeaveAccess(req, leave);

//   await leaveService.deleteLeaveRequest(id, req.restaurantId, req.branchId);

//   await AuditLogModel.create({
//     action: 'LEAVE_DELETED',
//     performedBy: req.user._id,
//     branch: req.branchId,
//     resourceType: 'LEAVE',
//     resourceId: id,
//     details: { message: 'Leave request deleted' },
//   });

//   res.json(new ApiResponse('Leave request deleted'));
// });

// export const getLeaveStats = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   if (req.user.role !== 'admin' && req.user.role !== 'manager') {
//     throw new AppError('Only admin and manager can view branch leave statistics', 403);
//   }

//   const stats = await leaveService.getLeaveStats(req.restaurantId, req.branchId);
//   res.json(new ApiResponse('Leave statistics retrieved', stats));
// });

// export const getUsedLeaveDays = asyncHandler<AuthenticatedRequest>(async (req, res) => {
//   if (!req.branchId) throw new AppError('Branch context is required', 400);

//   const { staffProfileId, year, month, leaveType } = req.query;

//   if (!staffProfileId || !year || !month) {
//     throw new AppError('staffProfileId, year, and month query parameters are required', 400);
//   }

//   if (req.user.role !== 'admin' && req.user.role !== 'manager') {
//     const currentStaffProfileId = await resolveCurrentStaffProfileId(req);
//     if (currentStaffProfileId.toString() !== String(staffProfileId)) {
//       throw new AppError('You can only view your own leave balance', 403);
//     }
//   }

//   const startDate = new Date(parseInt(year as string), parseInt(month as string) - 1, 1);
//   const endDate = new Date(parseInt(year as string), parseInt(month as string), 0);

//   const totalDays = await leaveService.getTotalLeaveDays(
//     staffProfileId as string,
//     startDate,
//     endDate,
//     req.restaurantId,
//     req.branchId,
//     (leaveType as any) || undefined,
//   );

//   res.json(
//     new ApiResponse('Leave days calculated', {
//       staffProfileId,
//       year,
//       month,
//       leaveType: leaveType || 'all',
//       totalDaysUsed: totalDays,
//     }),
//   );
// });


// server/src/modules/leave/leave.controller.ts
import type { ILeaveRequest } from './leave.model';
import { Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { leaveService } from './leave.service';
import { ApiResponse } from '../../utils/ApiResponse';
import AppError from '../../utils/AppError';
import AuditLogModel from '../../models/AuditLog';
import { asyncHandler } from '../../utils/asyncHandler';
import { AuthenticatedRequest } from '../../types/requests';
import {
  createLeaveSchema,
  reviewLeaveSchema,
  leaveIdParamSchema,
  leaveListQuerySchema,
} from './leave.schema';
import StaffProfileModel from '../staff/staff.model';

async function resolveCurrentStaffProfileId(req: AuthenticatedRequest) {
  const staff = await StaffProfileModel.findOne({
    userId: req.user._id,
    restaurantId: req.restaurantId,
    branchId: req.branchId,
  })
    .select('_id')
    .lean();

  if (!staff?._id) {
    throw new AppError('Staff profile not found for current user', 404);
  }

  return new Types.ObjectId(staff._id);
}

async function assertOwnLeaveAccess(req: AuthenticatedRequest, leave: ILeaveRequest) {
  if (req.user.role === 'admin' || req.user.role === 'manager') return;

  const currentStaffProfileId = await resolveCurrentStaffProfileId(req);
  if (leave.staffProfileId?._id.toString() !== currentStaffProfileId.toString()) {
    throw new AppError('You can only manage your own leave request', 403);
  }
}

const isManagerOrAdmin = (req: AuthenticatedRequest) =>
  req.user.role === 'admin' || req.user.role === 'manager';

export const createLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  const parsed = createLeaveSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(parsed.error.issues.map(issue => issue.message).join('. '), 400);
  const validated = parsed.data;
  const targetStaffProfileId = isManagerOrAdmin(req) && validated.staffProfileId
    ? new Types.ObjectId(validated.staffProfileId) : await resolveCurrentStaffProfileId(req);
  if (validated.staffProfileId && !targetStaffProfileId.equals(validated.staffProfileId))
    throw new AppError('You can only request leave for yourself.', 403);

  const leave = await leaveService.createLeaveRequest(
    targetStaffProfileId,
    validated.leaveType,
    validated.dateFrom,
    validated.dateTo,
    validated.reason,
    req.restaurantId,
    req.branchId,
    validated.isPaid,
  );

  await AuditLogModel.create({
    action: 'LEAVE_CREATED',
    performedBy: req.user._id,
    restaurantId: req.restaurantId,
    branch: req.branchId,
    resourceType: 'LEAVE',
    resourceId: leave._id,
    details: {
      leaveType: leave.leaveType,
      totalDays: leave.totalDays,
      dateFrom: leave.dateFrom,
      dateTo: leave.dateTo,
      isPaid: leave.isPaid,
    },
  });

  res.status(201).json(new ApiResponse('Leave request submitted successfully', leave));
});

export const getLeaveById = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  const { id } = leaveIdParamSchema.parse(req.params);
  const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);

  await assertOwnLeaveAccess(req, leave);

  res.json(new ApiResponse('Leave request retrieved', leave));
});

export const listLeaveRequests = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  const validated = leaveListQuerySchema.parse(req.query);

  const startDate = validated.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const endDate = validated.endDate || new Date();

  if (!isManagerOrAdmin(req)) {
    const staffProfileId = await resolveCurrentStaffProfileId(req);

    const result = await leaveService.getStaffLeaveHistory(
      staffProfileId,
      startDate,
      endDate,
      req.restaurantId,
      req.branchId,
      {
        page: validated.page,
        limit: validated.limit,
        sortBy: validated.sortBy,
        sortOrder: validated.sortOrder,
        status: validated.status,
      },
    );

    return res.json(new ApiResponse('Staff leave history retrieved', result));
  }

  if (validated.staffProfileId) {
    const result = await leaveService.getStaffLeaveHistory(
      validated.staffProfileId,
      startDate,
      endDate,
      req.restaurantId,
      req.branchId,
      {
        page: validated.page,
        limit: validated.limit,
        sortBy: validated.sortBy,
        sortOrder: validated.sortOrder,
        status: validated.status,
      },
    );

    return res.json(new ApiResponse('Staff leave history retrieved', result));
  }

  const result = await leaveService.getLeaves(req.restaurantId, req.branchId, {
    status: validated.status,
    page: validated.page,
    limit: validated.limit,
    sortBy: validated.sortBy,
    sortOrder: validated.sortOrder,
    search: validated.search,
  });

  return res.json(new ApiResponse('Leave requests retrieved', result));
});

export const approveLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  if (!isManagerOrAdmin(req)) {
    throw new AppError('Only admin and manager can approve leave', 403);
  }

  const { id } = leaveIdParamSchema.parse(req.params);
  const { isPaid } = reviewLeaveSchema.partial().parse(req.body || {});

  const leave = await leaveService.approveLeave(
    id,
    req.restaurantId,
    req.branchId,
    req.user._id,
    isPaid,
  );

  if (!leave) throw new AppError('Leave request not found', 404);

  await AuditLogModel.create({
    action: 'LEAVE_APPROVED',
    performedBy: req.user._id,
    restaurantId: req.restaurantId,
    branch: req.branchId,
    resourceType: 'LEAVE',
    resourceId: leave._id,
    details: {
      staffProfileId: leave.staffProfileId,
      leaveType: leave.leaveType,
      totalDays: leave.totalDays,
      isPaid: leave.isPaid,
    },
  });

  res.json(new ApiResponse('Leave request approved', leave));
});

export const rejectLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  if (!isManagerOrAdmin(req)) {
    throw new AppError('Only admin and manager can reject leave', 403);
  }

  const { id } = leaveIdParamSchema.parse(req.params);
  const { rejectionReason } = reviewLeaveSchema.parse(req.body);

  if (!rejectionReason) {
    throw new AppError('Rejection reason is required', 400);
  }

  const leave = await leaveService.rejectLeave(
    id,
    req.restaurantId,
    req.branchId,
    req.user._id,
    rejectionReason,
  );

  if (!leave) throw new AppError('Leave request not found', 404);

  await AuditLogModel.create({
    action: 'LEAVE_REJECTED',
    performedBy: req.user._id,
    restaurantId: req.restaurantId,
    branch: req.branchId,
    resourceType: 'LEAVE',
    resourceId: leave._id,
    details: {
      rejectionReason: leave.rejectionReason,
    },
  });

  res.json(new ApiResponse('Leave request rejected', leave));
});

export const cancelLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  const { id } = leaveIdParamSchema.parse(req.params);
  const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);
  await assertOwnLeaveAccess(req, leave);

  const cancelled = await leaveService.cancelLeave(id, req.restaurantId, req.branchId);

  if (!cancelled) throw new AppError('Leave request not found', 404);

  await AuditLogModel.create({
    action: 'LEAVE_CANCELLED',
    performedBy: req.user._id,
    restaurantId: req.restaurantId,
    branch: req.branchId,
    resourceType: 'LEAVE',
    resourceId: leave._id,
    details: { message: 'Leave request cancelled' },
  });

  res.json(new ApiResponse('Leave request cancelled', cancelled));
});

export const updateLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  const { id } = leaveIdParamSchema.parse(req.params);
  const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);
  await assertOwnLeaveAccess(req, leave);

  const parsed = createLeaveSchema.omit({ staffProfileId: true }).partial().safeParse(req.body);
  if (!parsed.success) throw new AppError(parsed.error.issues.map(issue => issue.message).join('. '), 400);
  const updateData = parsed.data;

  const leaveUpdated = await leaveService.updateLeaveRequest(id, req.restaurantId, req.branchId, {
    ...updateData,
    dateFrom: updateData.dateFrom || undefined,
    dateTo: updateData.dateTo || undefined,
  });

  if (!leaveUpdated) throw new AppError('Leave request not found', 404);

  await AuditLogModel.create({
    action: 'LEAVE_UPDATED',
    performedBy: req.user._id,
    restaurantId: req.restaurantId,
    branch: req.branchId,
    resourceType: 'LEAVE',
    resourceId: leaveUpdated._id,
    details: updateData,
  });

  res.json(new ApiResponse('Leave request updated', leaveUpdated));
});

export const deleteLeaveRequest = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  const { id } = leaveIdParamSchema.parse(req.params);
  const leave = await leaveService.getLeaveById(id, req.restaurantId, req.branchId);
  await assertOwnLeaveAccess(req, leave);

  if (!await leaveService.deleteLeaveRequest(id, req.restaurantId, req.branchId)) throw new AppError('Leave is no longer pending.', 409);

  await AuditLogModel.create({
    action: 'LEAVE_DELETED',
    performedBy: req.user._id,
    restaurantId: req.restaurantId,
    branch: req.branchId,
    resourceType: 'LEAVE',
    resourceId: id,
    details: { message: 'Leave request deleted' },
  });

  res.json(new ApiResponse('Leave request deleted'));
});

export const getLeaveStats = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  if (!isManagerOrAdmin(req)) {
    throw new AppError('Only admin and manager can view branch leave statistics', 403);
  }

  const stats = await leaveService.getLeaveStats(req.restaurantId, req.branchId);
  res.json(new ApiResponse('Leave statistics retrieved', stats));
});

export const getUsedLeaveDays = asyncHandler<AuthenticatedRequest>(async (req, res) => {
  if (!req.branchId) throw new AppError('Branch context is required', 400);

  const { staffProfileId, year, month, leaveType } = req.query;

  if (!staffProfileId || !year || !month) {
    throw new AppError('staffProfileId, year, and month query parameters are required', 400);
  }

  if (!isManagerOrAdmin(req)) {
    const currentStaffProfileId = await resolveCurrentStaffProfileId(req);
    if (currentStaffProfileId.toString() !== String(staffProfileId)) {
      throw new AppError('You can only view your own leave balance', 403);
    }
  }

  const startDate = new Date(parseInt(year as string), parseInt(month as string) - 1, 1);
  const endDate = new Date(parseInt(year as string), parseInt(month as string), 0);

  const totalDays = await leaveService.getTotalLeaveDays(
    staffProfileId as string,
    startDate,
    endDate,
    req.restaurantId,
    req.branchId,
    (leaveType as any) || undefined,
  );

  res.json(
    new ApiResponse('Leave days calculated', {
      staffProfileId,
      year,
      month,
      leaveType: leaveType || 'all',
      totalDaysUsed: totalDays,
    }),
  );
});