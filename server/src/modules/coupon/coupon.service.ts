import { FilterQuery } from 'mongoose';
import { z } from 'zod';
import CouponModel, { ICoupon } from './coupon.model';
import CategoryModel from '../../models/Category';
import RestaurantModel from '../../models/Restaurant';
import AppError from '../../utils/AppError';
import type { AuthorizationScope } from '../../utils/authorizationScope';

const id = z.string().regex(/^[a-f\d]{24}$/i);
const orderType = z.enum(['dinein', 'takeaway', 'online']);
const fields = z.strictObject({
    discountType: z.enum(['PERCENTAGE', 'FIXED_AMOUNT']), discountValue: z.number().nonnegative(),
    startDate: z.coerce.date(), endDate: z.coerce.date(),
    minOrderAmount: z.number().nonnegative().optional(), maxDiscount: z.number().nonnegative().nullable().optional(),
    usageLimit: z.number().int().positive().nullable().optional(), description: z.string().optional(),
    applicableOrderTypes: z.array(orderType).optional(), applicableCategories: z.array(id).optional(),
    isActive: z.boolean().optional(),
});
const createBody = fields.extend({ code: z.string().trim().min(3).max(20) });
const updateBody = fields.partial();
const validationBody = z.object({ code: z.string().trim().min(1).max(20), subTotal: z.number().positive(), orderType });
const context = { branchId: z.string().optional(), restaurantId: id.optional() };
function parse<T>(schema: z.ZodType<T>, data: unknown): T {
    const result = schema.safeParse(data);
    if (!result.success) throw new AppError('Invalid coupon request.', 400);
    return result.data;
}

function visibility(restaurantId: string, branches: string[], shared: boolean): FilterQuery<ICoupon> {
    const alternatives: FilterQuery<ICoupon>[] = [
        { branchId: { $in: branches }, restaurantId: { $in: [restaurantId, null] } },
    ];
    if (shared) alternatives.push({ branchId: null, restaurantId });
    return { $or: alternatives };
}

function management(scope: AuthorizationScope, write = false) {
    const { restaurantId, selectedBranchId, role, allowedBranchIds } = scope;
    if (!restaurantId || !['admin', 'manager'].includes(role)
        || (role === 'admin' && !scope.ownedRestaurantIds.includes(restaurantId))) {
        throw new AppError('Coupon management requires a verified restaurant.', 403);
    }
    if (write && role === 'manager' && !selectedBranchId) throw new AppError('Select a branch to manage coupons.', 400);
    const branches = selectedBranchId ? [selectedBranchId] : allowedBranchIds;
    return { restaurantId, branches, filter: visibility(restaurantId, branches, !write || (!selectedBranchId && role === 'admin')) };
}

async function checkCategories(ids: string[] | undefined, restaurantId: string, branches: string[]) {
    if (!ids?.length) return;
    const count = await CategoryModel.countDocuments({
        _id: { $in: ids }, restaurantId, branchId: { $in: [...branches, null] },
    });
    if (count !== new Set(ids).size) throw new AppError('Category outside coupon scope.', 400);
}

async function publicFilter(scope?: AuthorizationScope) {
    if (!scope?.restaurantId || !scope.selectedBranchId || !scope.allowedBranchIds.includes(scope.selectedBranchId)) {
        throw new AppError('An active storefront branch is required.', 400);
    }
    if (!await RestaurantModel.exists({ _id: scope.restaurantId, isActive: true })) throw new AppError('Storefront unavailable.', 404);
    return visibility(scope.restaurantId, [scope.selectedBranchId], true);
}
const missing = () => new AppError('Coupon not found.', 404);

export class CouponService {
    static async validateCoupon(input: unknown, scope?: AuthorizationScope) {
        const { code, subTotal, orderType } = parse(validationBody, input);
        const now = new Date();
        const coupon = await CouponModel.findOne({
            ...await publicFilter(scope), code: code.toUpperCase(), isActive: true,
            startDate: { $lte: now }, endDate: { $gte: now },
        });
        if (!coupon) throw new AppError('Coupon not found or inactive', 400);
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new AppError('Coupon usage limit exceeded', 400);
        if (coupon.minOrderAmount && subTotal < coupon.minOrderAmount) throw new AppError('Minimum order amount: PKR ' + coupon.minOrderAmount, 400);
        if (coupon.applicableOrderTypes.length && !coupon.applicableOrderTypes.includes(orderType)) {
            throw new AppError('Coupon not applicable for this order type', 400);
        }
        let discount = coupon.discountValue;
        if (coupon.discountType === 'PERCENTAGE') {
            discount = subTotal * coupon.discountValue / 100;
            if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
        }
        discount = Math.min(discount, subTotal);
        return { code: coupon.code, discountType: coupon.discountType, discountValue: coupon.discountValue,
            discountAmount: Math.round(discount * 100) / 100, finalAmount: Math.round((subTotal - discount) * 100) / 100 };
    }

    static async getActiveCoupons(scope?: AuthorizationScope) {
        const now = new Date();
        return CouponModel.find({ ...await publicFilter(scope), isActive: true, startDate: { $lte: now }, endDate: { $gte: now } })
            .select('code discountType discountValue minOrderAmount description').lean();
    }

    static async createCoupon(input: unknown, scope: AuthorizationScope) {
        const { restaurantId, branches } = management(scope, true);
        const { branchId, restaurantId: requestedTenant, ...data } = parse(createBody.extend(context), input);
        await checkCategories(data.applicableCategories, restaurantId, branches);
        if (data.endDate < data.startDate) throw new AppError('Coupon end date precedes start date.', 400);
        return CouponModel.create({ ...data, restaurantId, branchId: scope.selectedBranchId ?? null, createdBy: scope.userId });
    }

    static async getAllCoupons(query: unknown, scope: AuthorizationScope) {
        const { page, limit } = parse(z.object({
            page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(50),
        }), query);
        const { filter } = management(scope);
        const [coupons, total] = await Promise.all([CouponModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            CouponModel.countDocuments(filter)]);
        return { coupons, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
    }

    static async getCoupon(couponId: string, scope: AuthorizationScope) {
        const coupon = await CouponModel.findOne({ ...management(scope).filter, _id: parse(id, couponId) });
        if (!coupon) throw missing();
        return coupon;
    }

    static async updateCoupon(couponId: string, input: unknown, scope: AuthorizationScope) {
        const { restaurantId, branches, filter } = management(scope, true);
        const { branchId, restaurantId: requestedTenant, ...changes } = parse(updateBody.extend(context), input);
        const target = { ...filter, _id: parse(id, couponId) };
        const current = await CouponModel.findOne(target);
        if (!current) throw missing();
        await checkCategories(changes.applicableCategories, restaurantId, current.branchId ? [String(current.branchId)] : branches);
        if ((changes.endDate ?? current.endDate) < (changes.startDate ?? current.startDate)) throw new AppError('Invalid coupon dates.', 400);
        const coupon = await CouponModel.findOneAndUpdate({ ...target, startDate: current.startDate, endDate: current.endDate },
            { $set: changes }, { new: true, runValidators: true });
        if (!coupon) throw new AppError('Coupon changed. Refresh and retry.', 409);
        return coupon;
    }

    static async deleteCoupon(couponId: string, scope: AuthorizationScope) {
        const result = await CouponModel.deleteOne({ ...management(scope, true).filter, _id: parse(id, couponId) });
        if (!result.deletedCount) throw missing();
    }
}
export default CouponService;
