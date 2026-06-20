// import { Router } from 'express';
// import { createStaff, getStaff, getStaffById, updateStaff, addDocument, verifyDocument, deleteStaff, getManagerDashboard, getManagerStaff, getStaffStats } from './staff.controller';
// // import { authenticateAndAuthorize, requirePermission, requireRole } from '../../middleware/authenticateAndAuthorize';
// import { authenticateAndAuthorize, requireRole } from '../../middleware/authenticateAndAuthorize';
// import validateReq, { ValidationSource } from '../../middleware/validateReq';
// import { createStaffSchema, updateStaffSchema, staffIdParamSchema, verifyDocumentSchema } from './staff.schema';
// import asyncHandler from '../../utils/asyncHandler';

// const router = Router();

// // All staff routes require authentication and authorization
// router.use(authenticateAndAuthorize);

// // ─── MANAGER-ONLY ROUTES ──────────────────────────────────────────────────────

// /**
//  * GET /api/staff/manager/dashboard
//  * Manager dashboard with stats
//  */
// router.get(
//     '/manager/dashboard',
//     asyncHandler(getManagerDashboard)
// );

// /**
//  * GET /api/staff/manager/my-staff
//  * Get staff managed by this manager
//  */
// router.get(
//     '/manager/my-staff',
//     asyncHandler(getManagerStaff)
// );

// // ─── STANDARD STAFF ROUTES ────────────────────────────────────────────────────

// // Create staff profile (admin or manager can create)
// router.post(
//     '/',
//     requirePermission('staff.create'),
//     validateReq(createStaffSchema),
//     asyncHandler(createStaff)
// );

// // Get list of staff
// // router.get(
// //     '/',
// //     requirePermission('staff.view'),
// //     asyncHandler(getStaff)
// // );
// router.get(
//  '/',
//  authenticateAndAuthorize,
//  requireRole('admin','manager'),
//  getStaff
// );

// // Get single staff
// router.get(
//     '/:id',
//     requirePermission('staff.view'),
//     validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//     asyncHandler(getStaffById)
// );

// // Update staff
// router.patch(
//     '/:id',
//     requirePermission('staff.update'),
//     validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//     validateReq(updateStaffSchema),
//     asyncHandler(updateStaff)
// );

// // Delete staff
// router.delete(
//     '/:id',
//     requirePermission('staff.delete'),
//     validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//     asyncHandler(deleteStaff)
// );

// // Add document to staff
// router.post(
//     '/:id/documents',
//     requirePermission('staff.update'),
//     validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//     asyncHandler(addDocument)
// );

// // Verify document
// router.patch(
//     '/:id/documents/:docId/verify',
//     requirePermission('staff.verify_document'),
//     validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//     validateReq(verifyDocumentSchema),
//     asyncHandler(verifyDocument)
// );

// // ─── STATISTICS ROUTES ────────────────────────────────────────────────────────

// /**
//  * GET /api/staff/stats/by-status
//  * Get staff count statistics by status
//  */
// router.get(
//     '/stats/by-status',
//     requirePermission('staff.view'),
//     asyncHandler(getStaffStats)
// );

// export default router;


// import { Router } from 'express';
// import {
//   createStaff,
//   getStaff,
//   getStaffById,
//   updateStaff,
//   addDocument,
//   verifyDocument,
//   deleteStaff,
//   getManagerDashboard,
//   getManagerStaff,
//   getStaffStats
// } from './staff.controller';

// import { authenticateAndAuthorize, requireRole } from '../../middleware/authenticateAndAuthorize';

// import validateReq, { ValidationSource } from '../../middleware/validateReq';

// import {
//   createStaffSchema,
//   updateStaffSchema,
//   staffIdParamSchema,
//   verifyDocumentSchema
// } from './staff.schema';

// import asyncHandler from '../../utils/asyncHandler';


// const router = Router();


// router.use(authenticateAndAuthorize);


// // Manager dashboard
// router.get(
//   '/manager/dashboard',
//   requireRole('manager'),
//   asyncHandler(getManagerDashboard)
// );


// // Manager staff
// router.get(
//   '/manager/my-staff',
//   requireRole('manager'),
//   asyncHandler(getManagerStaff)
// );


// // Create staff
// router.post(
//   '/',
//   requireRole('admin','manager'),
//   validateReq(createStaffSchema),
//   asyncHandler(createStaff)
// );


// // Get staff list
// router.get(
//   '/',
//   requireRole('admin','manager'),
//   asyncHandler(getStaff)
// );


// // Get single staff
// router.get(
//   '/:id',
//   requireRole('admin','manager'),
//   validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//   asyncHandler(getStaffById)
// );


// // Update staff
// router.patch(
//   '/:id',
//   requireRole('admin','manager'),
//   validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//   validateReq(updateStaffSchema),
//   asyncHandler(updateStaff)
// );


// // Delete staff
// router.delete(
//   '/:id',
//   requireRole('admin','manager'),
//   validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//   asyncHandler(deleteStaff)
// );


// // Add document
// router.post(
//   '/:id/documents',
//   requireRole('admin','manager'),
//   validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//   asyncHandler(addDocument)
// );


// // Verify document
// router.patch(
//   '/:id/documents/:docId/verify',
//   requireRole('admin','manager'),
//   validateReq(staffIdParamSchema, ValidationSource.PARAMS),
//   validateReq(verifyDocumentSchema),
//   asyncHandler(verifyDocument)
// );


// // Stats
// router.get(
//   '/stats/by-status',
//   requireRole('admin','manager'),
//   asyncHandler(getStaffStats)
// );


// export default router;


import { Router } from 'express';
import {
  createStaff,
  getStaff,
  getStaffById,
  updateStaff,
  addDocument,
  verifyDocument,
  deleteStaff,
  getManagerDashboard,
  getManagerStaff,
  getStaffStats,
} from './staff.controller';
import { authenticateAndAuthorize, requireRole } from '../../middleware/authenticateAndAuthorize';
import validateReq, { ValidationSource } from '../../middleware/validateReq';
import {
  createStaffSchema,
  updateStaffSchema,
  staffIdParamSchema,
  staffDocumentParamSchema,
  verifyDocumentSchema,
  staffListQuerySchema,
} from './staff.schema';
import asyncHandler from '../../utils/asyncHandler';

const router = Router();

router.use(authenticateAndAuthorize);
router.use(requireRole('admin', 'manager'));

router.get('/manager/dashboard', asyncHandler(getManagerDashboard));
router.get('/manager/my-staff', asyncHandler(getManagerStaff));

router.post(
  '/',
  validateReq(createStaffSchema),
  asyncHandler(createStaff),
);

router.get(
  '/',
  validateReq(staffListQuerySchema, ValidationSource.QUERY),
  asyncHandler(getStaff),
);

router.get(
  '/:id',
  validateReq(staffIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(getStaffById),
);

router.patch(
  '/:id',
  validateReq(staffIdParamSchema, ValidationSource.PARAMS),
  validateReq(updateStaffSchema),
  asyncHandler(updateStaff),
);

router.delete(
  '/:id',
  validateReq(staffIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(deleteStaff),
);

router.post(
  '/:id/documents',
  validateReq(staffIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(addDocument),
);

router.patch(
  '/:id/documents/:docId/verify',
  validateReq(staffDocumentParamSchema, ValidationSource.PARAMS),
  validateReq(verifyDocumentSchema),
  asyncHandler(verifyDocument),
);

router.get('/stats/by-status', asyncHandler(getStaffStats));

export default router;