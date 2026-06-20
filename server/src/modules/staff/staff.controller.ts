// import { Response, NextFunction } from 'express';
// import { staffService } from './staff.service';
// import { shiftService } from '../shift/shift.service';
// import { payrollService } from '../payroll/payroll.service';
// import { leaveService } from '../leave/leave.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import UserModel from '../../models/User';
// import { filterStaffResponse, filterStaffResponseArray } from '../../utils/responseFilter';
// import { AuthenticatedRequest } from '../../types/requests';
// import asyncHandler from '../../utils/asyncHandler';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * STAFF CONTROLLER - Request Handlers
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Handles HTTP requests for staff management.
//  * - Request validation & parsing
//  * - Calls service layer for business logic
//  * - Response formatting & filtering
//  * - Audit logging
//  * 
//  * KEY FEATURES:
//  * ✅ Admin can create managers
//  * ✅ Managers and admins can create staff
//  * ✅ Auto-integrates with shift, payroll, leave on staff creation
//  * ✅ All requests properly pass restaurantId + branchId context
//  * ✅ Async error handling with asyncHandler
//  * ✅ Standardized API responses
//  * ✅ Permission-based response filtering
//  * ✅ Comprehensive audit logging
//  */

// /**
//  * POST /api/staff
//  * Create new staff profile or manager
//  * 
//  * Admin Only: Create managers (position="manager")
//  * Admin/Manager: Create staff members
//  */
// export const createStaff = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const user = req.user;
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;

//         if (!restaurantId) {
//             return next(new AppError('Restaurant context is required', 400));
//         }

//         if (!branchId) {
//             return next(new AppError('Branch context is required to create staff', 400));
//         }

//         // ─── MANAGER CREATION (Admin Only) ───────────────────────────────────
//         if (req.body.position?.toLowerCase() === 'manager') {
//             // Only admin can create managers
//             if (user.role !== 'admin') {
//                 return next(new AppError('Only administrators can create managers', 403));
//             }

//             const {
//                 name,
//                 email,
//                 phone,
//                 branchId: managerBranchId,
//                 managerScope = 'branch',
//                 permissions = [],
//             } = req.body;

//             // Validate required fields
//             if (!name || !email) {
//                 return next(new AppError('Name and email required for manager creation', 400));
//             }

//             // Generate temporary password
//             const tempPassword =
//                 Math.random().toString(36).slice(2, 10) +
//                 Math.random().toString(36).slice(2, 4);

//             // Create manager as User with role='manager'
//             const newManager = await UserModel.create({
//                 name,
//                 email,
//                 phone: phone || '',
//                 password: tempPassword,
//                 role: 'manager',
//                 restaurantId,
//                 branchId: managerBranchId || branchId,
//                 managerScope,
//                 permissions,
//                 status: 'Active',
//             });

//             // Audit Log
//             await AuditLogModel.create({
//                 action: 'MANAGER_CREATED',
//                 performedBy: user._id,
//                 branch: managerBranchId || branchId,
//                 resourceType: 'USER',
//                 resourceId: newManager._id,
//                 details: {
//                     message: `Manager account created: ${name} (${managerScope} scope)`,
//                     email,
//                     managerScope,
//                 },
//             });

//             return res.status(201).json(
//                 new ApiResponse('Manager created successfully', {
//                     _id: newManager._id,
//                     name: newManager.name,
//                     email: newManager.email,
//                     role: newManager.role,
//                     managerScope: newManager.managerScope,
//                     branchId: newManager.branchId,
//                     temporaryPassword: tempPassword,
//                     permissions: newManager.permissions,
//                 })
//             );
//         }

//         // ─── STAFF PROFILE CREATION (Admin/Manager) ──────────────────────────
//         // Create main staff profile
//         const staffData = {
//             ...req.body,
//         };

//         const staff = await staffService.createStaffProfile(
//             staffData,
//             user._id.toString(),
//             restaurantId,
//             branchId
//         );

//         // ─── AUTO-INTEGRATE WITH SHIFT SYSTEM ────────────────────────────────
//         try {
//             // Get available shifts for this branch
//             const shifts = await shiftService.listShifts(
//                 restaurantId,
//                 branchId,
//                 { limit: 100 }
//             );

//             if (shifts.data && shifts.data.length > 0) {
//                 // Assign first active shift to new staff
//                 const activeShift = shifts.data.find((s: any) => s.isActive);
//                 if (activeShift) {
//                     await shiftService.assignShift(
//                         staff._id,
//                         activeShift._id,
//                         restaurantId,
//                         branchId,
//                         new Date(),
//                         undefined,
//                         user._id.toString()
//                     );
//                 }
//             }
//         } catch (err) {
//             // Log shift integration error but don't fail staff creation
//             console.warn('Shift integration failed:', err);
//         }

//         // ─── AUTO-INTEGRATE WITH PAYROLL SYSTEM ────────────────────────────
//         try {
//             // Create salary profile for new staff
//             const baseAmount = req.body.baseSalary || req.body.baseAmount || 0;
//             await payrollService.createSalaryProfile(
//                 {
//                     salaryType: 'monthly',
//                     baseAmount,
//                     standardHoursPerDay: 8,
//                     paymentMethod: 'bank_transfer',
//                     isActive: true,
//                 },
//                 restaurantId,
//                 branchId,
//                 staff._id,
//                 user._id,
//                 user._id.toString()
//             );
//         } catch (err) {
//             // Log payroll integration error but don't fail staff creation
//             console.warn('Payroll integration failed:', err);
//         }

//         // ─── AUTO-INTEGRATE WITH LEAVE SYSTEM ────────────────────────────────
//         try {
//             // Auto-create leave entitlements for common leave types
//             const leaveTypes = ['Sick Leave', 'Casual Leave', 'Annual Leave'];
//             const leaveBalances = {
//                 'Sick Leave': 12,
//                 'Casual Leave': 12,
//                 'Annual Leave': 20,
//             };

//             // Note: This is a placeholder - implement based on your leave system
//             // You may need to create leave balance records or entitlements
//             console.info(`Leave entitlements initialized for staff: ${staff.employeeCode}`);
//         } catch (err) {
//             console.warn('Leave integration failed:', err);
//         }

//         // Audit Log
//         await AuditLogModel.create({
//             action: 'STAFF_CREATED',
//             performedBy: user._id,
//             branch: branchId,
//             resourceType: 'STAFF',
//             resourceId: staff._id,
//             details: {
//                 message: `Staff profile created: ${staff.name} (${staff.employeeCode})`,
//                 staffType: staff.staffType,
//                 employmentType: staff.employmentType,
//                 integrations: {
//                     shift: 'Assigned to available shift',
//                     payroll: 'Salary profile created',
//                     leave: 'Leave entitlements initialized',
//                 },
//             },
//         });

