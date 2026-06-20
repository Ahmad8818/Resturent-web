// import { Response, NextFunction } from 'express';
// import { Types } from 'mongoose';
// import { attendanceService } from './attendance.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import { asyncHandler } from '../../utils/asyncHandler';
// import { AuthenticatedRequest } from '../../types/requests';
// import { attendanceListQuerySchema, createAttendanceSchema, markCheckInSchema, markCheckOutSchema, attendanceIdParamSchema } from './attendance.schema';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * ATTENDANCE CONTROLLER - HTTP Request Handlers
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Handles HTTP requests for attendance management endpoints.
//  * - All handlers use asyncHandler for error handling
//  * - All handlers use req.restaurantId, req.branchId for context
//  * - All mutations logged to AuditLog
//  */

// /**
//  * Create attendance record
//  * POST /api/attendance
//  */
// export const createAttendance = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         // Validate input
//         const validated = createAttendanceSchema.parse(req.body);

//         const attendance = await attendanceService.createAttendance(
//             {
//                 ...validated,
//                 staffProfileId: new Types.ObjectId(validated.staffProfileId),
//                 userId: validated.userId ? new Types.ObjectId(validated.userId) : req.user._id,
//             },
//             req.restaurantId,
//             req.branchId
//         );

//         // Audit log
//         await AuditLogModel.create({
//             action: 'ATTENDANCE_CREATE',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'ATTENDANCE',
//             resourceId: attendance._id,
//             details: {
//                 staffProfileId: validated.staffProfileId,
//                 date: validated.date,
//                 status: validated.status,
//             },
//         });

//         res.status(201).json(
//             new ApiResponse('Attendance created successfully', attendance)
//         );
//     }
// );

// /**
//  * Get attendance by ID
//  * GET /api/attendance/:id
//  */
// export const getAttendanceById = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = attendanceIdParamSchema.parse(req.params);

//         const attendance = await attendanceService.getAttendanceById(
//             id,
//             req.restaurantId,
//             req.branchId
//         );

//         res.json(new ApiResponse('Attendance retrieved', attendance));
//     }
// );

// /**
//  * Get attendance list with filters
//  * GET /api/attendance
//  */
// export const listAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const validated = attendanceListQuerySchema.parse(req.query);

//     if (validated.staffProfileId) {
//       const startDate =
//         validated.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
//       const endDate = validated.endDate || new Date();

//       const result = await attendanceService.getStaffAttendance(
//         validated.staffProfileId,
//         startDate,
//         endDate,
//         req.restaurantId,
//         req.branchId,
//         {
//           page: validated.page,
//           limit: validated.limit,
//           sortBy: validated.sortBy,
//           sortOrder: validated.sortOrder,
//         },
//       );

//       return res.json(new ApiResponse('Staff attendance retrieved', result));
//     }

//     if (validated.date) {
//       const result = await attendanceService.getDailyAttendance(
//         validated.date,
//         req.restaurantId,
//         req.branchId,
//         {
//           page: validated.page,
//           limit: validated.limit,
//         },
//       );

//       return res.json(new ApiResponse('Daily attendance retrieved', result));
//     }

//     throw new AppError('Either staffProfileId or date query parameter is required', 400);
//   },
// );

// /**
//  * Mark check-in
//  * POST /api/attendance/:id/check-in
//  */
// export const markCheckIn = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = attendanceIdParamSchema.parse(req.params);
//         const validated = markCheckInSchema.parse(req.body);

//         const attendance = await attendanceService.markCheckIn(
//             id,
//             req.restaurantId,
//             req.branchId,
//             validated.checkInTime
//         );

//         // Audit log
//         await AuditLogModel.create({
//             action: 'ATTENDANCE_CHECK_IN',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'ATTENDANCE',
//             resourceId: attendance._id,
//             details: {
//                 checkInTime: validated.checkInTime,
//                 isManual: validated.isManual || false,
//             },
//         });

//         res.json(new ApiResponse('Check-in recorded', attendance));
//     }
// );

// /**
//  * Mark check-out
//  * POST /api/attendance/:id/check-out
//  */
// export const markCheckOut = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = attendanceIdParamSchema.parse(req.params);
//         const validated = markCheckOutSchema.parse(req.body);

