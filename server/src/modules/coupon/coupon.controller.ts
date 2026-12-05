import { Request, Response } from 'express';
import CouponService from './coupon.service';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { requireRequestScope } from '../../utils/authorizationScope';

function storefront(req: Request) {
    const values = [req.headers['x-restaurant-id'], req.query.restaurantId, req.body?.restaurantId, req.cookies?.restaurantId];
    if (values.some(value => value !== undefined && value !== req.scope?.restaurantId)) throw new AppError('Conflicting storefront.', 400);
    const branches = [req.headers['x-branch-id'], req.query.branchId, req.body?.branchId];
    if (branches.some(value => value !== undefined && value !== req.scope?.selectedBranchId)) throw new AppError('Conflicting branch.', 400);
    return req.scope;
}

export const validateCoupon = asyncHandler(async (req: Request, res: Response) => {
    try {
        const data = await CouponService.validateCoupon(req.body, storefront(req));
        res.json({ status: 'success', valid: true, data });
    } catch (err) {
        if (!(err instanceof AppError)) throw err;
        res.status(err.statusCode).json({ status: 'error', valid: false, message: err.message });
    }
});
export const getActiveCoupons = asyncHandler(async (req: Request, res: Response) => {
    const data = await CouponService.getActiveCoupons(storefront(req));
    res.json({ status: 'success', count: data.length, data });
});
export const createCoupon = asyncHandler(async (req: Request, res: Response) => {
    const data = await CouponService.createCoupon(req.body, requireRequestScope(req));
    res.status(201).json({ status: 'success', message: 'Coupon created', data });
});
export const getAllCoupons = asyncHandler(async (req: Request, res: Response) => {
    const { coupons, pagination } = await CouponService.getAllCoupons(req.query, requireRequestScope(req));
    res.json({ status: 'success', data: coupons, pagination });
});
export const getCoupon = asyncHandler(async (req: Request, res: Response) => {
    const data = await CouponService.getCoupon(req.params.couponId as string, requireRequestScope(req));
    res.json({ status: 'success', data });
});
export const updateCoupon = asyncHandler(async (req: Request, res: Response) => {
    const data = await CouponService.updateCoupon(req.params.couponId as string, req.body, requireRequestScope(req));
    res.json({ status: 'success', message: 'Coupon updated', data });
});
export const deleteCoupon = asyncHandler(async (req: Request, res: Response) => {
    await CouponService.deleteCoupon(req.params.couponId as string, requireRequestScope(req));
    res.json({ status: 'success', message: 'Coupon deleted' });
});
