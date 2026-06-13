import CouponModel, { ICoupon } from './coupon.model';
import AppError from '../../utils/AppError';

export class CouponService {
    /**
     * Validate coupon code (before applying to order)
     * Callback pattern for Vercel compatibility
     */
    static async validateCoupon(
        code: string,
        orderSubTotal: number,
        orderType: 'dinein' | 'takeaway' | 'online',
        branchId: string,
        callback?: (valid: boolean, coupon?: ICoupon, error?: string) => void
    ): Promise<{ valid: boolean; coupon?: ICoupon; error?: string }> {
        try {
            const normalizedCode = code.toUpperCase().trim();

            // Find coupon
            const coupon = await CouponModel.findOne({
                code: normalizedCode,
                isActive: true,
            }).lean();

            if (!coupon) {
                const error = 'Coupon not found or inactive';
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            // Check if expired
            const now = new Date();
            if (coupon.startDate > now || coupon.endDate < now) {
                const error = 'Coupon expired or not yet valid';
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            // Check usage limit
            if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
                const error = 'Coupon usage limit exceeded';
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            // Check min order amount
            if (coupon.minOrderAmount && orderSubTotal < coupon.minOrderAmount) {
                const error = `Minimum order amount: PKR ${coupon.minOrderAmount}`;
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            // Check order type applicability
            if (
                coupon.applicableOrderTypes &&
                coupon.applicableOrderTypes.length > 0 &&
                !coupon.applicableOrderTypes.includes(orderType)
            ) {
                const error = `Coupon not applicable for ${orderType} orders`;
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            // Check branch applicability (null = all branches)
            if (coupon.branchId && coupon.branchId.toString() !== branchId) {
                const error = 'Coupon not applicable for this branch';
                if (callback) callback(false, undefined, error);
                return { valid: false, error };
            }

            // Valid coupon
            if (callback) callback(true, coupon as any);
            return { valid: true, coupon: coupon as any };
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Unknown error';
            if (callback) callback(false, undefined, errorMsg);
            return { valid: false, error: errorMsg };
        }
    }

    /**
     * Calculate discount amount
     */
    static calculateDiscount(
        coupon: ICoupon,
        subTotal: number,
        itemCount: number = 1
    ): {
        discountAmount: number;
        finalAmount: number;
    } {
        let discount = 0;

        if (coupon.discountType === 'PERCENTAGE') {
            discount = (subTotal * coupon.discountValue) / 100;
            // Apply max discount cap if set
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
                discount = coupon.maxDiscount;
            }
        } else if (coupon.discountType === 'FIXED_AMOUNT') {
            discount = coupon.discountValue;
        }

        // Ensure discount doesn't exceed subtotal
        if (discount > subTotal) {
            discount = subTotal;
        }

        return {
            discountAmount: Math.round(discount * 100) / 100, // Round to 2 decimals
            finalAmount: Math.round((subTotal - discount) * 100) / 100,
        };
    }

    /**
     * Apply coupon to order (increment usage count)
     */
    static async applyCoupon(couponId: string): Promise<void> {
        try {
            await CouponModel.findByIdAndUpdate(
                couponId,
                { $inc: { usedCount: 1 } },
                { new: true }
            );
        } catch (error) {
            console.error('Failed to apply coupon:', error);
            // Don't throw - order is already created
        }
    }

    /**
     * Create coupon (admin only)
     */
    static async createCoupon(data: Partial<ICoupon>, createdBy: string): Promise<ICoupon> {
        try {
            const coupon = await CouponModel.create({
                ...data,
                createdBy,
            });
            return coupon;
        } catch (error) {
            if (error instanceof Error && 'code' in error && (error as any).code === 11000) {
                throw new AppError('Coupon code already exists', 400);
            }
            throw error;
        }
    }

    /**
     * Get all coupons (admin)
     */
    static async getAllCoupons(
        branchId?: string,
        limit: number = 50,
        skip: number = 0
    ): Promise<{ coupons: any[]; total: number }> {
        const query: any = {};
        if (branchId) {
            query.$or = [{ branchId }, { branchId: null }]; // Branch-specific or global
        }

        const [coupons, total] = await Promise.all([
            CouponModel.find(query)
                .sort({ createdAt: -1 })
                .limit(limit)
                .skip(skip)
                .lean(),
            CouponModel.countDocuments(query),
        ]);

        return { coupons, total };
    }

    /**
     * Get active coupons (customer view)
     */
    static async getActiveCoupons(branchId: string): Promise<any[]> {
        const now = new Date();
        return CouponModel.find({
            isActive: true,
            startDate: { $lte: now },
            endDate: { $gte: now },
            $or: [{ branchId }, { branchId: null }],
        })
            .select('code discountType discountValue minOrderAmount description')
            .lean() as any;
    }

    /**
     * Update coupon
     */
    static async updateCoupon(couponId: string, data: Partial<ICoupon>): Promise<ICoupon> {
        const coupon = await CouponModel.findByIdAndUpdate(couponId, data, {
            new: true,
            runValidators: true,
        });

        if (!coupon) {
            throw new AppError('Coupon not found', 404);
        }

        return coupon;
    }

    /**
     * Delete coupon
     */
    static async deleteCoupon(couponId: string): Promise<void> {
        const coupon = await CouponModel.findByIdAndDelete(couponId);
        if (!coupon) {
            throw new AppError('Coupon not found', 404);
        }
    }

    /**
     * Get coupon by code
     */
    static async getCouponByCode(code: string): Promise<any> {
        return CouponModel.findOne({
            code: code.toUpperCase(),
            isActive: true,
        }).lean();
    }
}

export default CouponService;
