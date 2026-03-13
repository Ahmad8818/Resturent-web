import { Router } from 'express';
import {
    createBooking, getMyBookings, getAllBookings,
    updateBookingStatus, deleteBooking,
} from '../controllers/bookingController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

import validate, { ValidationSource } from '../middleware/validate';
import { createBookingSchema, updateBookingStatusSchema, idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Public: anyone (logged-in or guest) can create a booking
router.post('/', validate(createBookingSchema), createBooking);

// Protected user routes
router.get('/my-bookings', protect, getMyBookings);

// Admin-only routes
router.get('/', protect, restrictTo('admin'), getAllBookings);
router.patch('/:id/status', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateBookingStatusSchema), updateBookingStatus);
router.delete('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), deleteBooking);

export default router;
