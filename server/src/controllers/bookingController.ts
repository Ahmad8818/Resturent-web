import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableBookingModel from '../models/TableBooking';
import TableModel from '../models/Table';

// ─── POST /api/bookings ────────────────────────────────────────────────────────
export const createBooking = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, phone, date, time, guests, tableId, tableType, specialRequest } = req.body;

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    let assignedTableId = tableId;

    // 1. If no tableId provided, find an available table of the requested type/capacity
    if (!assignedTableId) {
        const potentialTables = await TableModel.find({
            isActive: true,
            capacity: { $gte: guests },
            ...(tableType ? { type: tableType } : {})
        });

        // Check availability for each potential table
        for (const table of potentialTables) {
            const overlapping = await TableBookingModel.findOne({
                table: table._id,
                date: bookingDate,
                time,
                status: { $in: ['confirmed', 'pending'] }
            });

            if (!overlapping) {
                assignedTableId = table._id;
                break;
            }
        }
    } else {
        // 2. If tableId provided, verify it's available
        const overlapping = await TableBookingModel.findOne({
            table: assignedTableId,
            date: bookingDate,
            time,
            status: { $in: ['confirmed', 'pending'] }
        });

        if (overlapping) {
            return next(new AppError('This table is already booked for the selected time.', 400));
        }
    }

    if (!assignedTableId) {
        return next(new AppError('No tables available for the selected time and guest count.', 400));
    }

    const booking = await TableBookingModel.create({
        user: req.user?._id,
        table: assignedTableId,
        name,
        email,
        phone,
        date: bookingDate,
        time,
        guests,
        tableType,
        specialRequest,
    });

    res.status(201).json({
        success: true,
        message: 'Table reservation created! We will confirm shortly.',
        data: booking,
    });
});

// ─── GET /api/bookings/my-bookings ────────────────────────────────────────────
export const getMyBookings = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);

    const [total, bookings] = await Promise.all([
        TableBookingModel.countDocuments({ user: req.user?._id }),
        TableBookingModel.find({ user: req.user?._id })
            .populate('table')
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
    ]);

    res.status(200).json({
        success: true,
        message: 'My bookings fetched successfully.',
        data: {
            bookings,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── GET /api/bookings (admin) ────────────────────────────────────────────────
export const getAllBookings = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const status = req.query.status as string | undefined;

    const query = status ? { status } : {};

    const [total, bookings] = await Promise.all([
        TableBookingModel.countDocuments(query),
        TableBookingModel.find(query)
            .populate('user', 'name email rounded')
            .populate('table')
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
    ]);

    res.status(200).json({
        success: true,
        message: 'All bookings fetched successfully.',
        data: {
            bookings,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── PATCH /api/bookings/:id/status (admin) ───────────────────────────────────
export const updateBookingStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
        return next(new AppError(`Invalid status. Valid values: ${validStatuses.join(', ')}`, 400));
    }

    const booking = await TableBookingModel.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true },
    );
    if (!booking) return next(new AppError('Booking not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Booking status updated successfully.',
        data: booking,
    });
});

// ─── DELETE /api/bookings/:id (admin) ────────────────────────────────────────
export const deleteBooking = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const booking = await TableBookingModel.findByIdAndDelete(req.params.id);
    if (!booking) return next(new AppError('Booking not found.', 404));
    res.status(200).json({
        success: true,
        message: 'Booking deleted successfully.',
        data: null,
    });
});
