import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { ProductService as MenuService } from './product.service';
import { ApiResponse } from '../../utils/ApiResponse';

// ─── GET /api/menu ─────────────────────────────────────────────────────────────
export const getAllMenuItems = asyncHandler(async (req: Request, res: Response) => {
    const data = await MenuService.getAllMenuItems(req.query, req.scope);
    res.status(200).json(new ApiResponse('Menu items fetched successfully.', data));
});

// ─── GET /api/menu/featured ────────────────────────────────────────────────────
export const getFeaturedItems = asyncHandler(async (req: Request, res: Response) => {
    const data = await MenuService.getFeaturedItems(req.scope);
    res.status(200).json(new ApiResponse('Featured items fetched successfully.', data));
});

// ─── GET /api/menu/deals ─────────────────────────────────────────────────────
export const getDealsItems = asyncHandler(async (req: Request, res: Response) => {
    const data = await MenuService.getDealsItems(req.scope);
    res.status(200).json(new ApiResponse('Deals items fetched successfully.', data));
});

// ─── GET /api/menu/:id ─────────────────────────────────────────────────────────
export const getMenuItem = asyncHandler(async (req: Request, res: Response) => {
    const data = await MenuService.getMenuItem(req.params.id as string, req.scope);
    res.status(200).json(new ApiResponse('Menu item fetched successfully.', data));
});

// ─── POST /api/menu ────────────────────────────────────────────────────────────
export const createMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) return next(new AppError('Item image is required.', 400));
    if (!req.user) return next(new AppError('Authentication required.', 401));
    const branchIdFromHeader = req.scope?.selectedBranchId;
    if (!branchIdFromHeader) return next(new AppError('Verified branch scope is required.', 400));
    const restaurantId = req.scope?.restaurantId
        ? new Types.ObjectId(req.scope.restaurantId)
        : undefined;
    if (!restaurantId) return next(new AppError('Verified restaurant scope is required.', 400));
    
    const data = await MenuService.createMenuItem(req.user, restaurantId, req.body, req.file.buffer, branchIdFromHeader);
    res.status(201).json(new ApiResponse('Menu item created successfully.', data));
});

// ─── PATCH /api/menu/:id ───────────────────────────────────────────────────────
export const updateMenuItem = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const data = await MenuService.updateMenuItem(req.params.id as string, req.body, req.file?.buffer, req.user, branchIdFromHeader);
    res.status(200).json(new ApiResponse('Menu item updated successfully.', data));
});

// ─── DELETE /api/menu/:id (hard delete) ───────────────────────────────────────
export const deleteMenuItem = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    await MenuService.deleteMenuItem(req.params.id as string, req.user, branchIdFromHeader);
    res.status(200).json(new ApiResponse('Menu item deleted successfully from both DB and Cloudinary.', null));
});


// note: test code
