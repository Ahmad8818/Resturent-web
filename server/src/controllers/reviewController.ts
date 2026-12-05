import { Request, Response, NextFunction } from 'express';
import mongoose, { Types } from 'mongoose';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import ReviewModel from '../models/Review';
import Deal from '../modules/deal/deal.model';
import { ReviewRepository } from '../modules/review/review.repository';
import { requireRequestScope, workforceBranchFilter } from '../utils/authorizationScope';
import { ReviewService } from '../modules/review/review.service';
import MenuItemModel from '../modules/product/product.model';
import OrderModel from '../modules/order/order.model';
import { receiptPrices } from '../domain/order/order.calculator';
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

    const branchId = await reviewSubject(req, menuItemId, dealId);

    if (!req.user) return next(new AppError('Authentication required.', 401));

    const newReview = await ReviewService.createReview({
        review,
        rating,
        menuItemId,
        dealId,
        reviewType: menuItemId ? 'MENU_ITEM' : 'DEAL',
        restaurantId: req.restaurantId, branchId,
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
        .select('orderCode branchId createdAt items currency totalAmount reviewStatus customerPricing').lean();

    res.status(200).json({
        success: true,
        message: 'Pending review order fetched successfully.',
        data: { order: order && receiptPrices(order) },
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
        order = await OrderModel.findOne({ _id: orderId, user: req.user._id }).populate('branchId', 'name');
    }

    if (!order) {
        order = await OrderModel.findOne({ orderCode: orderId, user: req.user._id }).populate('branchId', 'name');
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
        const existingReview = await ReviewService.getReviewByOrderId(order._id.toString(), String(req.user._id));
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

    const existing = await ReviewService.getReviewByOrderId(order._id.toString(), String(req.user._id));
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

    if (orderItemRatings && (!Array.isArray(orderItemRatings) || orderItemRatings.some(line =>
        !line || !Number.isInteger(line.rating) || line.rating < 1 || line.rating > 5 ||
        !order.items.some(item => !item.isDeal && String(item.menuItem) === line.menuItemId)))) {
        throw new AppError('Rated items must belong to this order.', 400);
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

function pagination(req: Request) {
    const page = Number(req.query.page ?? 1), limit = Number(req.query.limit ?? 10);
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100
        || !Number.isSafeInteger((page - 1) * limit)) throw new AppError('Invalid review pagination.', 400);
    return { page, limit };
}

function moderationScope(req: Request) {
    const scope = requireRequestScope(req);
    return { restaurantId: scope.restaurantId!, branchIds: workforceBranchFilter(scope).branchId.$in,
        consolidated: !scope.selectedBranchId };
}

function storefront(req: Request) {
    if (!req.restaurantId || req.scope?.userId !== 'public') throw new AppError('Storefront required.', 400);
    return { restaurantId: req.restaurantId, branchIds: req.scope.allowedBranchIds, consolidated: !req.branchId };
}

async function reviewSubject(req: Request, menuId?: string, dealId?: string) {
    const scope = storefront(req);
    if (menuId) {
        const product = await MenuItemModel.findOne({ _id: menuId, restaurantId: scope.restaurantId,
            branchId: { $in: scope.branchIds }, isAvailable: true }).select('branchId').lean();
        if (!product) throw new AppError('Menu item unavailable.', 404);
        return String(product.branchId);
    }
    const deal = await Deal.findOne({ _id: dealId, restaurantId: scope.restaurantId,
        branchIds: { $in: scope.branchIds }, isDeleted: false, status: 'ACTIVE' }).select('branchIds').lean();
    if (!deal) throw new AppError('Deal unavailable.', 404);
    return req.branchId ?? (deal.branchIds.length === 1 ? String(deal.branchIds[0]) : undefined);
}

export const getPublicReviews = asyncHandler(async (req: Request, res: Response) => {
    const menuId = req.params.menuId?.toString(), dealId = req.params.dealId?.toString();
    await reviewSubject(req, menuId, dealId);
    const { page, limit } = pagination(req);
    const data = await ReviewRepository.page(storefront(req), page, limit, { status: 'reviewed',
        ...(menuId ? { menuItem: new Types.ObjectId(menuId) } : { dealId: new Types.ObjectId(dealId), reviewType: 'DEAL' }) }, true);
    res.json({ success: true, data });
});

export const updateReview = asyncHandler(async (req: Request, res: Response) => {
    const target = await ReviewRepository.moderationTarget(moderationScope(req), String(req.params.id), String(req.user!._id));
    const updated = await ReviewModel.findOneAndUpdate(target, {
        ...(req.body.review !== undefined && { review: req.body.review }),
        ...(req.body.rating !== undefined && { overallRating: req.body.rating }),
    }, { new: true, runValidators: true });
    if (!updated) throw new AppError('Review changed. Reload before editing.', 409);
    res.json({ success: true, message: 'Review updated successfully.', data: updated });
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
    const target = await ReviewRepository.moderationTarget(moderationScope(req), String(req.params.id));
    if (!await ReviewModel.findOneAndDelete(target)) throw new AppError('Review changed. Reload before deleting.', 409);
    res.json({ success: true, message: 'Review deleted successfully.', data: null });
});

export const getAllReviews = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = pagination(req);
    res.json({ success: true, data: await ReviewRepository.page(moderationScope(req), page, limit) });
});
