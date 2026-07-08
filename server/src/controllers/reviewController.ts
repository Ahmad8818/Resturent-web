import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import ReviewModel from '../models/Review';
import UserModel from '../models/User';
import { ReviewService } from '../modules/review/review.service';
import MenuItemModel from '../modules/product/product.model';
import OrderModel from '../modules/order/order.model';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// ─── POST /api/reviews ────────────────────────────────────────────────────────
export const createReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { review, rating, menuItemId, dealId, reviewType } = req.body;

    if (!menuItemId && !dealId) {
        return next(new AppError('Either menuItemId or dealId is required.', 400));
    }

    if (menuItemId && dealId) {
        return next(new AppError('Provide either menuItemId or dealId, not both.', 400));
    }

    if (menuItemId) {
        const item = await MenuItemModel.findById(menuItemId);
        if (!item) return next(new AppError('Menu item not found.', 404));
    }

    const newReview = await ReviewService.createReview({
        review,
        rating,
        menuItemId,
        dealId,
        reviewType,
        userId: req.user?._id.toString(),
    });

    res.status(201).json({
        success: true,
        message: 'Review created successfully.',
        data: newReview,
    });
});

// ─── GET /api/reviews/pending ───────────────────────────────────────────────
export const getPendingReviewOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const branchId = req.query.branchId as string | undefined;
    if (!req.user) return next(new AppError('Authentication required.', 401));
    if (!branchId) return next(new AppError('branchId is required.', 400));

    const order = await OrderModel.findOne({
        user: req.user._id,
        branchId,
        orderStatus: 'COMPLETED',
        reviewStatus: { $in: ['pending', 'dismissed'] },
    })
        .sort({ updatedAt: -1 })
        .populate('branchId', 'name location contact')
        .select('orderCode branchId createdAt items totalAmount reviewStatus');

    res.status(200).json({
        success: true,
        message: 'Pending review order fetched successfully.',
        data: { order },
    });
});

// ─── POST /api/reviews/order/:orderId ────────────────────────────────────────
export const createOrderReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const orderId = req.params.orderId;
    const { overallRating, review, orderItemRatings } = req.body as {
        overallRating?: number;
        review?: string;
        orderItemRatings?: Array<{ menuItemId: string; rating: number; comment?: string }>;
    };

    if (!req.user) return next(new AppError('Authentication required.', 401));
    if (!orderId) return next(new AppError('Order ID is required.', 400));
    if (!overallRating || overallRating < 1 || overallRating > 5) {
        return next(new AppError('Overall rating must be between 1 and 5.', 400));
    }
    if (!review || typeof review !== 'string' || review.trim().length < 10) {
        return next(new AppError('Review text must be at least 10 characters.', 400));
    }

    let order = null;
    if (mongoose.isValidObjectId(orderId)) {
        order = await OrderModel.findById(orderId).populate('branchId', 'name');
    }

    if (!order) {
        order = await OrderModel.findOne({ orderCode: orderId }).populate('branchId', 'name');
    }
    if (!order) return next(new AppError('Order not found.', 404));
    if (!order.user || order.user.toString() !== req.user._id.toString()) {
        return next(new AppError('You do not have permission to review this order.', 403));
    }
    if (order.orderStatus !== 'COMPLETED') {
        return next(new AppError('Order must be completed before submitting a review.', 400));
    }
    if (order.reviewStatus === 'reviewed') {
        // If already reviewed, fetch and return the existing review (idempotent)
        const existingReview = await ReviewService.getReviewByOrderId(order._id.toString());
        if (existingReview) {
            await existingReview.populate({ path: 'user', select: 'name avatar email' });
            return res.status(200).json({
                success: true,
                message: 'This order has already been reviewed.',
                data: existingReview,
            });
        }
        return next(new AppError('This order has already been reviewed.', 400));
    }

    const existing = await ReviewService.getReviewByOrderId(order._id.toString());
    if (existing) {
        // If review exists but order status wasn't updated, update it now and return success (idempotent)
        order.reviewStatus = 'reviewed';
        order.reviewId = existing._id;
        await order.save();
        
        await existing.populate({ path: 'user', select: 'name avatar email' });
        return res.status(200).json({
            success: true,
            message: 'Thank you for your review.',
            data: existing,
        });
    }

    const images: Array<{ url: string; publicId: string }> = [];
    const files = req.files as Express.Multer.File[] | undefined;
    if (files && files.length > 0) {
        for (const file of files.slice(0, 5)) {
            try {
                const uploadResult = await uploadImage(file.buffer, 'restaurant/reviews');
                images.push({ url: uploadResult.secure_url, publicId: uploadResult.public_id });
            } catch (error: any) {
                console.error('Review image upload failed:', error);
                if (images.length > 0) {
                    await Promise.all(
                        images.map((image) => deleteImage(image.publicId))
                    );
                }
                return next(new AppError('Image upload failed. Please try again later.', 502));
            }
        }
    }

    const menuItems = Array.isArray(orderItemRatings)
        ? orderItemRatings
            .filter((item) => item.menuItemId && item.rating >= 1 && item.rating <= 5)
            .map((item) => ({
                menuItem: item.menuItemId,
                rating: item.rating,
                comment: item.comment?.trim(),
            }))
        : [];

    const newReview = await ReviewService.createOrderReview(
        review.trim(),
        overallRating,
        req.user._id.toString(),
        order._id.toString(),
        typeof order.branchId === 'string' ? order.branchId : order.branchId?._id?.toString(),
        orderItemRatings,
        images.length ? images : undefined,
        order,
    );

    order.reviewStatus = 'reviewed';
    order.reviewId = newReview._id;
    await order.save();

    res.status(201).json({
        success: true,
        message: 'Thank you for your review.',
        data: newReview,
    });
});

