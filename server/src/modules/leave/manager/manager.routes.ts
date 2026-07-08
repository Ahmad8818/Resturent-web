import { Router } from 'express';
import { 
  getAllManagers, 
  getManagerById, 
  updateManager, 
  deleteManager,
  getManagerStats,
  updateManagerPermissions,
  deactivateManager
} from './manager.controller';
import { authenticateAndAuthorize, requirePermission } from '../../../middleware/authenticateAndAuthorize';
import validateReq, { ValidationSource } from '../../../middleware/validateReq';
import { 
  updateManagerSchema, 
  managerIdParamSchema,
  updatePermissionsSchema 
} from './manager.schema';
import asyncHandler from '../../../utils/asyncHandler';

const router = Router();

// All manager routes require authentication and authorization
router.use(authenticateAndAuthorize);

// Get all managers (admin only or restaurant-scoped manager)
router.get(
  '/',
  requirePermission('staff.view'),
  asyncHandler(getAllManagers)
);

// Get manager statistics/dashboard
router.get(
  '/stats/dashboard',
  asyncHandler(getManagerStats)
);

// Get single manager details
router.get(
  '/:id',
  validateReq(managerIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(getManagerById)
);

// Update manager details (admin or self)
router.patch(
  '/:id',
  validateReq(managerIdParamSchema, ValidationSource.PARAMS),
  validateReq(updateManagerSchema),
  asyncHandler(updateManager)
);

// Update manager permissions (admin only)
router.patch(
  '/:id/permissions',
  requirePermission('staff.manage'),
  validateReq(managerIdParamSchema, ValidationSource.PARAMS),
  validateReq(updatePermissionsSchema),
  asyncHandler(updateManagerPermissions)
);

// Deactivate manager (admin only)
router.patch(
  '/:id/deactivate',
  requirePermission('staff.manage'),
  validateReq(managerIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(deactivateManager)
);

// Delete manager (admin only - hard delete)
router.delete(
  '/:id',
  requirePermission('staff.manage'),
  validateReq(managerIdParamSchema, ValidationSource.PARAMS),
  asyncHandler(deleteManager)
);

export default router;
