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
    const scope = req.scope;
    if (!scope?.restaurantId) {
        throw new AppError('Restaurant context is required for analytics', 400);
    }
    if (scope.mode === 'restaurant-wide') {
        throw new AppError('Tenant-wide analytics requires an explicit report implementation', 400);
    }
    const branchId = scope.selectedBranchId;
    if (!branchId) throw new AppError('Branch context is required for analytics', 400);

    const filters = parseFilters(req);

    if (filters.fromDate) {
        const days = ((filters.toDate ?? new Date()).getTime() - filters.fromDate.getTime()) / 86400000;
        if (days < 0 || days > 366) throw new AppError('Select an analytics range of up to one year.', 400);
    }
    const [overview, chartData, breakdown] = await Promise.all([
        AnalyticsService.getOverviewStats({ restaurantId: scope.restaurantId, branchId }, filters),
        AnalyticsService.getChartData({ restaurantId: scope.restaurantId, branchId }, filters),
        AnalyticsService.getOrderTypeBreakdown({ restaurantId: scope.restaurantId, branchId }, filters)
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
    const scope = req.scope;
    if (!scope?.restaurantId) throw new AppError('Restaurant context is required for analytics', 400);
    if (scope.mode === 'restaurant-wide') {
        throw new AppError('Tenant-wide analytics requires an explicit report implementation', 400);
    }
    const branchId = scope.selectedBranchId;
    if (!branchId) throw new AppError('Branch context is required for analytics', 400);

    const filters = parseFilters(req);
    const limit = Number(req.query.limit ?? 10);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new AppError('Limit must be between 1 and 50.', 400);

    const topProducts = await AnalyticsService.getTopSellingProducts({ restaurantId: scope.restaurantId, branchId }, filters, limit);

    res.status(200).json(
        new ApiResponse('Top selling products retrieved successfully', topProducts)
    );
});

/**
 * Get order type breakdown
 * Query params: fromDate, toDate
 */
export const getOrderTypeBreakdown = asyncHandler(async (req: Request, res: Response) => {
    const scope = req.scope;
    if (!scope?.restaurantId) throw new AppError('Restaurant context is required for analytics', 400);
    if (scope.mode === 'restaurant-wide') {
        throw new AppError('Tenant-wide analytics requires an explicit report implementation', 400);
    }
    const branchId = scope.selectedBranchId;
    if (!branchId) throw new AppError('Branch context is required for analytics', 400);

    const filters = parseFilters(req);
    const breakdown = await AnalyticsService.getOrderTypeBreakdown({ restaurantId: scope.restaurantId, branchId }, filters);

    res.status(200).json(
        new ApiResponse('Order type breakdown retrieved successfully', breakdown)
    );
});
