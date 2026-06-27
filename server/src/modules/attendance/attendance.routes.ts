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