//         const attendance = await attendanceService.markCheckOut(
//             id,
//             req.restaurantId,
//             req.branchId,
//             validated.checkOutTime
//         );

//         // Audit log
//         await AuditLogModel.create({
//             action: 'ATTENDANCE_CHECK_OUT',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'ATTENDANCE',
//             resourceId: attendance._id,
//             details: {
//                 checkOutTime: validated.checkOutTime,
//                 workingHours: attendance.workingHours,
//             },
//         });

//         res.json(new ApiResponse('Check-out recorded', attendance));
//     }
// );

// /**
//  * Manually record attendance
//  * POST /api/attendance/manual
//  */
// export const recordManualAttendance = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         // Manager or admin only
//         if (req.user.role !== 'manager' && req.user.role !== 'admin') {
//             throw new AppError('Only managers and admins can record manual attendance', 403);
//         }

//         const validated = createAttendanceSchema.parse(req.body);

//         const attendance = await attendanceService.recordManualAttendance(
//             new Types.ObjectId(validated.staffProfileId),
//             validated.userId ? new Types.ObjectId(validated.userId) : req.user._id,
//             validated.date,
//             validated.status || 'absent',
//             req.restaurantId,
//             req.branchId,
//             req.user._id,
//             validated.notes
//         );

//         // Audit log
//         await AuditLogModel.create({
//             action: 'ATTENDANCE_MANUAL_RECORD',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'ATTENDANCE',
//             resourceId: attendance._id,
//             details: {
//                 staffProfileId: validated.staffProfileId,
//                 status: attendance.status,
//                 date: attendance.date,
//             },
//         });

//         res.status(201).json(
//             new ApiResponse('Manual attendance recorded', attendance)
//         );
//     }
// );

// /**
//  * Update attendance
//  * PATCH /api/attendance/:id
//  */
// export const updateAttendance = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = attendanceIdParamSchema.parse(req.params);
//         const updateData = createAttendanceSchema.partial().parse(req.body);

//         const convertedUpdateData: any = { ...updateData };
//         if (updateData.staffProfileId) {
//             convertedUpdateData.staffProfileId = new Types.ObjectId(updateData.staffProfileId);
//         }
//         if (updateData.userId) {
//             convertedUpdateData.userId = new Types.ObjectId(updateData.userId);
//         }

//         const attendance = await attendanceService.updateAttendance(
//             id,
//             convertedUpdateData,
//             req.restaurantId,
//             req.branchId
//         );

//         // Audit log
//         await AuditLogModel.create({
//             action: 'ATTENDANCE_UPDATE',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'ATTENDANCE',
//             resourceId: attendance._id,
//             details: updateData,
//         });

//         res.json(new ApiResponse('Attendance updated', attendance));
//     }
// );

// /**
//  * Delete attendance
//  * DELETE /api/attendance/:id
//  */
// export const deleteAttendance = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { id } = attendanceIdParamSchema.parse(req.params);

//         await attendanceService.deleteAttendance(id, req.restaurantId, req.branchId);

//         // Audit log
//         await AuditLogModel.create({
//             action: 'ATTENDANCE_DELETE',
//             performedBy: req.user._id,
//             branch: req.branchId,
//             resourceType: 'ATTENDANCE',
//             resourceId: id,
//             details: { message: 'Attendance record deleted' },
//         });

//         res.json(new ApiResponse('Attendance deleted'));
//     }
// );

// /**
//  * Get attendance statistics for branch
//  * GET /api/attendance/stats/by-date
//  */
// export const getAttendanceStats = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { date } = req.query;

//         if (!date) {
//             throw new AppError('Date query parameter is required', 400);
//         }

//         const stats = await attendanceService.getAttendanceStats(
//             new Date(date as string),
//             req.restaurantId,
//             req.branchId
//         );

//         res.json(new ApiResponse('Attendance statistics', { date, stats }));
//     }
// );

// /**
//  * Get monthly attendance report for staff
//  * GET /api/attendance/reports/monthly
//  */
// export const getMonthlyReport = asyncHandler<AuthenticatedRequest>(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         if (!req.branchId) {
//             throw new AppError('Branch context is required', 400);
//         }

//         const { staffProfileId, year, month } = req.query;

