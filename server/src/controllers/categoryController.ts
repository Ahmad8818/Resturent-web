import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import CategoryModel from '../models/Category';
import { uploadImage, deleteImage } from '../services/cloudinaryService';
import { enforceBranchScope } from '../utils/security';

// Removed local uploadToCloudinary helper

// ─── GET /api/categories ───────────────────────────────────────────────────────
export const getAllCategories = asyncHandler(async (req: Request, res: Response) => {
    // Filter by restaurant/branch for public requests
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchIdFromQuery = (req.query.branchId as string) || '';
    const restaurantIdFromHeader = (req.headers['x-restaurant-id'] as string) || '';
    const restaurantIdFromQuery = (req.query.restaurantId as string) || '';
    const branchId = branchIdFromHeader || branchIdFromQuery;
    const restaurantId = restaurantIdFromHeader || restaurantIdFromQuery;
    const filter = enforceBranchScope({}, req.user, branchId, restaurantId);
    filter.isActive = true;
    
    const categories = await CategoryModel.find(filter).sort({ name: 1 });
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
    // Get category with restaurant filter
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const branchIdFromQuery = (req.query.branchId as string) || '';
    const restaurantIdFromHeader = (req.headers['x-restaurant-id'] as string) || '';
    const restaurantIdFromQuery = (req.query.restaurantId as string) || '';
    const branchId = branchIdFromHeader || branchIdFromQuery;
    const restaurantId = restaurantIdFromHeader || restaurantIdFromQuery;
    const filter = enforceBranchScope({ _id: req.params.id }, req.user, branchId, restaurantId);
    const category = await CategoryModel.findOne(filter);
    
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

    // Get restaurantId from user context or header
    let restaurantId = req.user?.restaurantId;
    if (!restaurantId) {
        const restaurantIdFromHeader = (req.headers['x-restaurant-id'] as string) || '';
        if (restaurantIdFromHeader) {
            restaurantId = new Types.ObjectId(restaurantIdFromHeader);
        } else {
            return next(new AppError('Restaurant context is required.', 400));
        }
    }

    // Get branchId from header
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    if (!branchIdFromHeader) {
        return next(new AppError('Branch context is required (x-branch-id header missing).', 400));
    }

    if (req.file) {
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/categories');
    }

    // Add restaurantId and branchId to the request body
    req.body.restaurantId = restaurantId;
    req.body.branchId = new Types.ObjectId(branchIdFromHeader);

    const category = await CategoryModel.create(req.body);
    res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        data: category,
    });
});

// ─── PATCH /api/categories/:id ────────────────────────────────────────────────
export const updateCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
    const filter = enforceBranchScope({ _id: req.params.id }, req.user, branchIdFromHeader);
    const category = await CategoryModel.findOne(filter);
    if (!category) return next(new AppError('Category not found.', 404));

    // Prevent updating restaurantId and branchId
    delete req.body.restaurantId;
    delete req.body.branchId;

    if (req.file) {
        // Delete old image from Cloudinary safely
        if (category.image?.public_id) {
            await deleteImage(category.image.public_id);
        }
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/categories');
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

// ─── DELETE /api/categories/:id (hard delete) ────────────────────────────────
export const deleteCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const filter = enforceBranchScope({ _id: req.params.id }, req.user);
    const category = await CategoryModel.findOne(filter);
    if (!category) return next(new AppError('Category not found.', 404));

    try {
        // 1. Delete image from Cloudinary if it exists
        if (category.image?.public_id) {
            await deleteImage(category.image.public_id);
        }

        // 2. Permanently delete from database
        await CategoryModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Category and associated image deleted permanently.',
            data: null,
        });
    } catch (error) {
        console.error('Delete Error:', error);
        return next(new AppError('Failed to delete category and associated media.', 500));
    }
});
