import { Request } from 'express';
import { FilterQuery } from 'mongoose';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableBookingModel, { BookingStatus, ITableBooking } from '../models/TableBooking';
import { bookingStart, createBookingWithValidation, expireOldBookings, getAvailabilityDetails,
    getAvailableTimeSlots, reservationDate, updateReservation } from '../services/bookingService';
import { requireRequestScope, workforceBranchFilter } from '../utils/authorizationScope';

const branchProjection = { path: 'branchId', select: 'name contact location' };
const tableProjection = { path: 'table', select: 'branchId tableNumber capacity type',
    match: (parent: ITableBooking) => ({ branchId: parent.branchId }) };

function publicBranch(req: Request) {
    const branch = req.scope?.selectedBranchId;
    if (!branch || !req.scope?.restaurantId || !req.scope.allowedBranchIds.includes(branch)) {
        throw new AppError('Select a branch for the reservation.', 400);
    }
    return branch;
}

function detailFilter(req: Request) {
    const scope = requireRequestScope(req);
    return { _id: req.params.id, ...(scope.role === 'admin' ? workforceBranchFilter(scope) : { user: scope.userId }) };
}

export const getAvailableBookings = asyncHandler(async (req, res) => {
    const { date, time, guests, duration } = req.query;
    const data = await getAvailabilityDetails(publicBranch(req), reservationDate(String(date)), String(time ?? '18:00'),
        Number(guests), Number(duration ?? 60));
    res.json({ success: true, data });
});

export const getTimeSlots = asyncHandler(async (req, res) => {
    const { date, guests, duration } = req.query;
    const slots = await getAvailableTimeSlots(publicBranch(req), reservationDate(String(date)), Number(guests), 30, Number(duration ?? 60));
    res.json({ success: true, data: { slots, hasAvailableSlots: slots.length > 0 } });
});

export const getBookingById = asyncHandler(async (req, res) => {
    const booking = await TableBookingModel.findOne(detailFilter(req)).populate(tableProjection).populate(branchProjection);
    if (!booking) throw new AppError('Booking not found.', 404);
    res.json({ success: true, data: booking });
});

export const createBooking = asyncHandler(async (req, res) => {
    const booking = await createBookingWithValidation(req.body, publicBranch(req), req.user?._id.toString());
    await booking.populate(branchProjection);
    res.status(201).json({ success: true, message: 'Table reservation created! We will confirm shortly.', data: booking });
});

export const editBooking = asyncHandler(async (req, res) => {
    const data = await updateReservation(detailFilter(req), req.body, req.user?.role === 'admin');
    res.json({ success: true, message: 'Booking updated successfully.', data });
});

async function bookingPage(req: Request, mine: boolean) {
    const scope = requireRequestScope(req);
    const page = Math.max(1, parseInt(String(req.query.page)) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit)) || 10));
    const filter: FilterQuery<ITableBooking> = mine ? { user: scope.userId } : workforceBranchFilter(scope);
    if (typeof req.query.status === 'string') filter.status = req.query.status;
    if (!mine && typeof req.query.tableType === 'string') filter.tableType = req.query.tableType;
    if (!mine && typeof req.query.search === 'string' && req.query.search.trim()) {
        const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = ['name', 'email', 'phone'].map(field => ({ [field]: new RegExp(escaped, 'i') }));
    }
    if (!mine && scope.selectedBranchId) await expireOldBookings(scope.selectedBranchId);
    const query = TableBookingModel.find(filter).populate(tableProjection).populate(branchProjection)
        .sort({ date: -1, _id: -1 }).skip((page - 1) * limit).limit(limit);
    if (!mine) query.populate({ path: 'user', select: 'name email phone', match: { $or: [
        { role: 'user' }, { restaurantId: scope.restaurantId, branchId: filter.branchId },
        { _id: scope.userId },
    ] } });
    const [total, bookings] = await Promise.all([TableBookingModel.countDocuments(filter), query]);
    return { bookings, total, totalPages: Math.ceil(total / limit), currentPage: page };
}

export const getMyBookings = asyncHandler(async (req, res) => {
    res.json({ success: true, message: 'My bookings fetched successfully.', data: await bookingPage(req, true) });
});

export const getAllBookings = asyncHandler(async (req, res) => {
    res.json({ success: true, message: 'All bookings fetched successfully.', data: await bookingPage(req, false) });
});

export const deleteBooking = asyncHandler(async (req, res) => {
    const booking = await TableBookingModel.findOneAndDelete({ _id: req.params.id, ...workforceBranchFilter(requireRequestScope(req)) });
    if (!booking) throw new AppError('Booking not found.', 404);
    res.json({ success: true, message: 'Booking deleted successfully.', data: null });
});

const transitions: Record<BookingStatus, BookingStatus[]> = {
    pending: ['confirmed', 'seated', 'cancelled'], confirmed: ['seated', 'completed', 'cancelled', 'no_show'],
    seated: ['completed', 'cancelled', 'no_show'], completed: [], cancelled: [], no_show: [],
};

export const updateBookingStatus = asyncHandler(async (req, res) => {
    const filter = { _id: req.params.id, ...workforceBranchFilter(requireRequestScope(req)) };
    const booking = await TableBookingModel.findOne(filter);
    if (!booking) throw new AppError('Booking not found.', 404);
    const status: BookingStatus = req.body.status;
    if (!transitions[booking.status].includes(status)) throw new AppError('Invalid booking status transition.', 400);
    if (status === 'seated') {
        const start = bookingStart(booking.date, booking.time).getTime();
        const now = Date.now();
        if (now < start - 15 * 60_000 || now > start + ((booking.duration || 60) + 15) * 60_000) {
            throw new AppError('Customer can only be seated near the reservation time.', 400);
        }
    }
    const updated = await TableBookingModel.findOneAndUpdate({ ...filter, status: booking.status,
        date: booking.date, time: booking.time, duration: booking.duration }, { $set: { status } }, { new: true });
    if (!updated) throw new AppError('Reservation changed.', 409);
    res.json({ success: true, message: 'Booking status updated successfully.', data: updated });
});
