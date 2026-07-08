import { Router } from 'express';
import protect from '../../middleware/protect';
import checkPermission from '../../middleware/permission.middleware';
import upload from '../../middleware/multer';
import validate, { ValidationSource } from '../../middleware/validate';
import { createDealSchema, updateDealSchema, queryDealSchema } from './deal.validation';
import {
    createDeal,
    getDeals,
    getDealById,
    updateDeal,
    deleteDeal,
    updateDealStatus,
    getDealProfitReport,
    getRestaurantDealAnalytics
} from './deal.controller';

const router = Router();

// Retrieve deal analytics (restaurant-wide)
router.get(
    '/analytics',
    protect,
    checkPermission('deal.view_profit'),
    getRestaurantDealAnalytics
);

// Create a new deal
router.post(
    '/',
    protect,
    checkPermission('deal.create'),
    upload.single('image'),
    validate(createDealSchema, ValidationSource.BODY),
    createDeal
);

// Get list of deals
router.get(
    '/',
    protect,
    checkPermission('deal.view'),
    validate(queryDealSchema, ValidationSource.QUERY),
    getDeals
);

// Get single deal details
router.get(
    '/:id',
    protect,
    checkPermission('deal.view'),
    getDealById
);

// Update a deal
router.patch(
    '/:id',
    protect,
    checkPermission('deal.update'),
    upload.single('image'),
    validate(updateDealSchema, ValidationSource.BODY),
    updateDeal
);

// Delete a deal (soft delete)
router.delete(
    '/:id',
    protect,
    checkPermission('deal.delete'),
    deleteDeal
);

// Activate/Deactivate a deal
router.patch(
    '/:id/status',
    protect,
    checkPermission('deal.activate'),
    updateDealStatus
);

// Profit report for a specific deal
router.get(
    '/:id/profit',
    protect,
    checkPermission('deal.view_profit'),
    getDealProfitReport
);

export default router;
