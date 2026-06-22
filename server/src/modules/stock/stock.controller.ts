import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { ApiResponse } from '../../utils/ApiResponse';
import StockLogModel from './stockLog.model';
import StockReservationModel from './stockReservation.model';
import '../order/order.model'; // Register Order model schema for mongoose populate

export const getStockLogs = asyncHandler(async (req: Request, res: Response) => {
    const { enforceBranchScope } = await import('../../utils/security');
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const { type, source, itemId } = req.query;

    let query: any = {};

    if (type) query.type = type;
    if (source) query.source = source;
    if (itemId) query.itemId = itemId;

    query = enforceBranchScope(query, req.user, branchIdFromHeader);

    const logs = await StockLogModel.find(query)
        .populate('itemId', 'name unit')
        .populate('createdBy', 'name email role')
        .sort({ createdAt: -1 })
        .limit(100);

    res.status(200).json(new ApiResponse('Stock logs retrieved successfully', logs));
});

export const getReservations = asyncHandler(async (req: Request, res: Response) => {
    const { enforceBranchScope } = await import('../../utils/security');
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    
    const query = enforceBranchScope({}, req.user, branchIdFromHeader);

    const reservations = await StockReservationModel.find(query)
        .populate({
            path: 'orderId',
            select: 'orderCode orderStatus totalAmount paymentStatus'
        })
        .populate('items.inventoryItemId', 'name sku unit')
        .sort({ createdAt: -1 })
        .limit(100);

    res.status(200).json(new ApiResponse('Stock reservations retrieved successfully', reservations));
});
