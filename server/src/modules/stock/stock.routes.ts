import { Router } from 'express';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import { getStockLogs, getReservations } from './stock.controller';

const router = Router();

// Only admin and manager can view stock logs
router.use(protect);
router.use(restrictTo('admin', 'manager'));

router.get('/logs', getStockLogs);
router.get('/reservations', getReservations);

export default router;