//         if (!staffProfileId || !year || !month) {
//             throw new AppError(
//                 'staffProfileId, year, and month query parameters are required',
//                 400
//             );
//         }

//         const report = await attendanceService.getMonthlyReport(
//             staffProfileId as string,
//             parseInt(year as string),
//             parseInt(month as string),
//             req.restaurantId,
//             req.branchId
//         );

//         res.json(new ApiResponse('Monthly attendance report', report));
//     }
// );



// import { Response, NextFunction } from 'express';
// import { Types } from 'mongoose';
// import { attendanceService } from './attendance.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import { asyncHandler } from '../../utils/asyncHandler';
// import { AuthenticatedRequest } from '../../types/requests';
// import {
//   attendanceListQuerySchema,
//   createAttendanceSchema,
//   markCheckInSchema,
//   markCheckOutSchema,
//   attendanceIdParamSchema,
// } from './attendance.schema';

// function normalizeDateOnly(date: Date) {
//   const d = new Date(date);
//   d.setUTCHours(0, 0, 0, 0);
//   return d;
// }

// export const createAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const validated = createAttendanceSchema.parse(req.body);

//     const attendance = await attendanceService.createAttendance(
//       {
//         ...validated,
//         staffProfileId: new Types.ObjectId(validated.staffProfileId),
//         userId: validated.userId ? new Types.ObjectId(validated.userId) : req.user._id,
//       },
//       req.restaurantId,
//       req.branchId,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_CREATE',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: {
//         staffProfileId: validated.staffProfileId,
//         date: validated.date,
//         status: attendance.status,
//       },
//     });

//     res.status(201).json(new ApiResponse('Attendance created successfully', attendance));
//   },
// );

// export const getAttendanceById = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);

//     const attendance = await attendanceService.getAttendanceById(
//       id,
//       req.restaurantId,
//       req.branchId,
//     );

//     res.json(new ApiResponse('Attendance retrieved', attendance));
//   },
// );

// export const listAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     // const validated = attendanceListQuerySchema.parse(req.query);
//     const validated = attendanceListQuerySchema.parse({
//   ...req.query,
//   branchId:req.branchId?.toString(),
// });

//     if (validated.staffProfileId) {
//       const startDate =
//         validated.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
//       const endDate = validated.endDate || new Date();

//       const result = await attendanceService.getStaffAttendance(
//         validated.staffProfileId,
//         startDate,
//         endDate,
//         req.restaurantId,
//         req.branchId,
//         {
//           page: validated.page,
//           limit: validated.limit,
//           sortBy: validated.sortBy,
//           sortOrder: validated.sortOrder,
//         },
//       );

//       return res.json(new ApiResponse('Staff attendance retrieved', result));
//     }

//     if (validated.date) {
//       const result = await attendanceService.getDailyAttendance(
//         normalizeDateOnly(validated.date),
//         req.restaurantId,
//         req.branchId,
//         {
//           page: validated.page,
//           limit: validated.limit,
//         },
//       );

//       return res.json(new ApiResponse('Daily attendance retrieved', result));
//     }

//     throw new AppError('Either staffProfileId or date query parameter is required', 400);
//   },
// );

// export const markCheckIn = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);
//     const validated = markCheckInSchema.parse(req.body);

//     const attendance = await attendanceService.markCheckIn(
//       id,
//       req.restaurantId,
//       req.branchId,
//       validated.checkInTime,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_CHECK_IN',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: {
//         checkInTime: validated.checkInTime,
//         isManual: validated.isManual || false,
//       },
//     });

//     res.json(new ApiResponse('Check-in recorded', attendance));
//   },
// );

// export const markCheckOut = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);
//     const validated = markCheckOutSchema.parse(req.body);

//     const attendance = await attendanceService.markCheckOut(
//       id,
//       req.restaurantId,
//       req.branchId,
//       validated.checkOutTime,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_CHECK_OUT',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: {
//         checkOutTime: validated.checkOutTime,
//         workingHours: attendance.workingHours,
//       },
//     });

//     res.json(new ApiResponse('Check-out recorded', attendance));
//   },
// );

// export const recordManualAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     if (req.user.role !== 'manager' && req.user.role !== 'admin') {
//       throw new AppError('Only managers and admins can record manual attendance', 403);
//     }

