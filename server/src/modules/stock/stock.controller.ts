import { Types } from 'mongoose';
import { z } from 'zod';
import asyncHandler from '../../utils/asyncHandler';
import { ApiResponse } from '../../utils/ApiResponse';
import AppError from '../../utils/AppError';
import { requireRequestScope, workforceBranchFilter } from '../../utils/authorizationScope';
import StockLogModel from './stockLog.model';
import StockReservationModel from './stockReservation.model';
import '../order/order.model';
import InventoryItemModel from '../inventory/inventory.model';

const filters = z.object({ type: z.enum(['IN', 'OUT']).optional(),
    source: z.enum(['ORDER', 'MANUAL', 'WASTAGE', 'PURCHASE']).optional(), itemId: z.string().regex(/^[a-f0-9]{24}$/i).optional() });

export const getStockLogs = asyncHandler(async (req, res) => {
    const scope = requireRequestScope(req);
    const parsed = filters.safeParse(req.query);
    if (!parsed.success) throw new AppError('Invalid stock history filter.', 400);
    const logs = await StockLogModel.find({ ...workforceBranchFilter(scope), ...parsed.data })
        .populate({ path: 'itemId', select: 'name unit', match: (row: { branchId: Types.ObjectId }) =>
            ({ restaurantId: scope.restaurantId, branchId: row.branchId }) })
        .populate({ path: 'createdBy', select: 'name email role', match: (row: { branchId: Types.ObjectId }) =>
            ({ $or: [{ restaurantId: scope.restaurantId, branchId: row.branchId }, { _id: scope.userId }] }) })
        .sort({ createdAt: -1 }).limit(100);
    res.json(new ApiResponse('Stock logs retrieved successfully', logs));
});

export const getReservations = asyncHandler(async (req, res) => {
    const scope = requireRequestScope(req);
    const match = (row: { branchId: Types.ObjectId }) => ({ restaurantId: scope.restaurantId, branchId: row.branchId });
    const reservations = await StockReservationModel.find(workforceBranchFilter(scope))
        .populate({ path: 'orderId', select: 'orderCode orderStatus totalAmount paymentStatus', match })
        .sort({ createdAt: -1 }).limit(100).lean();
    const items = await InventoryItemModel.find({ ...workforceBranchFilter(scope), restaurantId: scope.restaurantId,
        _id: { $in: reservations.flatMap(row => row.items.map(item => item.inventoryItemId)) },
    }).select('branchId name sku unit').lean();
    const byId = new Map(items.map(item => [String(item._id), item]));
    const data = reservations.map(row => ({ ...row, items: row.items.map(line => {
        const item = byId.get(String(line.inventoryItemId));
        return { ...line, inventoryItemId: item && String(item.branchId) === String(row.branchId)
            ? { _id: item._id, name: item.name, sku: item.sku, unit: item.unit } : null };
    }) }));
    res.json(new ApiResponse('Stock reservations retrieved successfully', data));
});
