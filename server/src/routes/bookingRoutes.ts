import { Router } from 'express';
import {
    createBooking,
    getMyBookings,
    getAllBookings,
    getBookingById,
    editBooking,
    updateBookingStatus,
    deleteBooking,
    getAvailableBookings,
    getTimeSlots,
} from '../controllers/bookingController';
import { attachPublicStorefront } from '../middleware/publicStorefront';
import extractUser from '../middleware/extractUser';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

import validate, { ValidationSource } from '../middleware/validate';
import { 
    createBookingSchema,
    editBookingSchema,
    updateBookingStatusSchema, 
    idParamSchema,
    getAvailableSlotsSchema,
    getTimeSlotsSchema 
} from '../schemas/additionalSchemas';

const router = Router();

// Public: anyone can check availability and time slots
router.get('/available', attachPublicStorefront, validate(getAvailableSlotsSchema, ValidationSource.QUERY), getAvailableBookings);
router.get('/time-slots', attachPublicStorefront, validate(getTimeSlotsSchema, ValidationSource.QUERY), getTimeSlots);

// Public: anyone (logged-in or guest) can create a booking
router.post('/', attachPublicStorefront, extractUser, validate(createBookingSchema), createBooking);

// Protected user routes
router.get('/my-bookings', protect, getMyBookings);
router.get('/:id', protect, validate(idParamSchema, ValidationSource.PARAMS), getBookingById);
router.patch('/:id', protect, validate(idParamSchema, ValidationSource.PARAMS), validate(editBookingSchema), editBooking);

// Admin-only routes
router.get('/', protect, restrictTo('admin', 'manager'), getAllBookings);
router.patch('/:id/status', protect, restrictTo('admin', 'manager'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateBookingStatusSchema), updateBookingStatus);
router.delete('/:id', protect, restrictTo('admin', 'manager'), validate(idParamSchema, ValidationSource.PARAMS), deleteBooking);

export default router;


// note:test code

