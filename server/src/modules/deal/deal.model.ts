import mongoose, { Schema } from 'mongoose';
import { IDeal, IDealItem } from './deal.types';

const dealItemSchema = new Schema<IDealItem>(
    {
        productId: {
            type: Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: [true, 'Product reference is required']
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [1, 'Quantity must be at least 1']
        },
        isFree: {
            type: Boolean,
            default: false
        }
    },
    { _id: false }
);

const dealSchema = new Schema<IDeal>(
    {
        name: {
            type: String,
            required: [true, 'Deal name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters']
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            maxlength: [500, 'Description cannot exceed 500 characters']
        },
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: [true, 'Restaurant reference is required'],
            index: true
        },
        branchIds: {
            type: [Schema.Types.ObjectId],
            ref: 'Branch',
            required: [true, 'At least one branch reference is required'],
            validate: {
                validator: (branches: any[]) => branches.length > 0,
                message: 'Deal must be assigned to at least one branch'
            }
        },
        type: {
            type: String,
            required: [true, 'Deal type is required'],
            enum: ['COMBO', 'PERCENTAGE', 'FIXED', 'BUY_GET', 'COUPON']
        },
        status: {
            type: String,
            required: [true, 'Deal status is required'],
            enum: ['ACTIVE', 'INACTIVE', 'EXPIRED'],
            default: 'ACTIVE',
            index: true
        },
        items: {
            type: [dealItemSchema],
            default: []
        },
        couponCode: {
            type: String,
            uppercase: true,
            trim: true,
            sparse: true,
            index: true
        },
        discountValue: {
            type: Number,
            min: [0, 'Discount value cannot be negative']
        },
        buyQty: {
            type: Number,
            min: [1, 'Buy quantity must be at least 1']
        },
        getQty: {
            type: Number,
            min: [1, 'Get quantity must be at least 1']
        },
        sellingPrice: {
            type: Number,
            required: [true, 'Selling price is required'],
            min: [0, 'Selling price cannot be negative']
        },
        costPrice: {
            type: Number,
            required: true,
            default: 0,
            min: [0, 'Cost price cannot be negative']
        },
        profitAmount: {
            type: Number,
            required: true,
            default: 0
        },
        profitPercentage: {
            type: Number,
            required: true,
            default: 0
        },
        averageRating: {
            type: Number,
            default: 0,
            min: [0, 'Rating cannot be below 0'],
            max: [5, 'Rating cannot exceed 5'],
            set: (val: number) => Math.round(val * 10) / 10,
        },
        ratingsQuantity: {
            type: Number,
            default: 0,
        },
        image: {
            url: {
                type: String
            },
            public_id: {
                type: String
            }
        },
        startDate: {
            type: Date,
            index: true
        },
        endDate: {
            type: Date,
            index: true
        },
        startTime: {
            type: String // HH:MM format
        },
        endTime: {
            type: String // HH:MM format
        },
        daysOfWeek: {
            type: [Number], // 0-6
            default: []
        },
        isDeleted: {
            type: Boolean,
            default: false,
            index: true
        },
        // Analytics Support
        totalUsed: {
            type: Number,
            default: 0
        },
        totalOrders: {
            type: Number,
            default: 0
        },
        totalRevenue: {
            type: Number,
            default: 0
        },
        totalCost: {
            type: Number,
            default: 0
        },
        totalProfit: {
            type: Number,
            default: 0
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Indexes for optimal querying
dealSchema.index({ restaurantId: 1, isDeleted: 1 });
dealSchema.index({ branchIds: 1, isDeleted: 1, status: 1 });
dealSchema.index({ name: 'text', description: 'text' });

const DealModel = mongoose.model<IDeal>('Deal', dealSchema);
export default DealModel;