//         res.status(201).json(
//             new ApiResponse('Staff created successfully with all integrations', staff)
//         );
//     }
// );

// /**
//  * GET /api/staff
//  * List staff with optional filtering
//  */
// export const getStaff = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;
//         const page = parseInt((req.query.page as string) || '1');
//         const limit = parseInt((req.query.limit as string) || '20');

//         // Build filters from query
//         const filters: any = {};

//         if (req.query.staffType) {
//             filters.staffType = Array.isArray(req.query.staffType) 
//                 ? req.query.staffType[0] 
//                 : (req.query.staffType as string);
//         }

//         if (req.query.status) {
//             filters.status = Array.isArray(req.query.status) 
//                 ? req.query.status[0] 
//                 : (req.query.status as string);
//         }

//         if (req.query.employmentType) {
//             filters.employmentType = Array.isArray(req.query.employmentType) 
//                 ? req.query.employmentType[0] 
//                 : (req.query.employmentType as string);
//         }

//         if (req.query.roleId) {
//             filters.roleId = Array.isArray(req.query.roleId) 
//                 ? req.query.roleId[0] 
//                 : (req.query.roleId as string);
//         }

//         if (req.query.search) {
//             filters.search = Array.isArray(req.query.search) 
//                 ? req.query.search[0] 
//                 : (req.query.search as string);
//         }

//         if (!branchId) {
//             return next(new AppError('Branch context is required', 400));
//         }

//         // Get filtered staff
//         const result = await staffService.getStaffWithFilters(
//             restaurantId,
//             branchId,
//             filters,
//             { page, limit }
//         );

//         // Also fetch managers (User records with role='manager') if admin
//         let combinedData = result.data;

//         if (req.user.role === 'admin') {
//             const managerFilter: any = {
//                 restaurantId,
//                 role: 'manager',
//             };

//             if (branchId) {
//                 managerFilter.branchId = branchId;
//             }

//             const managers = await UserModel.find(managerFilter)
//                 .select('_id name email phone status role managerScope branchId permissions')
//                 .skip((page - 1) * limit)
//                 .limit(limit)
//                 .sort({ createdAt: -1 });

//             combinedData = [
//                 ...result.data.map((s: any) => ({
//                     ...(s.toObject ? s.toObject() : s),
//                     isManager: false,
//                 })),
//                 ...managers.map((m: any) => ({
//                     _id: m._id,
//                     name: m.name,
//                     email: m.email,
//                     phone: m.phone,
//                     status: m.status,
//                     role: m.role,
//                     branchId: m.branchId,
//                     isManager: true,
//                 })),
//             ];
//         }

//         // Filter sensitive fields based on permissions
//         const filteredStaff = filterStaffResponseArray(combinedData, req.user);

//         res.status(200).json(
//             new ApiResponse('Staff retrieved successfully', {
//                 staff: filteredStaff,
//                 pagination: result.pagination,
//             })
//         );
//     }
// );

// /**
//  * GET /api/staff/:id
//  * Get single staff by ID
//  */
// export const getStaffById = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;
//         const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//         if (!staffId) {
//             return next(new AppError('Staff ID is required', 400));
//         }

//         if (!branchId) {
//             return next(new AppError('Branch context is required', 400));
//         }

//         const staff = await staffService.getStaffById(
//             staffId,
//             restaurantId,
//             branchId
//         );

//         // Filter sensitive fields based on permissions
//         const filteredStaff = filterStaffResponse(staff, req.user);

//         res.status(200).json(
//             new ApiResponse('Staff retrieved successfully', filteredStaff)
//         );
//     }
// );

// /**
//  * PATCH /api/staff/:id
//  * Update staff profile
//  */
// export const updateStaff = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;
//         const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
//         const updatedBy = req.user._id.toString();

//         if (!staffId) {
//             return next(new AppError('Staff ID is required', 400));
//         }

//         if (!branchId) {
//             return next(new AppError('Branch context is required', 400));
//         }

//         // Get old staff for audit
//         const oldStaff = await staffService.getStaffById(
//             staffId,
//             restaurantId,
//             branchId
//         );

//         // Update staff
//         const staff = await staffService.updateStaffProfile(
//             staffId,
//             req.body,
//             updatedBy,
//             restaurantId,
//             branchId
//         );

//         // Audit Log
//         await AuditLogModel.create({
//             action: 'STAFF_UPDATED',
//             performedBy: req.user._id,
//             branch: branchId,
//             resourceType: 'STAFF',
//             resourceId: staff._id,
//             details: {
//                 message: `Staff profile updated`,
//                 oldValue: { status: oldStaff.status, roleId: oldStaff.roleId },
//                 newValue: { status: staff.status, roleId: staff.roleId },
//             },
//         });

//         res.status(200).json(
//             new ApiResponse('Staff updated successfully', staff)
//         );
//     }
// );

// /**
//  * DELETE /api/staff/:id
//  * Delete (soft delete) staff profile
//  */
// export const deleteStaff = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;
//         const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
//         const deletedBy = req.user._id.toString();

//         if (!staffId) {
//             return next(new AppError('Staff ID is required', 400));
//         }

//         if (!branchId) {
//             return next(new AppError('Branch context is required', 400));
//         }

//         // Get staff before deletion
//         const staff = await staffService.getStaffById(
//             staffId,
//             restaurantId,
//             branchId
//         );

//         // Delete staff
//         const deleted = await staffService.deleteStaff(
//             staffId,
//             restaurantId,
//             branchId,
//             deletedBy
//         );

//         if (!deleted) {
//             return next(new AppError('Failed to delete staff', 500));
//         }

//         // Audit Log
//         await AuditLogModel.create({
//             action: 'STAFF_DELETED',
//             performedBy: req.user._id,
//             branch: branchId,
//             resourceType: 'STAFF',
//             resourceId: staff._id,
//             details: {
//                 message: `Staff profile deleted: ${staff.name} (${staff.employeeCode})`,
//                 staffData: staff,
//             },
//         });

//         res.status(200).json(
//             new ApiResponse('Staff deleted successfully', null)
//         );
//     }
// );

// /**
//  * POST /api/staff/:id/documents
//  * Add document to staff profile
//  */
// export const addDocument = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;
//         const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//         if (!staffId) {
//             return next(new AppError('Staff ID is required', 400));
//         }

//         if (!branchId) {
//             return next(new AppError('Branch context is required', 400));
//         }

//         const staff = await staffService.addDocument(
//             staffId,
//             req.body,
//             restaurantId,
//             branchId
//         );

//         // Audit Log
//         await AuditLogModel.create({
//             action: 'DOCUMENT_ADDED',
//             performedBy: req.user._id,
//             branch: branchId,
//             resourceType: 'STAFF',
//             resourceId: staff._id,
//             details: {
//                 message: `Document added to staff: ${req.body.type}`,
//             },
//         });

