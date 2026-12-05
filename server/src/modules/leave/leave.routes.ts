// import { Router } from 'express';
// import {
//     createLeaveRequest,
//     getLeaveById,
//     listLeaveRequests,
//     approveLeaveRequest,
//     rejectLeaveRequest,
//     cancelLeaveRequest,
//     updateLeaveRequest,
//     deleteLeaveRequest,
//     getLeaveStats,
//     getUsedLeaveDays,
// } from './leave.controller';
// import { authenticateAndAuthorize, requirePermission } from '../../middleware/authenticateAndAuthorize';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * LEAVE ROUTES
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

// // ─── LEAVE MANAGEMENT ─────────────────────────────────────────────────────────

// /**
//  * POST /api/leave
//  * Create leave request
//  */
// router.post('/', requirePermission('leave.create'), createLeaveRequest);

// /**
//  * GET /api/leave
//  * List leave requests (by staff or by status)
//  */
// router.get('/', requirePermission('leave.view'), listLeaveRequests);

// /**
//  * GET /api/leave/:id
//  * Get leave request by ID
//  */
// router.get('/:id', requirePermission('leave.view'), getLeaveById);

// /**
//  * PATCH /api/leave/:id
//  * Update leave request
//  */
// router.patch('/:id', requirePermission('leave.edit'), updateLeaveRequest);

// /**
//  * DELETE /api/leave/:id
//  * Delete leave request
//  */
// router.delete('/:id', requirePermission('leave.delete'), deleteLeaveRequest);

// // ─── LEAVE APPROVAL ───────────────────────────────────────────────────────────

// /**
//  * POST /api/leave/:id/approve
//  * Approve leave request (manager/admin only)
//  */
// router.post('/:id/approve', requirePermission('leave.approve'), approveLeaveRequest);

// /**
//  * POST /api/leave/:id/reject
//  * Reject leave request (manager/admin only)
//  */
// router.post('/:id/reject', requirePermission('leave.reject'), rejectLeaveRequest);

// /**
//  * POST /api/leave/:id/cancel
//  * Cancel leave request
//  */
// router.post('/:id/cancel', requirePermission('leave.cancel'), cancelLeaveRequest);

// // ─── LEAVE REPORTS ────────────────────────────────────────────────────────────

// /**
//  * GET /api/leave/stats/by-type
//  * Get leave statistics by type
//  */
// router.get('/stats/by-type', requirePermission('leave.view'), getLeaveStats);

// /**
//  * GET /api/leave/balance/used
//  * Get total used leave days for staff in period
//  * Query: staffProfileId, year, month (all required), leaveType (optional)
//  */
// router.get('/balance/used', requirePermission('leave.view'), getUsedLeaveDays);

// export default router;



// import { Router } from 'express';
// import {
//   createLeaveRequest,
//   getLeaveById,
//   listLeaveRequests,
//   approveLeaveRequest,
//   rejectLeaveRequest,
//   cancelLeaveRequest,
//   updateLeaveRequest,
//   deleteLeaveRequest,
//   getLeaveStats,
//   getUsedLeaveDays,
// } from './leave.controller';
// import { authenticateAndAuthorize } from '../../middleware/authenticateAndAuthorize';

// const router = Router();

// router.use(authenticateAndAuthorize);

// router.get('/stats/by-type', getLeaveStats);
// router.get('/balance/used', getUsedLeaveDays);

// router.post('/', createLeaveRequest);
// router.get('/', listLeaveRequests);

// router.get('/:id', getLeaveById);
// router.patch('/:id', updateLeaveRequest);
// router.delete('/:id', deleteLeaveRequest);

// router.post('/:id/approve', approveLeaveRequest);
// router.post('/:id/reject', rejectLeaveRequest);
// router.post('/:id/cancel', cancelLeaveRequest);

// export default router;


// server/src/modules/leave/leave.routes.ts
import { Router } from 'express';

import {
 createLeaveRequest,
 getLeaveById,
 listLeaveRequests,
 approveLeaveRequest,
 rejectLeaveRequest,
 cancelLeaveRequest,
 updateLeaveRequest,
 deleteLeaveRequest,
 getLeaveStats,
 getUsedLeaveDays

} from './leave.controller';


import {
 authenticateAndAuthorize,
 requireRole
} from '../../middleware/authenticateAndAuthorize';



const router = Router();


// Every leave API needs login

router.use(
 authenticateAndAuthorize
);




// ================================
// STAFF + MANAGER + ADMIN
// ================================


router.post(
 '/',
 createLeaveRequest
);


router.get(
 '/',
 listLeaveRequests
);





router.patch(
 '/:id',
 updateLeaveRequest
);


router.post(
 '/:id/cancel',
 cancelLeaveRequest
);





// ================================
// ONLY ADMIN + MANAGER
// ================================


router.post(
 '/:id/approve',
 requireRole(
   'admin',
   'manager'
 ),
 approveLeaveRequest
);



router.post(
 '/:id/reject',
 requireRole(
   'admin',
   'manager'
 ),
 rejectLeaveRequest
);



router.get(
 '/stats',
 requireRole(
   'admin',
   'manager'
 ),
 getLeaveStats
);



router.get(
 '/balance/used',
 requireRole(
   'admin',
   'manager'
 ),
 getUsedLeaveDays
);




router.delete(
 '/:id',
 deleteLeaveRequest
);



router.get(
 '/:id',
 getLeaveById
);

export default router;