//     const validated = createAttendanceSchema.parse(req.body);

//     const attendance = await attendanceService.recordManualAttendance(
//       new Types.ObjectId(validated.staffProfileId),
//       validated.userId ? new Types.ObjectId(validated.userId) : req.user._id,
//       validated.date,
//       validated.status || 'absent',
//       req.restaurantId,
//       req.branchId,
//       req.user._id,
//       validated.notes,
//       validated.checkIn,
//       validated.checkOut,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_MANUAL_RECORD',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: {
//         staffProfileId: validated.staffProfileId,
//         status: attendance.status,
//         date: attendance.date,
//       },
//     });

//     res.status(201).json(new ApiResponse('Manual attendance recorded', attendance));
//   },
// );

// export const updateAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);
//     const updateData = createAttendanceSchema.partial().parse(req.body);

//     const convertedUpdateData: any = { ...updateData };
//     if (updateData.staffProfileId) {
//       convertedUpdateData.staffProfileId = new Types.ObjectId(updateData.staffProfileId);
//     }
//     if (updateData.userId) {
//       convertedUpdateData.userId = new Types.ObjectId(updateData.userId);
//     }

//     const attendance = await attendanceService.updateAttendance(
//       id,
//       convertedUpdateData,
//       req.restaurantId,
//       req.branchId,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_UPDATE',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: updateData,
//     });

//     res.json(new ApiResponse('Attendance updated', attendance));
//   },
// );

// export const deleteAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);

//     await attendanceService.deleteAttendance(id, req.restaurantId, req.branchId);

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_DELETE',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: id,
//       details: { message: 'Attendance record deleted' },
//     });

//     res.json(new ApiResponse('Attendance deleted'));
//   },
// );

// export const getAttendanceStats = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { date } = req.query;

//     if (!date) {
//       throw new AppError('Date query parameter is required', 400);
//     }

//     const stats = await attendanceService.getAttendanceStats(
//       new Date(date as string),
//       req.restaurantId,
//       req.branchId,
//     );

//     res.json(new ApiResponse('Attendance statistics', { date, stats }));
//   },
// );

// export const getMonthlyReport = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { staffProfileId, year, month } = req.query;

//     if (!staffProfileId || !year || !month) {
//       throw new AppError('staffProfileId, year, and month query parameters are required', 400);
//     }

//     const report = await attendanceService.getMonthlyReport(
//       staffProfileId as string,
//       parseInt(year as string),
//       parseInt(month as string),
//       req.restaurantId,
//       req.branchId,
//     );

//     res.json(new ApiResponse('Monthly attendance report', report));
//   },
// );



// import { Response } from 'express';
// import { Types } from 'mongoose';
// import { attendanceService } from './attendance.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import { asyncHandler } from '../../utils/asyncHandler';
// import { AuthenticatedRequest } from '../../types/requests';
// import {
//   attendanceListQuerySchema,
//   createAttendanceSchema,
//   markCheckInSchema,
//   markCheckOutSchema,
//   attendanceIdParamSchema,
//   attendanceContextQuerySchema,
// } from './attendance.schema';

// export const createAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const validated = createAttendanceSchema.parse(req.body);

//     const attendance = await attendanceService.createAttendance(
//       {
//         ...validated,
//         staffProfileId: new Types.ObjectId(validated.staffProfileId),
//         userId: validated.userId ? new Types.ObjectId(validated.userId) : req.user._id,
//         shiftId: validated.shiftId ? new Types.ObjectId(validated.shiftId) : undefined,
//       },
//       req.restaurantId,
//       req.branchId,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_CREATE',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: {
//         staffProfileId: validated.staffProfileId,
//         date: validated.date,
//         status: attendance.status,
//       },
//     });

//     res.status(201).json(new ApiResponse('Attendance created successfully', attendance));
//   },
// );

// export const getAttendanceById = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);

//     const attendance = await attendanceService.getAttendanceById(
//       id,
//       req.restaurantId,
//       req.branchId,
//     );

//     res.json(
//       new ApiResponse('Attendance retrieved', {
//         attendance,
//         uiState: attendanceService.getUiState(attendance),
//       }),
//     );
//   },
// );

// export const getAttendanceContext = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const validated = attendanceContextQuerySchema.parse(req.query);
//     const date = validated.date || new Date();

