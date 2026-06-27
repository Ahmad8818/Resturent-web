import { Router } from 'express';
import {
  createShift,
  getShiftById,
  listShifts,
  updateShift,
  deleteShift,
  assignShift,
  getStaffCurrentShift,
  getStaffShiftHistory,
  getShiftStaffAssignments,
  getCurrentStaffShift,
} from './shift.controller';
import { authenticateAndAuthorize, requireRole } from '../../middleware/authenticateAndAuthorize';

const router = Router();

router.use(authenticateAndAuthorize);
router.use(requireRole('admin', 'manager'));

router.get('/staff/:staffId/current', getStaffCurrentShift);
router.get('/staff/:staffId/history', getStaffShiftHistory);
router.get('/:id/staff', getShiftStaffAssignments);
router.get(
 "/staff/:staffProfileId/current",
 authenticateAndAuthorize,
 getCurrentStaffShift
);

router.post('/', createShift);
router.get('/', listShifts);
router.post('/assign', assignShift);
router.get('/:id', getShiftById);
router.patch('/:id', updateShift);
router.delete('/:id', deleteShift);

export default router;