// ─── GET /api/reviews/menu/:menuId ────────────────────────────────────────────
export const getMenuItemReviews = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const menuItem = await MenuItemModel.findById(req.params.menuId);
    if (!menuItem) return next(new AppError('Menu item not found.', 404));

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    let reviews;
    const total = await ReviewModel.countDocuments({ menuItem: req.params.menuId });

    try {
        reviews = await ReviewModel.find({ menuItem: req.params.menuId })
            .populate({
                path: 'user',
                select: 'name avatar email',
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
    } catch (error) {
        console.warn('Warning: Could not populate user info for reviews, returning without population');
        reviews = await ReviewModel.find({ menuItem: req.params.menuId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
    }

    res.status(200).json({
        success: true,
        message: 'Reviews fetched successfully.',
        data: {
            reviews,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            results: reviews.length,
        },
    });
});

// ─── GET /api/reviews/deal/:dealId ────────────────────────────────────────────
export const getDealReviews = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const dealId = req.params.dealId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const total = await ReviewModel.countDocuments({ 
        dealId,
        reviewType: 'DEAL'
    });

    try {
        const reviews = await ReviewModel.find({ 
            dealId,
            reviewType: 'DEAL'
        })
            .populate({
                path: 'user',
                select: 'name avatar email',
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
            success: true,
            message: 'Deal reviews fetched successfully.',
            data: {
                reviews,
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
                results: reviews.length,
            },
        });
    } catch (error) {
        console.warn('Warning: Could not populate user info for deal reviews, returning without population');
        const reviews = await ReviewModel.find({ 
            dealId,
            reviewType: 'DEAL'
        })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
            success: true,
            message: 'Deal reviews fetched successfully.',
            data: {
                reviews,
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
                results: reviews.length,
            },
        });
    }
});

// ─── PATCH /api/reviews/:id ───────────────────────────────────────────────────
export const updateReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const review = await ReviewModel.findById(req.params.id);
    if (!review) return next(new AppError('Review not found.', 404));

    // Only the review owner can update
    if (review.user.toString() !== req.user?._id.toString()) {
        return next(new AppError('You can only update your own reviews.', 403));
    }

    const updated = await ReviewModel.findByIdAndUpdate(
        req.params.id,
        { review: req.body.review, rating: req.body.rating },
        { new: true, runValidators: true },
    );

    // Populate user info after update with try-catch
    let populatedReview = updated;
    if (updated) {
        try {
            populatedReview = await updated.populate({
                path: 'user',
                select: 'name avatar email',
            });
        } catch (error) {
            console.warn('Warning: Could not populate user info for review');
            // Continue without population rather than failing
        }
    }

    res.status(200).json({
        success: true,
        message: 'Review updated successfully.',
        data: populatedReview,
    });
});

// ─── DELETE /api/reviews/:id ──────────────────────────────────────────────────
export const deleteReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const review = await ReviewModel.findById(req.params.id);
    if (!review) return next(new AppError('Review not found.', 404));

    // Owner or admin can delete
    if (
        review.user.toString() !== req.user?._id.toString() &&
        req.user?.role !== 'admin'
    ) {
        return next(new AppError('You do not have permission to delete this review.', 403));
    }

    await ReviewModel.findByIdAndDelete(req.params.id);
    // Post-delete hook on the Review schema will recalculate averageRating

    res.status(200).json({
        success: true,
        message: 'Review deleted successfully.',
        data: null,
    });
});

// ─── GET /api/reviews (admin) ────────────────────────────────────────────────
export const getAllReviews = asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const total = await ReviewModel.countDocuments();

    let reviews;
    try {
        reviews = await ReviewModel.find()
            .populate('user', 'name avatar email')
            .populate('menuItem', 'name image')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
    } catch (error) {
        console.warn('Warning: Could not populate user and menu item info, returning without population');
        reviews = await ReviewModel.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
    }

    res.status(200).json({
        success: true,
        message: 'All reviews fetched successfully.',
        data: {
            reviews,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            results: reviews.length,
        },
    });
});
