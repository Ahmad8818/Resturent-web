import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import ChefModel from '../models/Chef';
const publicFields = 'name role specialty experienceYears bio quote image.url signatureDishes awards socialLinks';



// ─── GET /api/chefs ────────────────────────────────────────────────────────────
export const getAllChefs = asyncHandler(async (_req: Request, res: Response) => {
    const chefs = await ChefModel.find({ isActive: true }).select(publicFields).sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        message: 'Chefs fetched successfully.',
        data: {
            chefs,
            results: chefs.length,
        },
    });
});

// ─── GET /api/chefs/:id ────────────────────────────────────────────────────────
export const getChef = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const chef = await ChefModel.findOne({ _id: req.params.id, isActive: true }).select(publicFields);
    if (!chef) return next(new AppError('Chef not found.', 404));
    res.status(200).json({
        success: true,
        message: 'Chef fetched successfully.',
        data: chef,
    });
});

// The biography collection has no owner field, and workforce admins represent individual tenants.
export const editingUnavailable = asyncHandler(async () => {
    throw new AppError('Chef profile editing is unavailable until ownership is established.', 503);
});