//         res.status(200).json(
//             new ApiResponse('Document added successfully', staff)
//         );
//     }
// );

// /**
//  * PATCH /api/staff/:id/documents/:docId/verify
//  * Verify staff document
//  */
// export const verifyDocument = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;
//         const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
//         const docId = Array.isArray(req.params.docId) ? req.params.docId[0] : req.params.docId;
//         const { isVerified, notes } = req.body;
//         const verifiedBy = req.user._id.toString();

//         if (!staffId || !docId) {
//             return next(
//                 new AppError('Staff ID and document ID are required', 400)
//             );
//         }

//         if (!branchId) {
//             return next(new AppError('Branch context is required', 400));
//         }

//         const staff = await staffService.verifyDocument(
//             staffId,
//             docId,
//             isVerified,
//             verifiedBy,
//             restaurantId,
//             branchId,
//             notes
//         );

//         // Audit Log
//         await AuditLogModel.create({
//             action: 'DOCUMENT_VERIFIED',
//             performedBy: req.user._id,
//             branch: branchId,
//             resourceType: 'STAFF',
//             resourceId: staff._id,
//             details: {
//                 message: `Document ${docId} verification set to ${isVerified}`,
//             },
//         });

//         res.status(200).json(
//             new ApiResponse('Document verification updated', staff)
//         );
//     }
// );

// /**
//  * GET /api/staff/manager/dashboard
//  * Manager dashboard - stats and quick info
//  * Only accessible to managers
//  */
// export const getManagerDashboard = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const user = req.user;
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;

//         // Only managers can access their own dashboard
//         if (user.role !== 'manager' && user.role !== 'admin') {
//             return next(new AppError('Only managers can access dashboard', 403));
//         }

//         if (!branchId) {
//             return next(new AppError('Branch context is required', 400));
//         }

//         try {
//             // Get staff statistics
//             const stats = await staffService.getStaffCountByStatus(restaurantId, branchId);
//             const activeCount = await staffService.getActiveStaffCount(restaurantId, branchId);

//             res.status(200).json(
//                 new ApiResponse('Manager dashboard retrieved', {
//                     branch: branchId,
//                     stats: {
//                         byStatus: stats,
//                         activeCount,
//                     },
//                     permissions: user.permissions || [],
//                     managerScope: user.managerScope,
//                 })
//             );
//         } catch (err) {
//             return next(new AppError('Failed to retrieve dashboard', 500));
//         }
//     }
// );

// /**
//  * GET /api/staff/manager/my-staff
//  * Get staff managed by this manager
//  * For branch-scoped managers, returns only their branch staff
//  * For restaurant-scoped managers, returns all staff in restaurant
//  */
// export const getManagerStaff = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const user = req.user;
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;
//         const page = parseInt((req.query.page as string) || '1');
//         const limit = parseInt((req.query.limit as string) || '20');

//         // Only managers can view their staff
//         if (user.role !== 'manager' && user.role !== 'admin') {
//             return next(new AppError('Only managers can view their staff', 403));
//         }

//         if (!restaurantId) {
//             return next(new AppError('Restaurant context is required', 400));
//         }

//         try {
//             // Build filters from query
//             const filters: any = {};

//             if (req.query.staffType) {
//                 filters.staffType = Array.isArray(req.query.staffType) 
//                     ? req.query.staffType[0] 
//                     : (req.query.staffType as string);
//             }

//             if (req.query.status) {
//                 filters.status = Array.isArray(req.query.status) 
//                     ? req.query.status[0] 
//                     : (req.query.status as string);
//             }

//             if (req.query.search) {
//                 filters.search = Array.isArray(req.query.search) 
//                     ? req.query.search[0] 
//                     : (req.query.search as string);
//             }

//             // Determine which branch to query
//             const queryBranchId = user.managerScope === 'branch' ? user.branchId : branchId;

//             if (!queryBranchId) {
//                 return next(new AppError('Branch context is required', 400));
//             }

//             // Get staff for this branch/manager
//             const result = await staffService.getStaffWithFilters(
//                 restaurantId,
//                 queryBranchId.toString(),
//                 filters,
//                 { page, limit }
//             );

//             // Filter sensitive fields based on permissions
//             const filteredStaff = filterStaffResponseArray(result.data, user);

//             res.status(200).json(
//                 new ApiResponse('Manager staff retrieved successfully', {
//                     staff: filteredStaff,
//                     pagination: result.pagination,
//                     branchId: queryBranchId,
//                 })
//             );
//         } catch (err) {
//             return next(new AppError('Failed to retrieve staff', 500));
//         }
//     }
// );

// /**
//  * GET /api/staff/stats/by-status
//  * Get staff count by status
//  */
// export const getStaffStats = asyncHandler(
//     async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//         const restaurantId = req.restaurantId;
//         const branchId = req.branchId;

//         if (!branchId) {
//             return next(new AppError('Branch context is required', 400));
//         }

//         const stats = await staffService.getStaffCountByStatus(restaurantId, branchId);
//         const activeCount = await staffService.getActiveStaffCount(restaurantId, branchId);

//         res.status(200).json(
//             new ApiResponse('Staff statistics retrieved', {
//                 byStatus: stats,
//                 activeCount,
//             })
//         );
//     }
// );


// import { Response, NextFunction } from 'express';
// import { staffService } from './staff.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import { filterStaffResponse, filterStaffResponseArray } from '../../utils/responseFilter';
// import { AuthenticatedRequest } from '../../types/requests';
// import asyncHandler from '../../utils/asyncHandler';
// import {
//   createStaffSchema,
//   updateStaffSchema,
//   formatValidationError,
// } from './staff.schema';

// function normalizeStaffObject(staff: any) {
//   const obj = staff?.toObject ? staff.toObject() : staff;
//   const user = obj?.userId && typeof obj.userId === 'object' ? obj.userId : null;

//   return {
//     ...obj,
//     name: user?.name ?? obj.name,
//     email: user?.email ?? obj.email,
//     phone: user?.phone ?? obj.phone,
//     role: user?.role ?? obj.staffType,
//     avatar: user?.avatar ?? obj.avatar,
//     userId: user || obj.userId,
//   };
// }

// function parseCreatePayload(body: any) {
//   const normalized = {
//     ...body,
//     staffType: body.staffType || body.position,
//   };

//   const parsed = createStaffSchema.safeParse(normalized);
//   if (!parsed.success) {
//     const errors = formatValidationError(parsed.error);
//     throw new AppError(Object.values(errors)[0] || 'Invalid staff payload', 400);
//   }

//   return parsed.data;
// }

// function parseUpdatePayload(body: any) {
//   const normalized = {
//     ...body,
//     staffType: body.staffType || body.position,
//   };

