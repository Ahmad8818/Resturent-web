import mongoose, { Schema, Document, Types } from 'mongoose';

export type DiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT';

export interface ICoupon extends Document {
    _id: Types.ObjectId;
    code: string; // Unique coupon code
    discountType: DiscountType;
    discountValue: number; // Percentage (1-100) or fixed amount
    minOrderAmount?: number; // Minimum order subtotal to apply coupon
    maxDiscount?: number; // Max discount cap (for percentage)
    usageLimit?: number; // Max times this coupon can be used (null = unlimited)
    usedCount: number; // How many times used
    applicableOrderTypes: ('dinein' | 'takeaway' | 'online')[]; // Which order types
    applicableCategories?: Types.ObjectId[]; // Restrict to specific categories (null = all)
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    description?: string;
    restaurantId?: Types.ObjectId;
    branchId?: Types.ObjectId; // null = applies to all branches
    createdBy: Types.ObjectId; // Admin who created
    createdAt: Date;
    updatedAt: Date;
}

const couponSchema = new Schema<ICoupon>(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
            minlength: 3,
            maxlength: 20,
            index: true,
        },
        discountType: {
            type: String,
            required: true,
            enum: ['PERCENTAGE', 'FIXED_AMOUNT'],
        },
        discountValue: {
            type: Number,
            required: true,
            min: 0,
        },
        minOrderAmount: {
            type: Number,
            min: 0,
            default: 0,
        },
        maxDiscount: {
            type: Number,
            min: 0,
            default: null,
        },
        usageLimit: {
            type: Number,
            min: 1,
            default: null, // null = unlimited
        },
        usedCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        applicableOrderTypes: [
            {
                type: String,
                enum: ['dinein', 'takeaway', 'online'],
            },
        ],
        applicableCategories: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Category',
            },
        ],
        startDate: {
            type: Date,
            required: true,
            index: true,
        },
        endDate: {
            type: Date,
            required: true,
            index: true,
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true,
        },
        description: String,
        restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            index: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes for efficient queries
couponSchema.index({ code: 1, isActive: 1 });
couponSchema.index({ branchId: 1, isActive: 1, endDate: 1 });
couponSchema.index({ startDate: 1, endDate: 1, isActive: 1 });

const CouponModel = mongoose.model<ICoupon>('Coupon', couponSchema);

export default CouponModel;
