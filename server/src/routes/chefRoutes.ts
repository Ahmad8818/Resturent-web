import { Router } from 'express';
import {
    getAllChefs, getChef,
    editingUnavailable,
} from '../controllers/chefController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

import validate, { ValidationSource } from '../middleware/validate';
import { idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Public routes
router.get('/', getAllChefs);
router.get('/:id', validate(idParamSchema, ValidationSource.PARAMS), getChef);

// Admin-only routes
router.post('/', protect, restrictTo('admin'), editingUnavailable);
router.patch('/:id', protect, restrictTo('admin'), editingUnavailable);
router.delete('/:id', protect, restrictTo('admin'), editingUnavailable);

export default router;
