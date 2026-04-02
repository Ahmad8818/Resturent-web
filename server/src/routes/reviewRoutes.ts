import { Router } from 'express';
import {
    createReview, getMenuItemReviews,
    updateReview, deleteReview, getAllReviews
} from '../controllers/reviewController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

import validate, { ValidationSource } from '../middleware/validate';
import { createReviewSchema, updateReviewSchema, idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Public: read reviews for a specific menu item
router.get('/menu/:menuId', validate(idParamSchema.extend({ menuId: idParamSchema.shape.id }), ValidationSource.PARAMS), getMenuItemReviews);

// Admin: get all reviews for moderation
router.get('/', protect, restrictTo('admin'), getAllReviews);

// Protected: create / update / delete
router.post('/', protect, validate(createReviewSchema), createReview);
router.patch('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateReviewSchema), updateReview);
router.delete('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), deleteReview);

export default router;