//   const parsed = updateStaffSchema.safeParse(normalized);
//   if (!parsed.success) {
//     const errors = formatValidationError(parsed.error);
//     throw new AppError(Object.values(errors)[0] || 'Invalid update payload', 400);
//   }

//   return parsed.data;
// }

// export const createStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const user = req.user;
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId;

//     if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required to create staff', 400));

//     if (user.role !== 'admin' && user.role !== 'manager') {
//       return next(new AppError('Only admin or manager can create staff', 403));
//     }

//     const payload = parseCreatePayload(req.body);
//     const requestedType = payload.staffType || 'other';

//     if (user.role === 'admin' && requestedType !== 'manager') {
//       return next(new AppError('Admin can create manager only', 403));
//     }

//     if (user.role !== 'admin' && requestedType === 'manager') {
//       return next(new AppError('Only admin can create manager', 403));
//     }

//     const managerScope = req.body.managerScope === 'restaurant' ? 'restaurant' : 'branch';

//     try {
//       const created = await staffService.createUserAndStaff(
//         {
//           ...payload,
//           managerScope,
//         },
//         user._id.toString(),
//         restaurantId,
//         branchId,
//         requestedType,
//         managerScope,
//       );

//       await AuditLogModel.create({
//         action: requestedType === 'manager' ? 'MANAGER_CREATED' : 'STAFF_CREATED',
//         performedBy: user._id,
//         branch: branchId,
//         resourceType: 'STAFF',
//         resourceId: created.staff._id,
//        details: {
//  message:
//  requestedType === 'manager'
//  ? `Manager created: ${created.user.name}`
//  : `Staff created: ${created.user.name}`,
// }
//       });

//       return res.status(201).json(
//         new ApiResponse('Staff created successfully', {
//           user: {
//             _id: created.user._id,
//             name: created.user.name,
//             email: created.user.email,
//             role: created.user.role,
//             branchId: created.user.branchId,
//             restaurantId: created.user.restaurantId,
//           },
//           staff: normalizeStaffObject(created.staff),
//           temporaryPassword: created.tempPassword,
//         }),
//       );
//     } catch (error: any) {
//       if (error?.code === 11000) {
//         return next(new AppError('Email or employee code already exists', 409));
//       }
//       return next(error);
//     }
//   },
// );

// export const getStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId;
//     const page = parseInt((req.query.page as string) || '1');
//     const limit = parseInt((req.query.limit as string) || '20');
//     const sortBy = (req.query.sortBy as string) || 'createdAt';
//     const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const filters: any = {};

//     if (req.query.staffType) {
//       filters.staffType = Array.isArray(req.query.staffType)
//         ? req.query.staffType[0]
//         : (req.query.staffType as string);
//     }

//     if (req.query.status) {
//       filters.status = Array.isArray(req.query.status)
//         ? req.query.status[0]
//         : (req.query.status as string);
//     }

//     if (req.query.employmentType) {
//       filters.employmentType = Array.isArray(req.query.employmentType)
//         ? req.query.employmentType[0]
//         : (req.query.employmentType as string);
//     }

//     if (req.query.roleId) {
//       filters.roleId = Array.isArray(req.query.roleId)
//         ? req.query.roleId[0]
//         : (req.query.roleId as string);
//     }

//     if (req.query.search) {
//       filters.search = Array.isArray(req.query.search)
//         ? req.query.search[0]
//         : (req.query.search as string);
//     }

//     const result = await staffService.getStaffWithFilters(
//       restaurantId,
//       branchId as string,
//       filters,
//       { page, limit, sortBy, sortOrder },
//     );

//     const normalized = result.data.map(normalizeStaffObject);
//     const filteredStaff = filterStaffResponseArray(normalized, req.user);

//     res.status(200).json(
//       new ApiResponse('Staff retrieved successfully', {
//         staff: filteredStaff,
//         pagination: result.pagination,
//       }),
//     );
//   },
// );

// export const getStaffById = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//     if (!staffId) return next(new AppError('Staff ID is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const staff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
//     const filteredStaff = filterStaffResponse(normalizeStaffObject(staff), req.user);

//     res.status(200).json(new ApiResponse('Staff retrieved successfully', filteredStaff));
//   },
// );

// export const updateStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//     if (!staffId) return next(new AppError('Staff ID is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const oldStaff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
//     const updateData = parseUpdatePayload(req.body);

//     const staff = await staffService.updateStaffProfile(
//       staffId,
//       updateData,
//       req.user._id.toString(),
//       restaurantId,
//       branchId as string,
//     );

//     await AuditLogModel.create({
//       action: 'STAFF_UPDATED',
//       performedBy: req.user._id,
//       branch: branchId,
//       resourceType: 'STAFF',
//       resourceId: staff._id,
//       details: {
//         message: 'Staff profile updated',
//         oldValue: {
//           status: oldStaff.status,
//           roleId: oldStaff.roleId,
//           staffType: oldStaff.staffType,
//         },
//         newValue: {
//           status: staff.status,
//           roleId: staff.roleId,
//           staffType: staff.staffType,
//         },
//       },
//     });

//     res.status(200).json(
//       new ApiResponse('Staff updated successfully', normalizeStaffObject(staff)),
//     );
//   },
// );

// export const deleteStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//     if (!staffId) return next(new AppError('Staff ID is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const staff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
//     const deleted = await staffService.deleteStaff(staffId, restaurantId, branchId as string);

//     if (!deleted) return next(new AppError('Failed to delete staff', 500));

//     await AuditLogModel.create({
//       action: 'STAFF_DELETED',
//       performedBy: req.user._id,
//       branch: branchId,
//       resourceType: 'STAFF',
//       resourceId: staff._id,
//       details: {
//         message: `Staff profile deleted: ${staff.userId} (${staff.staffType})`,
//       },
//     });

//     res.status(200).json(new ApiResponse('Staff deleted successfully', null));
//   },
// );

// export const addDocument = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//     if (!staffId) return next(new AppError('Staff ID is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const staff = await staffService.addDocument(
//       staffId,
//       req.body,
//       restaurantId,
//       branchId as string,
//     );

//     await AuditLogModel.create({
//       action: 'DOCUMENT_ADDED',
//       performedBy: req.user._id,
//       branch: branchId,
//       resourceType: 'STAFF',
//       resourceId: staff._id,
//       details: { message: `Document added: ${req.body.type}` },
//     });

//     res.status(200).json(new ApiResponse('Document added successfully', normalizeStaffObject(staff)));
//   },
// );

// export const verifyDocument = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
//     const docId = Array.isArray(req.params.docId) ? req.params.docId[0] : req.params.docId;
//     const { isVerified, notes } = req.body;

