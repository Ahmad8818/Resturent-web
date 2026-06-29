import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { ProductService as MenuService } from './product.service';
import { ApiResponse } from '../../utils/ApiResponse';

// ─── GET /api/menu ─────────────────────────────────────────────────────────────
export const getAllMenuItems = asyncHandler(async (req: Request, res: Response) => {
    // const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchIdFromHeader =
(req.headers['x-branch-id'] as string) 
||
(req.query.branchId as string);
    const data = await MenuService.getAllMenuItems(req.query as Record<string, string>, req.user, branchIdFromHeader);
    res.status(200).json(new ApiResponse('Menu items fetched successfully.', data));
});

// ─── GET /api/menu/featured ────────────────────────────────────────────────────
export const getFeaturedItems = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchIdFromQuery = (req.query.branchId as string) || '';
    const restaurantIdFromHeader = (req.headers['x-restaurant-id'] as string) || '';
    const restaurantIdFromQuery = (req.query.restaurantId as string) || '';
    const branchId = branchIdFromHeader || branchIdFromQuery;
    const restaurantId = restaurantIdFromHeader || restaurantIdFromQuery;
    const data = await MenuService.getFeaturedItems(req.user, branchId, restaurantId);
    res.status(200).json(new ApiResponse('Featured items fetched successfully.', data));
});

// ─── GET /api/menu/deals ─────────────────────────────────────────────────────
export const getDealsItems = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchIdFromQuery = (req.query.branchId as string) || '';
    const restaurantIdFromHeader = (req.headers['x-restaurant-id'] as string) || '';
    const restaurantIdFromQuery = (req.query.restaurantId as string) || '';
    const branchId = branchIdFromHeader || branchIdFromQuery;
    const restaurantId = restaurantIdFromHeader || restaurantIdFromQuery;
    const data = await MenuService.getDealsItems(req.user, branchId, restaurantId);
    res.status(200).json(new ApiResponse('Deals items fetched successfully.', data));
});

// ─── GET /api/menu/:id ─────────────────────────────────────────────────────────
export const getMenuItem = asyncHandler(async (req: Request, res: Response) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const data = await MenuService.getMenuItem(req.params.id as string, req.user, branchIdFromHeader);
    res.status(200).json(new ApiResponse('Menu item fetched successfully.', data));
});

// ─── POST /api/menu ────────────────────────────────────────────────────────────
export const createMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) return next(new AppError('Item image is required.', 400));
    // const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchIdFromHeader =
(req.headers['x-branch-id'] as string)
||
req.user.branchId?.toString();
    
    // Get restaurantId from user context or header
    let restaurantId = req.user?.restaurantId;
    if (!restaurantId) {
        const restaurantIdFromHeader = (req.headers['x-restaurant-id'] as string) || '';
        if (restaurantIdFromHeader) {
            restaurantId = new Types.ObjectId(restaurantIdFromHeader);
        }
    }
    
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