//     const context = await attendanceService.getAttendanceContextForStaff(
//       validated.staffProfileId,
//       date,
//       req.restaurantId,
//       req.branchId,
//     );

//     res.json(
//       new ApiResponse('Attendance context retrieved', context),
//     );
//   },
// );

// export const listAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const validated = attendanceListQuerySchema.parse({
//       ...req.query,
//       branchId: req.branchId?.toString(),
//     });

//     if (validated.staffProfileId) {
//       const startDate =
//         validated.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
//       const endDate = validated.endDate || new Date();

//       const result = await attendanceService.getStaffAttendance(
//         validated.staffProfileId,
//         startDate,
//         endDate,
//         req.restaurantId,
//         req.branchId,
//         {
//           page: validated.page,
//           limit: validated.limit,
//           sortBy: validated.sortBy,
//           sortOrder: validated.sortOrder,
//         },
//       );

//       return res.json(new ApiResponse('Staff attendance retrieved', result));
//     }

//     if (validated.date) {
//       const result = await attendanceService.getDailyAttendance(
//         validated.date,
//         req.restaurantId,
//         req.branchId,
//         {
//           page: validated.page,
//           limit: validated.limit,
//         },
//       );

//       return res.json(new ApiResponse('Daily attendance retrieved', result));
//     }

//     throw new AppError('Either staffProfileId or date query parameter is required', 400);
//   },
// );

// export const markCheckIn = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);
//     const validated = markCheckInSchema.parse(req.body);

//     const attendance = await attendanceService.markCheckIn(
//       id,
//       req.restaurantId,
//       req.branchId,
//       validated.checkInTime,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_CHECK_IN',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: {
//         checkInTime: validated.checkInTime,
//         isManual: validated.isManual || false,
//       },
//     });

//     res.json(new ApiResponse('Check-in recorded', attendance));
//   },
// );

// export const markCheckOut = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);
//     const validated = markCheckOutSchema.parse(req.body);

//     const attendance = await attendanceService.markCheckOut(
//       id,
//       req.restaurantId,
//       req.branchId,
//       validated.checkOutTime,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_CHECK_OUT',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: {
//         checkOutTime: validated.checkOutTime,
//         workingHours: attendance.workingHours,
//       },
//     });

//     res.json(new ApiResponse('Check-out recorded', attendance));
//   },
// );

// export const recordManualAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     if (req.user.role !== 'manager' && req.user.role !== 'admin') {
//       throw new AppError('Only managers and admins can record manual attendance', 403);
//     }

//     const validated = createAttendanceSchema.parse(req.body);

//     const attendance = await attendanceService.recordManualAttendance(
//       new Types.ObjectId(validated.staffProfileId),
//       validated.userId ? new Types.ObjectId(validated.userId) : req.user._id,
//       validated.date,
//       validated.status || 'absent',
//       req.restaurantId,
//       req.branchId,
//       req.user._id,
//       validated.notes,
//       validated.checkIn,
//       validated.checkOut,
//       validated.shiftId ? new Types.ObjectId(validated.shiftId) : undefined,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_MANUAL_RECORD',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: {
//         staffProfileId: validated.staffProfileId,
//         status: attendance.status,
//         date: attendance.date,
//       },
//     });

//     res.status(201).json(new ApiResponse('Manual attendance recorded', attendance));
//   },
// );

// export const updateAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);
//     const updateData = createAttendanceSchema.partial().parse(req.body);

//     const convertedUpdateData: any = { ...updateData };
//     if (updateData.staffProfileId) {
//       convertedUpdateData.staffProfileId = new Types.ObjectId(updateData.staffProfileId);
//     }
//     if (updateData.userId) {
//       convertedUpdateData.userId = new Types.ObjectId(updateData.userId);
//     }
//     if (updateData.shiftId) {
//       convertedUpdateData.shiftId = new Types.ObjectId(updateData.shiftId);
//     }

//     const attendance = await attendanceService.updateAttendance(
//       id,
//       convertedUpdateData,
//       req.restaurantId,
//       req.branchId,
//     );

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_UPDATE',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: attendance._id,
//       details: updateData,
//     });

//     res.json(new ApiResponse('Attendance updated', attendance));
//   },
// );