//     if (!staffId || !docId) {
//       return next(new AppError('Staff ID and document ID are required', 400));
//     }

//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const staff = await staffService.verifyDocument(
//       staffId,
//       docId,
//       isVerified,
//       req.user._id.toString(),
//       restaurantId,
//       branchId as string,
//       notes,
//     );

//     await AuditLogModel.create({
//       action: 'DOCUMENT_VERIFIED',
//       performedBy: req.user._id,
//       branch: branchId,
//       resourceType: 'STAFF',
//       resourceId: staff._id,
//       details: {
//         message: `Document ${docId} verification set to ${isVerified}`,
//       },
//     });

//     res.status(200).json(
//       new ApiResponse('Document verification updated', normalizeStaffObject(staff)),
//     );
//   },
// );

// export const getManagerDashboard = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const user = req.user;
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId;

//     if (user.role !== 'manager' && user.role !== 'admin') {
//       return next(new AppError('Only managers can access dashboard', 403));
//     }

//     if (!restaurantId) return next(new AppError('Restaurant context is required', 400));

//     try {
//       const stats = await staffService.getStaffCountByStatus(
//         restaurantId,
//         branchId as string | undefined,
//       );
//       const activeCount = await staffService.getActiveStaffCount(
//         restaurantId,
//         branchId as string | undefined,
//       );

//       res.status(200).json(
//         new ApiResponse('Manager dashboard retrieved', {
//           branch: branchId || null,
//           stats: {
//             byStatus: stats,
//             activeCount,
//           },
//         }),
//       );
//     } catch {
//       return next(new AppError('Failed to retrieve dashboard', 500));
//     }
//   },
// );

// export const getManagerStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const user = req.user;
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId;
//     const page = parseInt((req.query.page as string) || '1');
//     const limit = parseInt((req.query.limit as string) || '20');
//     const sortBy = (req.query.sortBy as string) || 'createdAt';
//     const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

//     if (user.role !== 'manager' && user.role !== 'admin') {
//       return next(new AppError('Only managers can view their staff', 403));
//     }

//     if (!restaurantId) return next(new AppError('Restaurant context is required', 400));

//     const filters: any = {};

//     if (req.query.staffType) {
//       filters.staffType = Array.isArray(req.query.staffType)
//         ? req.query.staffType[0]
//         : (req.query.staffType as string);
//     }

//     if (req.query.status) {
//       filters.status = Array.isArray(req.query.status)
//         ? req.query.status[0]
//         : (req.query.status as string);
//     }

//     if (req.query.search) {
//       filters.search = Array.isArray(req.query.search)
//         ? req.query.search[0]
//         : (req.query.search as string);
//     }

//     const queryBranchId =
//       user.role === 'admin'
//         ? branchId
//         : user.role === 'manager'
//           ? user.branchId
//           : undefined;

//     const result = await staffService.getStaffWithFilters(
//       restaurantId,
//       queryBranchId as string,
//       filters,
//       { page, limit, sortBy, sortOrder },
//     );

//     const normalized = result.data.map(normalizeStaffObject);
//     const filteredStaff = filterStaffResponseArray(normalized, user);

//     res.status(200).json(
//       new ApiResponse('Manager staff retrieved successfully', {
//         staff: filteredStaff,
//         pagination: result.pagination,
//         branchId: queryBranchId || null,
//       }),
//     );
//   },
// );

// export const getStaffStats = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId;

//     if (!restaurantId) return next(new AppError('Restaurant context is required', 400));

//     const stats = await staffService.getStaffCountByStatus(
//       restaurantId,
//       branchId as string | undefined,
//     );
//     const activeCount = await staffService.getActiveStaffCount(
//       restaurantId,
//       branchId as string | undefined,
//     );

//     res.status(200).json(
//       new ApiResponse('Staff statistics retrieved', {
//         byStatus: stats,
//         activeCount,
//       }),
//     );
//   },
// );



// import { Response, NextFunction } from 'express';
// import { staffService } from './staff.service';
// import { ApiResponse } from '../../utils/ApiResponse';
// import AppError from '../../utils/AppError';
// import AuditLogModel from '../../models/AuditLog';
// import { filterStaffResponse, filterStaffResponseArray } from '../../utils/responseFilter';
// import { AuthenticatedRequest } from '../../types/requests';
// import asyncHandler from '../../utils/asyncHandler';
// import {
//   createStaffSchema,
//   updateStaffSchema,
//   formatValidationError,
// } from './staff.schema';

// function normalizeStaffObject(staff: any) {
//   const obj = staff?.toObject ? staff.toObject() : staff;
//   const user = obj?.userId && typeof obj.userId === 'object' ? obj.userId : null;

//   return {
//     ...obj,
//     name: user?.name ?? obj.name,
//     email: user?.email ?? obj.email,
//     phone: user?.phone ?? obj.phone,
//     role: user?.role ?? obj.role,
//     avatar: user?.avatar ?? obj.avatar,
//     userId: user || obj.userId,
//   };
// }

// function parseCreatePayload(body: any) {
//   const normalized = {
//     ...body,
//     role: body.role || body.staffType || body.position,
//   };

//   const parsed = createStaffSchema.safeParse(normalized);
//   if (!parsed.success) {
//     const errors = formatValidationError(parsed.error);
//     throw new AppError(Object.values(errors)[0] || 'Invalid staff payload', 400);
//   }

//   return parsed.data;
// }

// function parseUpdatePayload(body: any) {
//   const normalized = {
//     ...body,
//     role: body.role || body.staffType || body.position,
//   };

//   const parsed = updateStaffSchema.safeParse(normalized);
//   if (!parsed.success) {
//     const errors = formatValidationError(parsed.error);
//     throw new AppError(Object.values(errors)[0] || 'Invalid update payload', 400);
//   }

//   return parsed.data;
// }

// export const createStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const user = req.user;
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId;

//     if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required to create staff', 400));

//     if (user.role !== 'admin' && user.role !== 'manager') {
//       return next(new AppError('Only admin or manager can create staff', 403));
//     }

//     const payload = parseCreatePayload(req.body);
//     const requestedRole = payload.role || (payload as any).staffType || 'other';

//     if (user.role === 'admin' && requestedRole !== 'manager') {
//       return next(new AppError('Admin can create manager only', 403));
//     }

//     if (user.role === 'manager' && requestedRole === 'manager') {
//       return next(new AppError('Managers cannot create managers', 403));
//     }

//     const branchToUse =
//       user.role === 'manager'
//         ? user.branchId || branchId
//         : branchId;

//     try {
//       const created = await staffService.createUserAndStaff(
//         {
//           ...payload,
//           role: requestedRole,
//         },
//         user._id.toString(),
//         restaurantId,
//         branchToUse,
//       );

