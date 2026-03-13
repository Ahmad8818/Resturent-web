import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import MenuItemModel from '../models/MenuItem';
import ApiFeatures from '../utils/apiFeatures';
import cloudinary from '../config/cloudinary';
import streamifier from 'streamifier';

const uploadToCloudinary = (buffer: Buffer, folder: string): Promise<string> =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, use_filename: true, unique_filename: true },
            (err, result) => {
                if (err || !result) return reject(err);
                resolve(result.secure_url);
            },
        );
        streamifier.createReadStream(buffer).pipe(stream);
    });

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
    const items = await MenuItemModel.find({ isAvailable: true, averageRating: { $gte: 4 } })
        .populate('category', 'name')
        .sort({ averageRating: -1 })
        .limit(8);

    res.status(200).json({
        success: true,
        message: 'Featured items fetched successfully.',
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

    const imageUrl = await uploadToCloudinary(req.file.buffer, 'restaurant/menu');

    // Parse arrays sent as JSON strings from form-data
    if (typeof req.body.ingredients === 'string') {
        try { req.body.ingredients = JSON.parse(req.body.ingredients); } catch { req.body.ingredients = []; }
    }
    if (typeof req.body.tags === 'string') {
        try { req.body.tags = JSON.parse(req.body.tags); } catch { req.body.tags = []; }
    }

    const item = await MenuItemModel.create({ ...req.body, image: imageUrl });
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
        // Remove old image from Cloudinary
        if (item.image) {
            const parts = item.image.split('/');
            const file = parts[parts.length - 1];
            const folder = parts[parts.length - 2];
            await cloudinary.uploader.destroy(`${folder}/${file.split('.')[0]}`);
        }
        req.body.image = await uploadToCloudinary(req.file.buffer, 'restaurant/menu');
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

// ─── DELETE /api/menu/:id (soft delete) ───────────────────────────────────────
export const deleteMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id);
    if (!item) return next(new AppError('Menu item not found.', 404));

    item.isAvailable = false;
    await item.save();

    res.status(200).json({
        success: true,
        message: 'Menu item deleted successfully.',
        data: null,
    });
});
