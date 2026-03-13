import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import UserModel from '../models/User';

// ─── GET /api/users ───────────────────────────────────────────────────────────
export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
    const users = await UserModel.find().sort({ createdAt: -1 });
    
    res.status(200).json({
        success: true,
        message: 'Users fetched successfully.',
        data: users
    });
});

// ─── GET /api/users/:id ───────────────────────────────────────────────────────
export const getUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const user = await UserModel.findById(req.params.id);
    if (!user) {
        return next(new AppError('User not found.', 404));
    }
    
    res.status(200).json({
        success: true,
        message: 'User fetched successfully.',
        data: user
    });
});

// ─── PATCH /api/users/:id/status ──────────────────────────────────────────────
export const updateUserStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    if (!['Active', 'Inactive', 'Suspended'].includes(status)) {
        return next(new AppError('Invalid status.', 400));
    }

    const user = await UserModel.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
    );

    if (!user) {
        return next(new AppError('User not found.', 404));
    }

    res.status(200).json({
        success: true,
        message: `User status updated to ${status}.`,
        data: user
    });
});

// ─── GET /api/users/search ─────────────────────────────────────────────────────
export const searchUsers = asyncHandler(async (req: Request, res: Response) => {
    const { q } = req.query;
    if (!q) {
        return res.status(200).json({ success: true, data: [] });
    }

    const users = await UserModel.find({
        $or: [
            { name: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } }
        ]
    }).limit(20);

    res.status(200).json({
        success: true,
        message: 'Users found.',
        data: users
    });
});