//       await AuditLogModel.create({
//         action: requestedRole === 'manager' ? 'MANAGER_CREATED' : 'STAFF_CREATED',
//         performedBy: user._id,
//         branch: branchToUse,
//         resourceType: 'STAFF',
//         resourceId: created.staff._id,
//         details: {
//           message:
//             requestedRole === 'manager'
//               ? `Manager created: ${created.user.name}`
//               : `Staff created: ${created.user.name}`,
//           role: requestedRole,
//         },
//       });

//       return res.status(201).json(
//         new ApiResponse('Staff created successfully', {
//           user: {
//             _id: created.user._id,
//             name: created.user.name,
//             email: created.user.email,
//             role: created.user.role,
//             branchId: created.user.branchId,
//             restaurantId: created.user.restaurantId,
//           },
//           staff: normalizeStaffObject(created.staff),
//           temporaryPassword: created.tempPassword,
//         }),
//       );
//     } catch (error: any) {
//       if (error?.code === 11000) {
//         return next(new AppError('Email or CNIC already exists', 409));
//       }
//       return next(error);
//     }
//   },
// );

// export const getStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId || req.user.branchId;
//     const page = parseInt((req.query.page as string) || '1');
//     const limit = parseInt((req.query.limit as string) || '20');
//     const sortBy = (req.query.sortBy as string) || 'createdAt';
//     const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const filters: any = {};

//     if (req.query.role) {
//       filters.role = Array.isArray(req.query.role)
//         ? req.query.role[0]
//         : (req.query.role as string);
//     }

//     if (req.query.status) {
//       filters.status = Array.isArray(req.query.status)
//         ? req.query.status[0]
//         : (req.query.status as string);
//     }

//     if (req.query.employmentType) {
//       filters.employmentType = Array.isArray(req.query.employmentType)
//         ? req.query.employmentType[0]
//         : (req.query.employmentType as string);
//     }

//     if (req.query.search) {
//       filters.search = Array.isArray(req.query.search)
//         ? req.query.search[0]
//         : (req.query.search as string);
//     }

//     const result = await staffService.getStaffWithFilters(
//       restaurantId,
//       branchId as string,
//       filters,
//       { page, limit, sortBy, sortOrder },
//     );

//     const normalized = result.data.map(normalizeStaffObject);
//     const filteredStaff = filterStaffResponseArray(normalized, req.user);

//     res.status(200).json(
//       new ApiResponse('Staff retrieved successfully', {
//         staff: filteredStaff,
//         pagination: result.pagination,
//       }),
//     );
//   },
// );

// export const getStaffById = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId || req.user.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//     if (!staffId) return next(new AppError('Staff ID is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const staff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
//     const filteredStaff = filterStaffResponse(normalizeStaffObject(staff), req.user);

//     res.status(200).json(new ApiResponse('Staff retrieved successfully', filteredStaff));
//   },
// );

// export const updateStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId || req.user.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//     if (!staffId) return next(new AppError('Staff ID is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const oldStaff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
//     const updateData = parseUpdatePayload(req.body);

//     const staff = await staffService.updateStaffProfile(
//       staffId,
//       updateData,
//       req.user._id.toString(),
//       restaurantId,
//       branchId as string,
//     );

//     await AuditLogModel.create({
//       action: 'STAFF_UPDATED',
//       performedBy: req.user._id,
//       branch: branchId,
//       resourceType: 'STAFF',
//       resourceId: staff._id,
//       details: {
//         message: 'Staff profile updated',
//         oldValue: {
//           status: oldStaff.status,
//           employmentType: oldStaff.employmentType,
//         },
//         newValue: {
//           status: staff.status,
//           employmentType: staff.employmentType,
//         },
//       },
//     });

//     res.status(200).json(
//       new ApiResponse('Staff updated successfully', normalizeStaffObject(staff)),
//     );
//   },
// );

// export const deleteStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId || req.user.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//     if (!staffId) return next(new AppError('Staff ID is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const staff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
//     const deleted = await staffService.deleteStaff(staffId, restaurantId, branchId as string);

//     if (!deleted) return next(new AppError('Failed to delete staff', 500));

//     await AuditLogModel.create({
//       action: 'STAFF_DELETED',
//       performedBy: req.user._id,
//       branch: branchId,
//       resourceType: 'STAFF',
//       resourceId: staff._id,
//       details: {
//         message: `Staff profile deleted: ${staff.userId} (${staff._id})`,
//       },
//     });

//     res.status(200).json(new ApiResponse('Staff deleted successfully', null));
//   },
// );

// export const addDocument = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId || req.user.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

//     if (!staffId) return next(new AppError('Staff ID is required', 400));
//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const staff = await staffService.addDocument(
//       staffId,
//       req.body,
//       restaurantId,
//       branchId as string,
//     );

//     await AuditLogModel.create({
//       action: 'DOCUMENT_ADDED',
//       performedBy: req.user._id,
//       branch: branchId,
//       resourceType: 'STAFF',
//       resourceId: staff._id,
//       details: { message: `Document added: ${req.body.type}` },
//     });

//     res.status(200).json(new ApiResponse('Document added successfully', normalizeStaffObject(staff)));
//   },
// );

// export const verifyDocument = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.body.branchId || req.user.branchId;
//     const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
//     const docId = Array.isArray(req.params.docId) ? req.params.docId[0] : req.params.docId;
//     const { isVerified, notes } = req.body;

//     if (!staffId || !docId) {
//       return next(new AppError('Staff ID and document ID are required', 400));
//     }

//     if (!branchId) return next(new AppError('Branch context is required', 400));

//     const staff = await staffService.verifyDocument(
//       staffId,
//       docId,
//       isVerified,
//       req.user._id.toString(),
//       restaurantId,
//       branchId as string,
//       notes,
//     );

//     await AuditLogModel.create({
//       action: 'DOCUMENT_VERIFIED',
//       performedBy: req.user._id,
//       branch: branchId,
//       resourceType: 'STAFF',
//       resourceId: staff._id,
//       details: {
//         message: `Document ${docId} verification set to ${isVerified}`,
//       },
//     });

//     res.status(200).json(
//       new ApiResponse('Document verification updated', normalizeStaffObject(staff)),
//     );
//   },
// );

// export const getManagerDashboard = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const user = req.user;
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId || req.user.branchId;

//     if (user.role !== 'manager' && user.role !== 'admin') {
//       return next(new AppError('Only managers can access dashboard', 403));
//     }

//     if (!restaurantId) return next(new AppError('Restaurant context is required', 400));

//     try {
//       const stats = await staffService.getStaffCountByStatus(
//         restaurantId,
//         branchId as string | undefined,
//       );
//       const activeCount = await staffService.getActiveStaffCount(
//         restaurantId,
//         branchId as string | undefined,
//       );

