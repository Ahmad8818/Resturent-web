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
} from './shift.controller';
import { authenticateAndAuthorize, requirePermission } from '../../middleware/authenticateAndAuthorize';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SHIFT ROUTES
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * All routes:
 * 1. Use authenticateAndAuthorize middleware (ensures auth, sets req.user, req.restaurantId, req.branchId)
 * 2. Handlers validate input with Zod schemas
 * 3. All mutations logged to AuditLog
 */

const router = Router();

// Apply authentication to all routes
router.use(authenticateAndAuthorize);

// ─── SHIFT MANAGEMENT ─────────────────────────────────────────────────────────

/**
 * POST /api/shift
 * Create shift
 */
router.post('/', requirePermission('shift.create'), createShift);

/**
 * GET /api/shift
 * List shifts
 */
router.get('/', requirePermission('shift.view'), listShifts);

/**
 * GET /api/shift/:id
 * Get shift by ID
 */
router.get('/:id', requirePermission('shift.view'), getShiftById);

/**
 * PATCH /api/shift/:id
 * Update shift
 */
router.patch('/:id', requirePermission('shift.edit'), updateShift);

/**
 * DELETE /api/shift/:id
 * Delete shift
 */
router.delete('/:id', requirePermission('shift.delete'), deleteShift);

// ─── SHIFT ASSIGNMENTS ────────────────────────────────────────────────────────

/**
 * POST /api/shift/assign
 * Assign shift to staff
 */
router.post('/assign', requirePermission('shift.assign'), assignShift);

/**
 * GET /api/shift/staff/:staffId/current
 * Get staff current shift
 */
router.get('/staff/:staffId/current', requirePermission('shift.view'), getStaffCurrentShift);

/**
 * GET /api/shift/staff/:staffId/history
 * Get staff shift history
 */
router.get('/staff/:staffId/history', requirePermission('shift.view'), getStaffShiftHistory);

// ─── SHIFT DETAILS ────────────────────────────────────────────────────────────

/**
 * GET /api/shift/:id/staff
 * Get staff assigned to shift
 */
router.get('/:id/staff', requirePermission('shift.view'), getShiftStaffAssignments);

export default router;
