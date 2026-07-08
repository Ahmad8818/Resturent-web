import { Router } from 'express';
import { z } from 'zod';
import {
    createReview, getMenuItemReviews, getDealReviews,
    updateReview, deleteReview, getAllReviews,
    getPendingReviewOrder, createOrderReview,
} from '../controllers/reviewController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';
import upload from '../middleware/multer';

import validate, { ValidationSource } from '../middleware/validate';
import { createReviewSchema, updateReviewSchema, idParamSchema } from '../schemas/additionalSchemas';

// Validation schema for menuId parameter
const menuIdParamSchema = z.object({
    menuId: z
        .string()
        .length(24, 'Invalid ID: Must be exactly 24 characters.')
        .regex(/^[0-9a-fA-F]{24}$/, 'Invalid menu item ID'),
});

const router = Router();

// Public: read reviews for a specific menu item
router.get('/menu-item/:menuId', validate(menuIdParamSchema, ValidationSource.PARAMS), getMenuItemReviews);

// Public: read reviews for a specific deal
router.get('/deal/:dealId', validate(menuIdParamSchema, ValidationSource.PARAMS), getDealReviews);

// Admin: get all reviews for moderation
router.get('/', protect, restrictTo('admin'), getAllReviews);

// Authenticated customer: pending order review reminder
router.get('/pending', protect, getPendingReviewOrder);
router.post('/order/:orderId', protect, upload.array('images', 5), createOrderReview);

// Protected: create / update / delete
router.post('/', protect, validate(createReviewSchema), createReview);
router.patch('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateReviewSchema), updateReview);
router.delete('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), deleteReview);

export default router;
