import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import CategoryModel from '../models/Category';
import { uploadImage, deleteImage } from '../services/cloudinaryService';
import { enforceBranchScope } from '../utils/security';

function categoryScope(req: Request) {
    const scope = req.scope;
    if (!scope?.restaurantId) throw new AppError('A verified restaurant is required.', 403);
    return { restaurantId: scope.restaurantId, isActive: true,
        branchId: scope.selectedBranchId ?? { $in: [...scope.allowedBranchIds, null] } };
}

// ─── GET /api/categories ───────────────────────────────────────────────────────
export const getAllCategories = asyncHandler(async (req: Request, res: Response) => {
    const categories = await CategoryModel.find(categoryScope(req))
        .select(req.scope?.userId === 'public' ? 'name description image.url restaurantId branchId' : '-__v').sort({ name: 1 });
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
    const category = await CategoryModel.findOne({ ...categoryScope(req), _id: req.params.id });
    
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

    const restaurantId = req.scope?.restaurantId;
    const branchId = req.scope?.selectedBranchId;
    if (!restaurantId || !branchId) {
        return next(new AppError('Verified restaurant and branch scope are required.', 400));
    }

    if (req.file) {
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/categories');
    }

    // Add restaurantId and branchId to the request body
    req.body.restaurantId = new Types.ObjectId(restaurantId);
    req.body.branchId = new Types.ObjectId(branchId);

    const category = await CategoryModel.create(req.body);
    res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        data: category,
    });
});

// ─── PATCH /api/categories/:id ────────────────────────────────────────────────
export const updateCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const scope = req.scope;
    if (!scope?.restaurantId || !scope.selectedBranchId) {
        return next(new AppError('Verified restaurant and branch scope are required.', 400));
    }
    const filter = enforceBranchScope(
        { _id: req.params.id },
        req.user,
        scope.selectedBranchId,
        scope.restaurantId,
        scope,
    );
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

    const updated = await CategoryModel.findOneAndUpdate({
        _id: req.params.id,
        restaurantId: scope.restaurantId,
        branchId: scope.selectedBranchId,
    }, req.body, {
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
    const scope = req.scope;
    if (!scope?.restaurantId || !scope.selectedBranchId) {
        return next(new AppError('Verified restaurant and branch scope are required.', 400));
    }
    const filter = enforceBranchScope(
        { _id: req.params.id },
        req.user,
        scope.selectedBranchId,
        scope.restaurantId,
        scope,
    );
    const category = await CategoryModel.findOne(filter);
    if (!category) return next(new AppError('Category not found.', 404));

    try {
        // 1. Delete image from Cloudinary if it exists
        if (category.image?.public_id) {
            await deleteImage(category.image.public_id);
        }

        // 2. Permanently delete from database
        await CategoryModel.findOneAndDelete({
            _id: req.params.id,
            restaurantId: scope.restaurantId,
            branchId: scope.selectedBranchId,
        });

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
