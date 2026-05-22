import { Router } from 'express';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import { getAnalyticsOverview, getTopSellingProducts, getOrderTypeBreakdown } from './analytics.controller';

const router = Router();

// Only admin and manager can access analytics
router.use(protect);
router.use(restrictTo('admin', 'manager'));

router.get('/overview', getAnalyticsOverview);
router.get('/top-products', getTopSellingProducts);
router.get('/order-type-breakdown', getOrderTypeBreakdown);

export default router;
