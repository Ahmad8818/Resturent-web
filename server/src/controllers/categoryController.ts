import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import CategoryModel from '../models/Category';
import cloudinary from '../config/cloudinary';
import streamifier from 'streamifier';

// ─── Helper: upload buffer to Cloudinary ─────────────────────────────────────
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

// ─── GET /api/categories ───────────────────────────────────────────────────────
export const getAllCategories = asyncHandler(async (_req: Request, res: Response) => {
    const categories = await CategoryModel.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({
        success: true,
        message: 'Categories fetched successfully.',
        data: {
            categories,
            results: categories.length,
        },
    });
});

// ─── GET /api/categories/:id ──────────────────────────────────────────────────
export const getCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category || !category.isActive) {
        return next(new AppError('Category not found.', 404));
    }
    res.status(200).json({
        success: true,
        message: 'Category fetched successfully.',
        data: category,
    });
});

// ─── POST /api/categories ─────────────────────────────────────────────────────
export const createCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name } = req.body;
    if (!name) return next(new AppError('Category name is required.', 400));

    let imageUrl = '';
    if (req.file) {
        imageUrl = await uploadToCloudinary(req.file.buffer, 'restaurant/categories');
    }

    const category = await CategoryModel.create({ ...req.body, image: imageUrl });
    res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        data: category,
    });
});

// ─── PATCH /api/categories/:id ────────────────────────────────────────────────
export const updateCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category) return next(new AppError('Category not found.', 404));

    if (req.file) {
        // Delete old image from Cloudinary
        if (category.image) {
            const parts = category.image.split('/');
            const file = parts[parts.length - 1];
            const folder = parts[parts.length - 2];
            await cloudinary.uploader.destroy(`${folder}/${file.split('.')[0]}`);
        }
        req.body.image = await uploadToCloudinary(req.file.buffer, 'restaurant/categories');
    }

    const updated = await CategoryModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        success: true,
        message: 'Category updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/categories/:id (soft) ────────────────────────────────────────
export const deleteCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category) return next(new AppError('Category not found.', 404));

    category.isActive = false;
    await category.save();

    res.status(200).json({
        success: true,
        message: 'Category deleted successfully.',
        data: null,
    });
});