//       res.status(200).json(
//         new ApiResponse('Manager dashboard retrieved', {
//           branch: branchId || null,
//           stats: {
//             byStatus: stats,
//             activeCount,
//           },
//         }),
//       );
//     } catch {
//       return next(new AppError('Failed to retrieve dashboard', 500));
//     }
//   },
// );

// export const getManagerStaff = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const user = req.user;
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId || req.user.branchId;
//     const page = parseInt((req.query.page as string) || '1');
//     const limit = parseInt((req.query.limit as string) || '20');
//     const sortBy = (req.query.sortBy as string) || 'createdAt';
//     const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

//     if (user.role !== 'manager' && user.role !== 'admin') {
//       return next(new AppError('Only managers can view their staff', 403));
//     }

//     if (!restaurantId) return next(new AppError('Restaurant context is required', 400));

//     const filters: any = {};

//     if (req.query.role) {
//       filters.role = Array.isArray(req.query.role)
//         ? req.query.role[0]
//         : (req.query.role as string);
//     }

//     if (req.query.status) {
//       filters.status = Array.isArray(req.query.status)
//         ? req.query.status[0]
//         : (req.query.status as string);
//     }

//     if (req.query.search) {
//       filters.search = Array.isArray(req.query.search)
//         ? req.query.search[0]
//         : (req.query.search as string);
//     }

//     const queryBranchId = user.role === 'manager' ? user.branchId : branchId;

//     const result = await staffService.getStaffWithFilters(
//       restaurantId,
//       queryBranchId as string,
//       filters,
//       { page, limit, sortBy, sortOrder },
//     );

//     const normalized = result.data.map(normalizeStaffObject);
//     const filteredStaff = filterStaffResponseArray(normalized, user);

//     res.status(200).json(
//       new ApiResponse('Manager staff retrieved successfully', {
//         staff: filteredStaff,
//         pagination: result.pagination,
//         branchId: queryBranchId || null,
//       }),
//     );
//   },
// );

// export const getStaffStats = asyncHandler(
//   async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
//     const restaurantId = req.restaurantId;
//     const branchId = req.branchId || req.query.branchId || req.user.branchId;

//     if (!restaurantId) return next(new AppError('Restaurant context is required', 400));

//     const stats = await staffService.getStaffCountByStatus(
//       restaurantId,
//       branchId as string | undefined,
//     );
//     const activeCount = await staffService.getActiveStaffCount(
//       restaurantId,
//       branchId as string | undefined,
//     );

//     res.status(200).json(
//       new ApiResponse('Staff statistics retrieved', {
//         byStatus: stats,
//         activeCount,
//       }),
//     );
//   },
// );


import { Response, NextFunction } from 'express';
import { staffService } from './staff.service';
import { ApiResponse } from '../../utils/ApiResponse';
import AppError from '../../utils/AppError';
import AuditLogModel from '../../models/AuditLog';
import asyncHandler from '../../utils/asyncHandler';
import {
  createStaffSchema,
  updateStaffSchema,
  formatValidationError,
} from './staff.schema';
import { AuthenticatedRequest } from '../../types/requests';

function normalizeStaffObject(staff: any) {
  const obj = staff?.toObject ? staff.toObject() : staff;
  const user = obj?.userId && typeof obj.userId === 'object' ? obj.userId : null;

  return {
    ...obj,
    name: user?.name ?? obj.name,
    email: user?.email ?? obj.email,
    phone: user?.phone ?? obj.phone,
    role: user?.role ?? obj.role,
    avatar: user?.avatar ?? obj.avatar,
    userId: user || obj.userId,
  };
}

function parseCreatePayload(body: any) {
  const normalized = {
    ...body,
    role: body.role || body.staffType || body.position,
  };

  const parsed = createStaffSchema.safeParse(normalized);
  if (!parsed.success) {
    const errors = formatValidationError(parsed.error);
    throw new AppError(Object.values(errors)[0] || 'Invalid staff payload', 400);
  }

  return parsed.data;
}

function parseUpdatePayload(body: any) {
  const normalized = {
    ...body,
    role: body.role || body.staffType || body.position,
  };

  const parsed = updateStaffSchema.safeParse(normalized);
  if (!parsed.success) {
    const errors = formatValidationError(parsed.error);
    throw new AppError(Object.values(errors)[0] || 'Invalid update payload', 400);
  }

  return parsed.data;
}

export const createStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    const restaurantId = req.restaurantId;
    const branchId = req.branchId || req.body.branchId || user.branchId;

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required to create staff', 400));

    if (user.role !== 'admin' && user.role !== 'manager') {
      return next(new AppError('Only admin or manager can create staff', 403));
    }

    const payload = parseCreatePayload(req.body);
    const requestedRole = payload.role || 'other';

    if (user.role === 'admin' && requestedRole !== 'manager') {
      return next(new AppError('Admin can create manager only', 403));
    }

    if (user.role === 'manager' && requestedRole === 'manager') {
      return next(new AppError('Managers cannot create managers', 403));
    }

    const branchToUse = user.role === 'manager' ? user.branchId || branchId : branchId;

    try {
      const created = await staffService.createUserAndStaff(
        {
          ...payload,
          role: requestedRole,
        },
        user._id.toString(),
        restaurantId,
        branchToUse,
      );

      await AuditLogModel.create({
        action: requestedRole === 'manager' ? 'MANAGER_CREATED' : 'STAFF_CREATED',
        performedBy: user._id,
        branch: branchToUse,
        resourceType: 'STAFF',
        resourceId: created.staff._id,
        details: {
          message:
            requestedRole === 'manager'
              ? `Manager created: ${created.user.name}`
              : `Staff created: ${created.user.name}`,
          role: requestedRole,
        },
      });

      return res.status(201).json(
        new ApiResponse('Staff created successfully', {
          user: {
            _id: created.user._id,
            name: created.user.name,
            email: created.user.email,
            role: created.user.role,
            branchId: created.user.branchId,
            restaurantId: created.user.restaurantId,
          },
          staff: normalizeStaffObject(created.staff),
          temporaryPassword: created.tempPassword,
        }),
      );
    } catch (error: any) {
      if (error?.code === 11000) {
        return next(new AppError('Email or CNIC already exists', 409));
      }
      return next(error);
    }
  },
);