// export const deleteAttendance = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { id } = attendanceIdParamSchema.parse(req.params);

//     await attendanceService.deleteAttendance(id, req.restaurantId, req.branchId);

//     await AuditLogModel.create({
//       action: 'ATTENDANCE_DELETE',
//       performedBy: req.user._id,
//       branch: req.branchId,
//       resourceType: 'ATTENDANCE',
//       resourceId: id,
//       details: { message: 'Attendance record deleted' },
//     });

//     res.json(new ApiResponse('Attendance deleted'));
//   },
// );

// export const getAttendanceStats = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { date } = req.query;

//     if (!date) {
//       throw new AppError('Date query parameter is required', 400);
//     }

//     const stats = await attendanceService.getAttendanceStats(
//       new Date(date as string),
//       req.restaurantId,
//       req.branchId,
//     );

//     res.json(new ApiResponse('Attendance statistics', { date, stats }));
//   },
// );

// export const getMonthlyReport = asyncHandler<AuthenticatedRequest>(
//   async (req: AuthenticatedRequest, res: Response) => {
//     if (!req.branchId) {
//       throw new AppError('Branch context is required', 400);
//     }

//     const { staffProfileId, year, month } = req.query;

//     if (!staffProfileId || !year || !month) {
//       throw new AppError('staffProfileId, year, and month query parameters are required', 400);
//     }

//     const report = await attendanceService.getMonthlyReport(
//       staffProfileId as string,
//       parseInt(year as string),
//       parseInt(month as string),
//       req.restaurantId,
//       req.branchId,
//     );

//     res.json(new ApiResponse('Monthly attendance report', report));
//   },
// );



import { Response } from 'express';
import { Types } from 'mongoose';
import { attendanceService } from './attendance.service';
import { ApiResponse } from '../../utils/ApiResponse';
import AppError from '../../utils/AppError';
import AuditLogModel from '../../models/AuditLog';
import { asyncHandler } from '../../utils/asyncHandler';
import { AuthenticatedRequest } from '../../types/requests';
import {
  attendanceListQuerySchema,
  createAttendanceSchema,
  markCheckInSchema,
  markCheckOutSchema,
  attendanceIdParamSchema,
  attendanceContextQuerySchema,
} from './attendance.schema';

export const createAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const validated = createAttendanceSchema.parse(req.body);

    const attendance = await attendanceService.createAttendance(
      {
        ...validated,
        staffProfileId: new Types.ObjectId(validated.staffProfileId),
        userId: validated.userId ? new Types.ObjectId(validated.userId) : req.user._id,
        shiftId: validated.shiftId ? new Types.ObjectId(validated.shiftId) : undefined,
      },
      req.restaurantId,
      req.branchId,
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_CREATE',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: {
        staffProfileId: validated.staffProfileId,
        date: validated.date,
        status: attendance.status,
      },
    });

    res.status(201).json(new ApiResponse('Attendance created successfully', attendance));
  },
);

export const getAttendanceById = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);

    const attendance = await attendanceService.getAttendanceById(
      id,
      req.restaurantId,
      req.branchId,
    );

    res.json(
      new ApiResponse('Attendance retrieved', {
        attendance,
        uiState: attendanceService.getUiState(attendance),
      }),
    );
  },
);

export const getAttendanceContext = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const validated = attendanceContextQuerySchema.parse(req.query);
    const date = validated.date || new Date();

    const context = await attendanceService.getAttendanceContextForStaff(
      validated.staffProfileId,
      date,
      req.restaurantId,
      req.branchId,
    );

    res.json(new ApiResponse('Attendance context retrieved', context));
  },
);

export const listAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const validated = attendanceListQuerySchema.parse({
      ...req.query,
      branchId: req.branchId?.toString(),
    });

    if (validated.staffProfileId) {
      const startDate =
        validated.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const endDate = validated.endDate || new Date();

      const result = await attendanceService.getStaffAttendance(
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
        },
      );

      return res.json(new ApiResponse('Staff attendance retrieved', result));
    }

    if (validated.date) {
      const result = await attendanceService.getDailyAttendance(
        validated.date,
        req.restaurantId,
        req.branchId,
        {
          page: validated.page,
          limit: validated.limit,
        },
      );

      return res.json(new ApiResponse('Daily attendance retrieved', result));
    }

    throw new AppError('Either staffProfileId or date query parameter is required', 400);
  },
);

