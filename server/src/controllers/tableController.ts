import { Request } from 'express';
import { z } from 'zod';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableModel from '../models/Table';
import TableBookingModel from '../models/TableBooking';
import OrderModel from '../modules/order/order.model';
import BranchModel from '../models/Branch';
import { requireRequestScope, workforceBranchFilter } from '../utils/authorizationScope';
import { bookingStart } from '../services/bookingService';
import { runTransactionWithRetry } from '../utils/transaction';

const tableFields = z.object({ tableNumber: z.coerce.number().int().positive(), capacity: z.coerce.number().int().positive(),
    type: z.enum(['couple', 'friends', 'family', 'business']), isActive: z.boolean().optional() });

function branchForCreate(req: Request) {
    const scope = requireRequestScope(req);
    if (!scope.selectedBranchId || !scope.restaurantId) throw new AppError('Select a branch.', 400);
    return { _id: scope.selectedBranchId, restaurantId: scope.restaurantId, isActive: true };
}

export const getAllTables = asyncHandler(async (req, res) => {
    const tables = await TableModel.find(workforceBranchFilter(requireRequestScope(req)))
        .populate('branchId', 'name location city totalCapacity').sort({ tableNumber: 1 });
    res.json({ success: true, data: tables });
});

export const createTable = asyncHandler(async (req, res) => {
    const target = branchForCreate(req);
    const parsed = tableFields.safeParse(req.body);
    if (!parsed.success) throw new AppError('Invalid table details.', 400);
    const data = await runTransactionWithRetry(async session => {
        const branch = await BranchModel.findOneAndUpdate(target, { $inc: { __v: 1 } }, { session });
        if (!branch) throw new AppError('Branch not found.', 404);
        const tables = await TableModel.find({ branchId: branch._id }).select('tableNumber capacity').session(session).lean();
        if (tables.some(t => t.tableNumber === parsed.data.tableNumber)) throw new AppError('Table already exists.', 400);
        if (tables.reduce((sum, t) => sum + t.capacity, parsed.data.capacity) > branch.totalCapacity) {
            throw new AppError('Branch capacity exceeded.', 400);
        }
        const [table] = await TableModel.create([{ ...parsed.data, isActive: true, branchId: branch._id }], { session });
        return table;
    });
    res.status(201).json({ success: true, message: 'Table created successfully', data });
});

export const updateTable = asyncHandler(async (req, res) => {
    const parsed = tableFields.partial().safeParse(req.body);
    if (!parsed.success) throw new AppError('Invalid table details.', 400);
    const data = await TableModel.findOneAndUpdate({ _id: req.params.id, ...workforceBranchFilter(requireRequestScope(req)) },
        { $set: parsed.data }, { new: true, runValidators: true });
    if (!data) throw new AppError('Table not found.', 404);
    res.json({ success: true, message: 'Table updated successfully', data });
});

export const deleteTable = asyncHandler(async (req, res) => {
    const table = await TableModel.findOneAndDelete({ _id: req.params.id, ...workforceBranchFilter(requireRequestScope(req)) });
    if (!table) throw new AppError('Table not found.', 404);
    res.json({ success: true, message: 'Table deleted successfully' });
});

export const seedTables = asyncHandler(async (req, res) => {
    const target = branchForCreate(req);
    const seeded = await runTransactionWithRetry(async session => {
        const branch = await BranchModel.findOneAndUpdate(target, { $inc: { __v: 1 } }, { session });
        if (!branch) throw new AppError('Branch not found.', 404);
        if (await TableModel.exists({ branchId: branch._id }).session(session)) return false;
        await TableModel.insertMany(Array.from({ length: 10 }, (_, i) => ({
            tableNumber: i + 1, capacity: 4, type: 'family', branchId: branch._id,
        })), { session });
        return true;
    });
    res.status(seeded ? 201 : 200).json({ success: true, message: seeded ? 'Tables seeded' : 'Tables already exist' });
});

export const getTablesWithStatus = asyncHandler(async (req, res) => {
    const scope = requireRequestScope(req);
    const branches = workforceBranchFilter(scope);
    const date = req.query.date ? new Date(String(req.query.date)) : new Date();
    if (!Number.isFinite(date.getTime())) throw new AppError('Invalid date.', 400);
    date.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);
    const [tables, bookings, orders] = await Promise.all([
        TableModel.find({ ...branches, isActive: true }).populate('branchId', 'name city').sort({ tableNumber: 1 }).lean(),
        TableBookingModel.find({ ...branches, date: { $gte: date, $lt: end }, status: { $in: ['pending', 'confirmed', 'seated'] } })
            .select('branchId table date name time duration guests status specialRequest').sort({ time: 1 }).lean(),
        OrderModel.find({ restaurantId: scope.restaurantId, ...branches, orderType: 'dinein',
            orderStatus: { $in: ['CREATED', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED'] } })
            .select('orderCode tableNumber orderStatus customerName branchId').lean(),
    ]);
    const bookingsByTable = new Map<string, typeof bookings>();
    for (const booking of bookings) {
        const key = String(booking.branchId) + '/' + String(booking.table);
        const group = bookingsByTable.get(key) ?? [];
        group.push(booking);
        bookingsByTable.set(key, group);
    }
    const ordersByTable = new Map<string, typeof orders[number]>();
    for (const order of orders) {
        const key = String(order.branchId) + '/' + order.tableNumber;
        if (!ordersByTable.has(key)) ordersByTable.set(key, order);
    }
    const now = Date.now();
    const data = tables.map(table => {
        const branch = String(table.branchId?._id);
        const group = bookingsByTable.get(branch + '/' + String(table._id)) ?? [];
        const order = ordersByTable.get(branch + '/' + table.tableNumber);
        let status = 'available';
        for (const booking of group) {
            const start = bookingStart(booking.date, booking.time).getTime();
            if (now > start + ((booking.duration || 60) + 15) * 60_000) status = 'no_show';
            else if (now >= start - 15 * 60_000) {
                status = booking.status === 'seated' ? 'occupied' : 'reserved';
                break;
            }
        }
        return { ...table, status: order ? 'occupied' : status,
            bookings: group.map(b => ({ bookingId: b._id, name: b.name, guests: b.guests, time: b.time,
                status: b.status, duration: b.duration, specialRequest: b.specialRequest })),
            currentOrder: order ? { orderCode: order.orderCode, orderStatus: order.orderStatus, customerName: order.customerName } : null };
    });
    res.json({ success: true, data });
});
