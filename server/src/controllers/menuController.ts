import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import MenuItemModel from '../models/MenuItem';
import RestaurantModel from '../models/Restaurant';
import ApiFeatures from '../utils/apiFeatures';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// Removed local uploadToCloudinary helper

// ─── GET /api/menu ─────────────────────────────────────────────────────────────
export const getAllMenuItems = asyncHandler(async (req: Request, res: Response) => {
    const baseQuery = MenuItemModel.find({ isAvailable: true }).populate('category', 'name image');
    const features = new ApiFeatures(baseQuery, req.query as Record<string, string>)
        .filter()
        .search()
        .sort()
        .limitFields()
        .paginate();

    const items = await features.query;
    const total = await MenuItemModel.countDocuments({ isAvailable: true });

    res.status(200).json({
        success: true,
        message: 'Menu items fetched successfully.',
        data: {
            items,
            total,
            results: items.length,
        },
    });
});

// ─── GET /api/menu/featured ────────────────────────────────────────────────────
export const getFeaturedItems = asyncHandler(async (_req: Request, res: Response) => {
    const items = await MenuItemModel.find({ isAvailable: true, featured: true })
        .populate('category', 'name')
        .sort({ averageRating: -1 })
        .limit(10);

    res.status(200).json({
        success: true,
        message: 'Featured items fetched successfully.',
        data: {
            items,
            results: items.length,
        },
    });
});

// ─── GET /api/menu/deals ───────────────────────────────────────────────────────
export const getDealsItems = asyncHandler(async (_req: Request, res: Response) => {
    const items = await MenuItemModel.find({ isAvailable: true, isDeal: true })
        .populate('category', 'name')
        .sort({ createdAt: -1 })
        .limit(10);

    res.status(200).json({
        success: true,
        message: 'Deals items fetched successfully.',
        data: {
            items,
            results: items.length,
        },
    });
});

// ─── GET /api/menu/:id ─────────────────────────────────────────────────────────
export const getMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id).populate('category', 'name image');
    if (!item || !item.isAvailable) {
        return next(new AppError('Menu item not found.', 404));
    }
    res.status(200).json({
        success: true,
        message: 'Menu item fetched successfully.',
        data: item,
    });
});

// ─── POST /api/menu ────────────────────────────────────────────────────────────
export const createMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) return next(new AppError('Item image is required.', 400));

    // Get restaurant owned by authenticated admin
    const restaurant = await RestaurantModel.findOne({ owner: req.user?._id });
    if (!restaurant) {
        return next(new AppError('No restaurant found for this admin. Please contact support.', 404));
    }

    const uploadResult = await uploadImage(req.file.buffer, 'restaurant/menu');

    // Parse arrays sent as JSON strings from form-data
    if (typeof req.body.ingredients === 'string') {
        try { req.body.ingredients = JSON.parse(req.body.ingredients); } catch { req.body.ingredients = []; }
    }
    if (typeof req.body.tags === 'string') {
        try { req.body.tags = JSON.parse(req.body.tags); } catch { req.body.tags = []; }
    }

    const item = await MenuItemModel.create({ ...req.body, image: uploadResult, restaurant: restaurant._id });
    res.status(201).json({
        success: true,
        message: 'Menu item created successfully.',
        data: item,
    });
});

// ─── PATCH /api/menu/:id ───────────────────────────────────────────────────────
export const updateMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id);
    if (!item) return next(new AppError('Menu item not found.', 404));

    if (req.file) {
        // Remove old image from Cloudinary safely
        if (item.image?.public_id) {
            await deleteImage(item.image.public_id);
        }
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/menu');
    }

    const updated = await MenuItemModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        success: true,
        message: 'Menu item updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/menu/:id (hard delete) ───────────────────────────────────────
export const deleteMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id);
    if (!item) return next(new AppError('Menu item not found.', 404));

    try {
        // 1. Delete associated image from Cloudinary
        if (item.image?.public_id) {
            await deleteImage(item.image.public_id);
        }

        // 2. Permanently delete from database
        await MenuItemModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Menu item deleted successfully from both DB and Cloudinary.',
            data: null,
        });
    } catch (error) {
        console.error('Delete Error:', error);
        return next(new AppError('Failed to delete menu item. Please try again.', 500));
    }
});
