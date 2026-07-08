import { Router } from 'express';

import {
    getAllBranches,
    getBranchById,
    createBranch,
    updateBranch,
    deleteBranch,
    getBranchTables,
} from '../controllers/branchController';
import upload from '../middleware/multer';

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
    upload.single('image'),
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