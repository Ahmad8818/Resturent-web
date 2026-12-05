import { Router } from 'express';
import * as refundController from './refund.controller';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import attachBranch from '../../middleware/attachBranch';

const router = Router();

// Middleware
router.use(protect); // All refund routes require authentication
router.use(attachBranch); // Attach branch context

/**
 * ═══════════════════════════════════════════════════════════════
 * CUSTOMER ENDPOINTS (Authenticated users)
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * GET /api/refunds/my-refunds
 * Get customer's refund history
 */
router.get('/my-refunds', refundController.getMyRefunds);

/**
 * ═══════════════════════════════════════════════════════════════
 * ADMIN/MANAGER ENDPOINTS
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * GET /api/refunds
 * Get all refunds for branch (with optional status filter)
 * Query: ?status=pending&page=1&limit=50
 */
router.get(
    '/',
    restrictTo('admin', 'manager'),
    refundController.getRefunds
);

/**
 * GET /api/refunds/pending
 * Get only pending refunds (dashboard view)
 */
router.get(
    '/pending',
    restrictTo('admin', 'manager'),
    refundController.getPendingRefunds
);

/**
 * POST /api/refunds
 * Create new refund request (manual)
 * Body: { orderId, reason, description, amount?, bankDetails? }
 */
router.post(
    '/',
    restrictTo('admin', 'manager'),
    refundController.createRefundRequest
);

/**
 * GET /api/refunds/:refundId
 * Get single refund details
 */
router.get(
    '/:refundId',
    restrictTo('admin', 'manager'),
    refundController.getRefund
);

/**
 * PATCH /api/refunds/:refundId/approve
 * Approve refund (triggers async processing)
 */
router.patch(
    '/:refundId/approve',
    restrictTo('admin', 'manager'),
    refundController.approveRefund
);

/**
 * PATCH /api/refunds/:refundId/reject
 * Reject refund
 * Body: { reason }
 */
router.patch(
    '/:refundId/reject',
    restrictTo('admin', 'manager'),
    refundController.rejectRefund
);

router.patch('/:refundId/settle', restrictTo('admin'), refundController.settleManual);
router.get('/:refundId/evidence', restrictTo('admin'), refundController.getManualEvidence);

export default router;
