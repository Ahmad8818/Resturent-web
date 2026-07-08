import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { ApiResponse } from '../../utils/ApiResponse';
import { DealService } from './deal.service';
import { DealAnalyticsService } from './dealAnalytics.service';

export const createDeal = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const imageBuffer = req.file?.buffer;
    const deal = await DealService.createDeal(req.user, req.body, imageBuffer);
    res.status(201).json(new ApiResponse('Deal created successfully', deal));
});

export const getDeals = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const result = await DealService.getDeals(req.query as any, req.user, branchIdFromHeader);
    res.status(200).json(new ApiResponse('Deals fetched successfully', result));
});

export const getDealById = asyncHandler(async (req: Request, res: Response) => {
    const deal = await DealService.getDealById(req.params.id as string, req.user);
    res.status(200).json(new ApiResponse('Deal details fetched successfully', deal));
});

export const updateDeal = asyncHandler(async (req: Request, res: Response) => {
    const imageBuffer = req.file?.buffer;
    const deal = await DealService.updateDeal(req.params.id as string, req.user, req.body, imageBuffer);
    res.status(200).json(new ApiResponse('Deal updated successfully', deal));
});

export const deleteDeal = asyncHandler(async (req: Request, res: Response) => {
    await DealService.deleteDeal(req.params.id as string, req.user);
    res.status(200).json(new ApiResponse('Deal soft-deleted successfully', null));
});

export const updateDealStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    if (!status || !['ACTIVE', 'INACTIVE'].includes(status)) {
        return next(new AppError('Status must be ACTIVE or INACTIVE', 400));
    }

    const deal = status === 'ACTIVE' 
        ? await DealService.activateDeal(req.params.id as string, req.user)
        : await DealService.deactivateDeal(req.params.id as string, req.user);

    res.status(200).json(new ApiResponse(`Deal status updated to ${status} successfully`, deal));
});

export const getDealProfitReport = asyncHandler(async (req: Request, res: Response) => {
    const deal = await DealService.getDealById(req.params.id as string, req.user);
    if (!deal) {
        throw new AppError('Deal not found', 404);
    }

    const report = {
        dealId: deal._id,
        name: deal.name,
        type: deal.type,
        sellingPrice: deal.sellingPrice,
        costPrice: deal.costPrice,
        profitAmount: deal.profitAmount,
        profitPercentage: deal.profitPercentage,
        analytics: {
            totalUsed: deal.totalUsed,
            totalOrders: deal.totalOrders,
            totalRevenue: deal.totalRevenue,
            totalCost: deal.totalCost,
            totalProfit: deal.totalProfit
        }
    };

    res.status(200).json(new ApiResponse('Deal profit report fetched successfully', report));
});

export const getRestaurantDealAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const restaurantId = req.user?.restaurantId?.toString();
    if (!restaurantId) {
        throw new AppError('User is not associated with a restaurant tenant', 403);
    }
    const analytics = await DealAnalyticsService.getDealAnalytics(restaurantId);
    res.status(200).json(new ApiResponse('Restaurant deal analytics fetched successfully', analytics));
});
