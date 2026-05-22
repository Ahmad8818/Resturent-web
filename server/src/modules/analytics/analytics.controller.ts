import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { ApiResponse } from '../../utils/ApiResponse';
import { AnalyticsService, AnalyticsFilterOptions } from './analytics.service';
import AppError from '../../utils/AppError';

/**
 * Parse filter parameters from request query
 */
const parseFilters = (req: Request): AnalyticsFilterOptions => {
    const filters: AnalyticsFilterOptions = {};

    if (req.query.orderType) {
        const orderType = req.query.orderType as string;
        if (['dinein', 'takeaway', 'online'].includes(orderType)) {
            filters.orderType = orderType as 'dinein' | 'takeaway' | 'online';
        }
    }

    if (req.query.fromDate) {
        const fromDate = new Date(req.query.fromDate as string);
        if (!isNaN(fromDate.getTime())) {
            filters.fromDate = fromDate;
        }
    }

    if (req.query.toDate) {
        const toDate = new Date(req.query.toDate as string);
        if (!isNaN(toDate.getTime())) {
            filters.toDate = toDate;
        }
    }

    return filters;
};

export const getAnalyticsOverview = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.branchId || process.env.DEFAULT_BRANCH_ID || process.env.DEFAULT_RESTAURANT_ID;

    if (!branchId) {
        throw new AppError('Branch context is required for analytics', 400);
    }

    const filters = parseFilters(req);

    const [overview, chartData, breakdown] = await Promise.all([
        AnalyticsService.getOverviewStats(branchId, filters),
        AnalyticsService.getChartData(branchId, filters),
        AnalyticsService.getOrderTypeBreakdown(branchId, filters)
    ]);

    res.status(200).json(
        new ApiResponse('Analytics overview retrieved successfully', {
            overview,
            chartData,
            breakdown
        })
    );
});

/**
 * Get top selling products
 * Query params: orderType, fromDate, toDate, limit
 */
export const getTopSellingProducts = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.branchId || process.env.DEFAULT_BRANCH_ID || process.env.DEFAULT_RESTAURANT_ID;

    if (!branchId) {
        throw new AppError('Branch context is required for analytics', 400);
    }

    const filters = parseFilters(req);
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50); // Cap at 50

    const topProducts = await AnalyticsService.getTopSellingProducts(branchId, filters, limit);

    res.status(200).json(
        new ApiResponse('Top selling products retrieved successfully', topProducts)
    );
});

/**
 * Get order type breakdown
 * Query params: fromDate, toDate
 */
export const getOrderTypeBreakdown = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.branchId || process.env.DEFAULT_BRANCH_ID || process.env.DEFAULT_RESTAURANT_ID;

    if (!branchId) {
        throw new AppError('Branch context is required for analytics', 400);
    }

    const filters = parseFilters(req);
    const breakdown = await AnalyticsService.getOrderTypeBreakdown(branchId, filters);

    res.status(200).json(
        new ApiResponse('Order type breakdown retrieved successfully', breakdown)
    );
});
