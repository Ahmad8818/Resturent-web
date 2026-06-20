// import { Router } from 'express';
// import {
//     createAttendance,
//     getAttendanceById,
//     listAttendance,
//     markCheckIn,
//     markCheckOut,
//     recordManualAttendance,
//     updateAttendance,
//     deleteAttendance,
//     getAttendanceStats,
//     getMonthlyReport,
// } from './attendance.controller';
// import { authenticateAndAuthorize, requirePermission } from '../../middleware/authenticateAndAuthorize';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * ATTENDANCE ROUTES
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * All routes:
//  * 1. Use authenticateAndAuthorize middleware (ensures auth, sets req.user, req.restaurantId, req.branchId)
//  * 2. Handlers validate input with Zod schemas
//  * 3. All mutations logged to AuditLog
//  */

// const router = Router();

// // Apply authentication to all routes
// router.use(authenticateAndAuthorize);

// // ─── ATTENDANCE MANAGEMENT ────────────────────────────────────────────────────

// /**
//  * POST /api/attendance
//  * Create attendance record
//  */
// router.post('/', requirePermission('attendance.create'), createAttendance);

// /**
//  * GET /api/attendance
//  * List attendance with filters (by staff or by date)
//  */
// router.get('/', requirePermission('attendance.view'), listAttendance);

// /**
//  * GET /api/attendance/:id
//  * Get attendance by ID
//  */
// router.get('/:id', requirePermission('attendance.view'), getAttendanceById);

// /**
//  * PATCH /api/attendance/:id
//  * Update attendance
//  */
// router.patch('/:id', requirePermission('attendance.edit'), updateAttendance);

// /**
//  * DELETE /api/attendance/:id
//  * Delete attendance
//  */
// router.delete('/:id', requirePermission('attendance.delete'), deleteAttendance);

// // ─── CHECK-IN / CHECK-OUT ─────────────────────────────────────────────────────

// /**
//  * POST /api/attendance/:id/check-in
//  * Mark check-in
//  */
// router.post('/:id/check-in', requirePermission('attendance.check_in'), markCheckIn);

// /**
//  * POST /api/attendance/:id/check-out
//  * Mark check-out
//  */
// router.post('/:id/check-out', requirePermission('attendance.check_out'), markCheckOut);

// /**
//  * POST /api/attendance/manual
//  * Manually record attendance (manager/admin only)
//  */
// router.post('/manual/entry', recordManualAttendance);

// // ─── REPORTS ──────────────────────────────────────────────────────────────────

// /**
//  * GET /api/attendance/stats/by-date
//  * Get attendance statistics for date
//  * Query: date (required)
//  */
// router.get('/stats/by-date', requirePermission('attendance.view'), getAttendanceStats);

// /**
//  * GET /api/attendance/reports/monthly
//  * Get monthly attendance report for staff
//  * Query: staffProfileId, year, month (all required)
//  */
// router.get('/reports/monthly', requirePermission('attendance.view'), getMonthlyReport);

// export default router;



// import { Router } from 'express';
// import {
//   createAttendance,
//   getAttendanceById,
//   listAttendance,
//   markCheckIn,
//   markCheckOut,
//   recordManualAttendance,
//   updateAttendance,
//   deleteAttendance,
//   getAttendanceStats,
//   getMonthlyReport,
// } from './attendance.controller';
// import {
//   authenticateAndAuthorize,
//   requireRole,
// } from '../../middleware/authenticateAndAuthorize';

// const router = Router();

// router.use(authenticateAndAuthorize);

// // static routes first
// router.post('/manual/entry', requireRole('admin', 'manager'), recordManualAttendance);
// router.get('/stats/by-date', requireRole('admin', 'manager'), getAttendanceStats);
// router.get('/reports/monthly', requireRole('admin', 'manager'), getMonthlyReport);

// // main attendance routes
// router.post('/', requireRole('admin', 'manager'), createAttendance);
// router.get('/', listAttendance);
// router.get('/:id', getAttendanceById);
// router.patch('/:id', requireRole('admin', 'manager'), updateAttendance);
// router.delete('/:id', requireRole('admin', 'manager'), deleteAttendance);
// router.post('/:id/check-in', markCheckIn);
// router.post('/:id/check-out', markCheckOut);

// export default router;


import { Router } from 'express';
import {
  createAttendance,
  getAttendanceById,
  getAttendanceContext,
  listAttendance,
  markCheckIn,
  markCheckOut,
  recordManualAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceStats,
  getMonthlyReport,
} from './attendance.controller';
import {
  authenticateAndAuthorize,
  requireRole,
} from '../../middleware/authenticateAndAuthorize';

const router = Router();

router.use(authenticateAndAuthorize);

router.post('/manual/entry', requireRole('admin', 'manager'), recordManualAttendance);
router.get('/stats/by-date', requireRole('admin', 'manager'), getAttendanceStats);
router.get('/reports/monthly', requireRole('admin', 'manager'), getMonthlyReport);

router.get('/context', getAttendanceContext);

router.post('/', createAttendance);
router.get('/', listAttendance);
router.get('/:id', getAttendanceById);
router.patch('/:id', requireRole('admin', 'manager'), updateAttendance);
router.delete('/:id', requireRole('admin', 'manager'), deleteAttendance);
router.post('/:id/check-in', markCheckIn);
router.post('/:id/check-out', markCheckOut);

export default router;