export const markCheckIn = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);
    const validated = markCheckInSchema.parse(req.body);

    const attendance = await attendanceService.markCheckIn(
      id,
      req.restaurantId,
      req.branchId,
      validated.checkInTime,
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_CHECK_IN',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: {
        checkInTime: validated.checkInTime,
        isManual: validated.isManual || false,
      },
    });

    res.json(new ApiResponse('Check-in recorded', attendance));
  },
);

export const markCheckOut = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);
    const validated = markCheckOutSchema.parse(req.body);

    const attendance = await attendanceService.markCheckOut(
      id,
      req.restaurantId,
      req.branchId,
      validated.checkOutTime,
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_CHECK_OUT',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: {
        checkOutTime: validated.checkOutTime,
        workingHours: attendance.workingHours,
      },
    });

    res.json(new ApiResponse('Check-out recorded', attendance));
  },
);

export const recordManualAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    if (req.user.role !== 'manager' && req.user.role !== 'admin') {
      throw new AppError('Only managers and admins can record manual attendance', 403);
    }

    const validated = createAttendanceSchema.parse(req.body);

    const attendance = await attendanceService.recordManualAttendance(
      new Types.ObjectId(validated.staffProfileId),
      validated.userId ? new Types.ObjectId(validated.userId) : req.user._id,
      validated.date,
      validated.status || 'absent',
      req.restaurantId,
      req.branchId,
      req.user._id,
      validated.notes,
      validated.checkIn,
      validated.checkOut,
      validated.shiftId ? new Types.ObjectId(validated.shiftId) : undefined,
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_MANUAL_RECORD',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: {
        staffProfileId: validated.staffProfileId,
        status: attendance.status,
        date: attendance.date,
      },
    });

    res.status(201).json(new ApiResponse('Manual attendance recorded', attendance));
  },
);

export const updateAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);
    const updateData = createAttendanceSchema.partial().parse(req.body);

    const convertedUpdateData: any = { ...updateData };
    if (updateData.staffProfileId) {
      convertedUpdateData.staffProfileId = new Types.ObjectId(updateData.staffProfileId);
    }
    if (updateData.userId) {
      convertedUpdateData.userId = new Types.ObjectId(updateData.userId);
    }
    if (updateData.shiftId) {
      convertedUpdateData.shiftId = new Types.ObjectId(updateData.shiftId);
    }

    const attendance = await attendanceService.updateAttendance(
      id,
      convertedUpdateData,
      req.restaurantId,
      req.branchId,
    );

    await AuditLogModel.create({
      action: 'ATTENDANCE_UPDATE',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: attendance._id,
      details: updateData,
    });

    res.json(new ApiResponse('Attendance updated', attendance));
  },
);

export const deleteAttendance = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { id } = attendanceIdParamSchema.parse(req.params);

    await attendanceService.deleteAttendance(id, req.restaurantId, req.branchId);

    await AuditLogModel.create({
      action: 'ATTENDANCE_DELETE',
      performedBy: req.user._id,
      branch: req.branchId,
      resourceType: 'ATTENDANCE',
      resourceId: id,
      details: { message: 'Attendance record deleted' },
    });

    res.json(new ApiResponse('Attendance deleted'));
  },
);

export const getAttendanceStats = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { date } = req.query;

    if (!date) {
      throw new AppError('Date query parameter is required', 400);
    }

    const stats = await attendanceService.getAttendanceStats(
      new Date(date as string),
      req.restaurantId,
      req.branchId,
    );

    res.json(new ApiResponse('Attendance statistics', { date, stats }));
  },
);

export const getMonthlyReport = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.branchId) {
      throw new AppError('Branch context is required', 400);
    }

    const { staffProfileId, year, month } = req.query;

    if (!staffProfileId || !year || !month) {
      throw new AppError('staffProfileId, year, and month query parameters are required', 400);
    }

    const report = await attendanceService.getMonthlyReport(
      staffProfileId as string,
      parseInt(year as string),
      parseInt(month as string),
      req.restaurantId,
      req.branchId,
    );

    res.json(new ApiResponse('Monthly attendance report', report));
  },
);