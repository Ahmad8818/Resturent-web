import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableModel from '../models/Table';
import TableBookingModel from '../models/TableBooking';

// ─── GET /api/tables ───────────────────────────────────────────────────────────
export const getAllTables = asyncHandler(async (_req: Request, res: Response) => {
    const tables = await TableModel.find().sort({ tableNumber: 1 });
    res.status(200).json({
        success: true,
        data: tables,
    });
});

// ─── POST /api/tables (admin) ──────────────────────────────────────────────────
export const createTable = asyncHandler(async (req: Request, res: Response) => {
    const { tableNumber, capacity, type } = req.body;

    const existing = await TableModel.findOne({ tableNumber });
    if (existing) {
        throw new AppError(`Table number ${tableNumber} already exists.`, 400);
    }

    const table = await TableModel.create({ tableNumber, capacity, type });

    res.status(201).json({
        success: true,
        message: 'Table created successfully.',
        data: table,
    });
});

// ─── PATCH /api/tables/:id (admin) ─────────────────────────────────────────────
export const updateTable = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const table = await TableModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    if (!table) return next(new AppError('Table not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Table updated successfully.',
        data: table,
    });
});

// ─── DELETE /api/tables/:id (admin) ────────────────────────────────────────────
export const deleteTable = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const table = await TableModel.findByIdAndDelete(req.params.id);
    if (!table) return next(new AppError('Table not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Table deleted successfully.',
    });
});

// ─── GET /api/tables/status ─────────────────────────────────────────────────────
// Returns tables with their status (Available, Booked) for a given date/time
export const getTablesWithStatus = asyncHandler(async (req: Request, res: Response) => {
    const { date } = req.query; // format: YYYY-MM-DD
    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const tables = await TableModel.find({ isActive: true }).sort({ tableNumber: 1 });
    
    // Fetch all confirmed bookings for this date
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    const bookings = await TableBookingModel.find({
        date: { $gte: targetDate, $lte: dayEnd },
        status: { $in: ['confirmed', 'pending'] }
    }).populate('user', 'name email');

    const result = tables.map(table => {
        const tableBookings = bookings.filter(b => b.table?.toString() === table._id.toString());
        return {
            ...table.toObject(),
            bookings: tableBookings,
            status: tableBookings.length > 0 ? 'booked' : 'available'
        };
    });

    res.status(200).json({
        success: true,
        data: result,
    });
});

// ─── POST /api/tables/seed (admin) ─────────────────────────────────────────────
export const seedTables = asyncHandler(async (_req: Request, res: Response) => {
    const existingCount = await TableModel.countDocuments();
    if (existingCount > 0) {
        return res.status(200).json({ success: true, message: 'Tables already seeded.' });
    }

    const initialTables = [
        { tableNumber: 1, capacity: 2, type: 'couple' },
        { tableNumber: 2, capacity: 2, type: 'couple' },
        { tableNumber: 3, capacity: 4, type: 'friends' },
        { tableNumber: 4, capacity: 4, type: 'friends' },
        { tableNumber: 5, capacity: 6, type: 'family' },
        { tableNumber: 6, capacity: 6, type: 'family' },
        { tableNumber: 7, capacity: 8, type: 'family' },
        { tableNumber: 8, capacity: 4, type: 'business' },
        { tableNumber: 9, capacity: 2, type: 'couple' },
        { tableNumber: 10, capacity: 4, type: 'friends' },
    ];

    await TableModel.insertMany(initialTables);

    res.status(201).json({
        success: true,
        message: '10 initial tables seeded successfully.',
    });
});
