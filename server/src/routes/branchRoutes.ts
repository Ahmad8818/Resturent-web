// import { Router } from 'express';
// import {
//     getAllBranches,
//     getBranchById,
//     createBranch,
//     updateBranch,
//     deleteBranch,
//     getBranchTables,
// } from '../controllers/branchController';
// import { authenticateAndAuthorize, requirePermission, requireRole } from '../middleware/authenticateAndAuthorize';
// import validate, { ValidationSource } from '../middleware/validate';
// import asyncHandler from '../utils/asyncHandler';
// import { idParamSchema } from '../schemas/additionalSchemas';

// const router = Router();

// // Apply authentication to all routes
// router.use(authenticateAndAuthorize);

// // ─── BRANCH QUERIES (All authenticated users can view their restaurants branches) ──

// /**
//  * GET /api/branches
//  * List all branches for the restaurant
//  */
// // router.get('/', requirePermission('branch.view'), asyncHandler(getAllBranches));
// router.get(
//  '/',
//  authenticateAndAuthorize,
//  requireRole('admin','manager','waiter'),
//  asyncHandler(getAllBranches)
// );

// /**
//  * GET /api/branches/:id
//  * Get single branch by ID
//  */
// router.get(
//     '/:id',
//     requirePermission('branch.view'),
//     validate(idParamSchema, ValidationSource.PARAMS),
//     asyncHandler(getBranchById)
// );

// /**
//  * GET /api/branches/:id/tables
//  * Get all tables in a branch
//  */
// router.get(
//     '/:id/tables',
//     requirePermission('branch.view'),
//     validate(idParamSchema, ValidationSource.PARAMS),
//     asyncHandler(getBranchTables)
// );

// // ─── BRANCH MANAGEMENT (Admin only) ───────────────────────────────────────────

// /**
//  * POST /api/branches
//  * Create new branch (admin only)
//  */
// router.post(
//     '/',
//     requirePermission('branch.create'),
//     asyncHandler(createBranch)
// );

// /**
//  * PATCH /api/branches/:id
//  * Update branch (admin only)
//  */
// router.patch(
//     '/:id',
//     requirePermission('branch.update'),
//     validate(idParamSchema, ValidationSource.PARAMS),
//     asyncHandler(updateBranch)
// );

// /**
//  * DELETE /api/branches/:id
//  * Delete branch (admin only)
//  */
// router.delete(
//     '/:id',
//     requirePermission('branch.delete'),
//     validate(idParamSchema, ValidationSource.PARAMS),
//     asyncHandler(deleteBranch)
// );

// export default router;



import { Router } from 'express';

import {
    getAllBranches,
    getBranchById,
    createBranch,
    updateBranch,
    deleteBranch,
    getBranchTables,
} from '../controllers/branchController';

import {
    authenticateAndAuthorize,
    requirePermission,
    requireRole
} from '../middleware/authenticateAndAuthorize';

import validate, { ValidationSource } from '../middleware/validate';
import asyncHandler from '../utils/asyncHandler';
import { idParamSchema } from '../schemas/additionalSchemas';


const router = Router();


// AUTHENTICATION
router.use(authenticateAndAuthorize);



// GET ALL BRANCHES
// admin  -> all branches
// manager -> assigned branch only
// waiter -> assigned branch only

router.get(
    '/',
    requireRole(
        'admin',
        'manager',
        'waiter'
    ),
    asyncHandler(getAllBranches)
);



// ===============================
// GET SINGLE BRANCH
// admin
// manager
// waiter (only own branch)
// ===============================

router.get(
    '/:id',
    requireRole(
        'admin',
        'manager',
        'waiter'
    ),
    validate(
        idParamSchema,
        ValidationSource.PARAMS
    ),
    asyncHandler(getBranchById)
);




// ===============================
// GET BRANCH TABLES
// admin
// manager
// waiter (only own branch)
// ===============================

router.get(
    '/:id/tables',
    requireRole(
        'admin',
        'manager',
        'waiter'
    ),
    validate(
        idParamSchema,
        ValidationSource.PARAMS
    ),
    asyncHandler(getBranchTables)
);




// ===============================
// CREATE BRANCH
// ADMIN ONLY
// ===============================

router.post(
    '/',
    requireRole('admin'),
    requirePermission('branch.create'),
    asyncHandler(createBranch)
);




// ===============================
// UPDATE BRANCH
// ADMIN ONLY
// ===============================

router.patch(
    '/:id',
    requireRole('admin'),
    requirePermission('branch.update'),
    validate(
        idParamSchema,
        ValidationSource.PARAMS
    ),
    asyncHandler(updateBranch)
);




// ===============================
// DELETE BRANCH
// ADMIN ONLY
// ===============================

router.delete(
    '/:id',
    requireRole('admin'),
    requirePermission('branch.delete'),
    validate(
        idParamSchema,
        ValidationSource.PARAMS
    ),
    asyncHandler(deleteBranch)
);



export default router;