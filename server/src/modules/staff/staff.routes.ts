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