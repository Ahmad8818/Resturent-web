import { Request, Response, NextFunction } from 'express';
import CouponService from './coupon.service';
import AppError from '../../utils/AppError';
import asyncHandler from '../../utils/asyncHandler';

/**
 * Validate coupon code (customer)
 * POST /api/coupons/validate
 */
export const validateCoupon = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { code, subTotal, orderType } = req.body;
        const branchId = (req as any).branchId;

        if (!code || !subTotal || !orderType) {
            return next(new AppError('Missing required fields', 400));
        }

        // Use callback pattern
        const callback = (valid: boolean, coupon?: any, error?: string) => {
            if (valid && coupon) {
                const discount = CouponService.calculateDiscount(coupon, subTotal);
                res.status(200).json({
                    status: 'success',
                    valid: true,
                    data: {
                        code: coupon.code,
                        discountType: coupon.discountType,
                        discountValue: coupon.discountValue,
                        ...discount,
                    },
                });
            } else {
                res.status(400).json({
                    status: 'error',
                    valid: false,
                    message: error || 'Invalid coupon',
                });
            }
        };

        await CouponService.validateCoupon(code, subTotal, orderType, branchId, callback);
    }
);

/**
 * Get active coupons (customer)
 * GET /api/coupons/active
 */
export const getActiveCoupons = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const branchId = (req as any).branchId;

        const coupons = await CouponService.getActiveCoupons(branchId);

        res.status(200).json({
            status: 'success',
            count: coupons.length,
            data: coupons,
        });
    }
);

/**
 * Create coupon (admin only)
 * POST /api/coupons
 */
export const createCoupon = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;
        const {
            code,
            discountType,
            discountValue,
            minOrderAmount,
            maxDiscount,
            usageLimit,
            applicableOrderTypes,
            applicableCategories,
            startDate,
            endDate,
            description,
            branchId: couponBranchId,
        } = req.body;

        if (!code || !discountType || discountValue === undefined || !startDate || !endDate) {
            return next(new AppError('Missing required fields', 400));
        }

        const coupon = await CouponService.createCoupon(
            {
                code,
                discountType,
                discountValue,
                minOrderAmount,
                maxDiscount,
                usageLimit,
                applicableOrderTypes,
                applicableCategories,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                description,
                branchId: couponBranchId,
            },
            userId
        );

        res.status(201).json({
            status: 'success',
            message: 'Coupon created',
            data: coupon,
        });
    }
);

/**
 * Get all coupons (admin)
 * GET /api/coupons?page=1&limit=50
 */
export const getAllCoupons = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const branchId = (req as any).branchId;
        const limit = parseInt((req.query.limit as string) || '50');
        const page = parseInt((req.query.page as string) || '1');
        const skip = (page - 1) * limit;

        const { coupons, total } = await CouponService.getAllCoupons(branchId, limit, skip);

        res.status(200).json({
            status: 'success',
            data: coupons,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    }
);

/**
 * Get single coupon
 * GET /api/coupons/:couponId
 */
export const getCoupon = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { couponId } = req.params;

        const coupon = await CouponModel.findById(couponId).populate('createdBy', 'name email');
        if (!coupon) {
            return next(new AppError('Coupon not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: coupon,
        });
    }
);

/**
 * Update coupon
 * PATCH /api/coupons/:couponId
 */
export const updateCoupon = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { couponId } = req.params;
        const updates = req.body;

        // Don't allow updating code or createdBy
        delete updates.code;
        delete updates.createdBy;

        const coupon = await CouponService.updateCoupon(couponId as string, updates);

        res.status(200).json({
            status: 'success',
            message: 'Coupon updated',
            data: coupon,
        });
    }
);

/**
 * Delete coupon
 * DELETE /api/coupons/:couponId
 */
export const deleteCoupon = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { couponId } = req.params;

        await CouponService.deleteCoupon(couponId as string);

        res.status(200).json({
            status: 'success',
            message: 'Coupon deleted',
        });
    }
);

// Import CouponModel for the getCoupon function
import CouponModel from './coupon.model';

export default {
    validateCoupon,
    getActiveCoupons,
    createCoupon,
    getAllCoupons,
    getCoupon,
    updateCoupon,
    deleteCoupon,
};