export const getStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    const restaurantId = req.restaurantId;

    const branchId =
      user.role === 'manager'
        ? user.branchId
        : req.branchId || req.query.branchId || user.branchId;

    const page = parseInt((req.query.page as string) || '1');
    const limit = parseInt((req.query.limit as string) || '20');
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const filters: any = {};

    if (req.query.role) {
      filters.role = Array.isArray(req.query.role)
        ? req.query.role[0]
        : (req.query.role as string);
    }

    if (req.query.status) {
      filters.status = Array.isArray(req.query.status)
        ? req.query.status[0]
        : (req.query.status as string);
    }

    if (req.query.employmentType) {
      filters.employmentType = Array.isArray(req.query.employmentType)
        ? req.query.employmentType[0]
        : (req.query.employmentType as string);
    }

    if (req.query.search) {
      filters.search = Array.isArray(req.query.search)
        ? req.query.search[0]
        : (req.query.search as string);
    }

    const result = await staffService.getStaffWithCurrentShift(
      restaurantId,
      branchId as string,
      filters,
      {
        page,
        limit,
        sortBy,
        sortOrder
      },
);

    const normalized = result.data.map(normalizeStaffObject);

    res.status(200).json(
      new ApiResponse('Staff retrieved successfully', {
        staff: normalized,
        pagination: result.pagination,
      }),
    );
  },
);

export const getStaffById = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.query.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!staffId) return next(new AppError('Staff ID is required', 400));
    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const staff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
    res.status(200).json(new ApiResponse('Staff retrieved successfully', normalizeStaffObject(staff)));
  },
);

export const updateStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.body.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!staffId) return next(new AppError('Staff ID is required', 400));
    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const oldStaff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
    const updateData = parseUpdatePayload(req.body);

    const staff = await staffService.updateStaffProfile(
      staffId,
      updateData,
      req.user._id.toString(),
      restaurantId,
      branchId as string,
    );

    await AuditLogModel.create({
      action: 'STAFF_UPDATED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'STAFF',
      resourceId: staff._id,
      details: {
        message: 'Staff profile updated',
        oldValue: {
          status: oldStaff.status,
          employmentType: oldStaff.employmentType,
          role: (oldStaff as any)?.userId?.role || null,
        },
        newValue: {
          status: staff.status,
          employmentType: staff.employmentType,
          role: (staff as any)?.userId?.role || null,
        },
      },
    });

    res.status(200).json(
      new ApiResponse('Staff updated successfully', normalizeStaffObject(staff)),
    );
  },
);

export const deleteStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.body.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!staffId) return next(new AppError('Staff ID is required', 400));
    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const staff = await staffService.getStaffById(staffId, restaurantId, branchId as string);
    const deleted = await staffService.deleteStaff(staffId, restaurantId, branchId as string);

    if (!deleted) return next(new AppError('Failed to delete staff', 500));

    await AuditLogModel.create({
      action: 'STAFF_DELETED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'STAFF',
      resourceId: staff._id,
      details: {
        message: `Staff profile deleted: ${staff._id}`,
      },
    });

    res.status(200).json(new ApiResponse('Staff deleted successfully', null));
  },
);

export const addDocument = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.body.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!staffId) return next(new AppError('Staff ID is required', 400));
    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const staff = await staffService.addDocument(
      staffId,
      req.body,
      restaurantId,
      branchId as string,
    );

    await AuditLogModel.create({
      action: 'DOCUMENT_ADDED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'STAFF',
      resourceId: staff._id,
      details: { message: `Document added: ${req.body.type}` },
    });

    res.status(200).json(new ApiResponse('Document added successfully', normalizeStaffObject(staff)));
  },
);

export const verifyDocument = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId =
      req.user.role === 'manager'
        ? req.user.branchId
        : req.branchId || req.body.branchId || req.user.branchId;

    const staffId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const docId = Array.isArray(req.params.docId) ? req.params.docId[0] : req.params.docId;
    const { isVerified, notes } = req.body;

    if (!staffId || !docId) {
      return next(new AppError('Staff ID and document ID are required', 400));
    }

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const staff = await staffService.verifyDocument(
      staffId,
      docId,
      isVerified,
      req.user._id.toString(),
      restaurantId,
      branchId as string,
      notes,
    );

    await AuditLogModel.create({
      action: 'DOCUMENT_VERIFIED',
      performedBy: req.user._id,
      branch: branchId,
      resourceType: 'STAFF',
      resourceId: staff._id,
      details: {
        message: `Document ${docId} verification set to ${isVerified}`,
      },
    });

    res.status(200).json(
      new ApiResponse('Document verification updated', normalizeStaffObject(staff)),
    );
  },
);

export const getManagerDashboard = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    const restaurantId = req.restaurantId;
    const branchId = user.role === 'manager' ? user.branchId : req.branchId || req.query.branchId;

    if (user.role !== 'manager' && user.role !== 'admin') {
      return next(new AppError('Only managers can access dashboard', 403));
    }

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const stats = await staffService.getStaffCountByStatus(restaurantId, branchId as string);
    const activeCount = await staffService.getActiveStaffCount(restaurantId, branchId as string);

    res.status(200).json(
      new ApiResponse('Manager dashboard retrieved', {
        branch: branchId,
        stats: {
          byStatus: stats,
          activeCount,
        },
      }),
    );
  },
);

export const getManagerStaff = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    const restaurantId = req.restaurantId;
    const branchId = user.role === 'manager' ? user.branchId : req.branchId || req.query.branchId;

    const page = parseInt((req.query.page as string) || '1');
    const limit = parseInt((req.query.limit as string) || '20');
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

    if (user.role !== 'manager' && user.role !== 'admin') {
      return next(new AppError('Only managers can view their staff', 403));
    }

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const filters: any = {};

    if (req.query.role) {
      filters.role = Array.isArray(req.query.role)
        ? req.query.role[0]
        : (req.query.role as string);
    }

    if (req.query.status) {
      filters.status = Array.isArray(req.query.status)
        ? req.query.status[0]
        : (req.query.status as string);
    }

    if (req.query.search) {
      filters.search = Array.isArray(req.query.search)
        ? req.query.search[0]
        : (req.query.search as string);
    }

    const result = await staffService.getStaffWithFilters(
      restaurantId,
      branchId as string,
      filters,
      { page, limit, sortBy, sortOrder },
    );

    const normalized = result.data.map(normalizeStaffObject);

    res.status(200).json(
      new ApiResponse('Manager staff retrieved successfully', {
        staff: normalized,
        pagination: result.pagination,
        branchId,
      }),
    );
  },
);

export const getStaffStats = asyncHandler(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const restaurantId = req.restaurantId;
    const branchId = req.user.role === 'manager' ? req.user.branchId : req.branchId || req.query.branchId;

    if (!restaurantId) return next(new AppError('Restaurant context is required', 400));
    if (!branchId) return next(new AppError('Branch context is required', 400));

    const stats = await staffService.getStaffCountByStatus(restaurantId, branchId as string);
    const activeCount = await staffService.getActiveStaffCount(restaurantId, branchId as string);

    res.status(200).json(
      new ApiResponse('Staff statistics retrieved', {
        byStatus: stats,
        activeCount,
      }),
    );
  },
);