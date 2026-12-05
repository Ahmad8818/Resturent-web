import mongoose, { Schema, Document, Types } from 'mongoose';
import type { CheckoutPricing } from '../../domain/order/order.calculator';

export interface IOrderItem {
    menuItem: Types.ObjectId;
    name: string;
    image: string;
    quantity: number;
    price: number;  // price locked at time of order
    spiceLevel?: string;
    addons?: string[];
    dealUnitCost?: number;
    isDeal?: boolean;
    dealId?: Types.ObjectId | string;
}

export interface IDeliveryAddress {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
}

export type OrderStatus =
    | 'CREATED'
    | 'CONFIRMED'
    | 'PREPARING'
    | 'READY'
    | 'SERVED'
    | 'PICKED_UP'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'COMPLETED'
    | 'CANCELLED';

export type PaymentMethod = 'COD' | 'STRIPE' | 'BANK';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface IOrder extends Document {
    _id: Types.ObjectId;
    orderCode: string;
    user?: Types.ObjectId;  // Optional for guest dine-in orders
    restaurantId: Types.ObjectId;
    branchId: Types.ObjectId;
    orderType: 'dinein' | 'takeaway' | 'online';
    tableNumber?: string;
    customerName?: string;
    email?: string;
    phone?: string;
    items: IOrderItem[];
    deliveryAddress: IDeliveryAddress;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    isPaid: boolean;
    paidAt?: Date;
    guestTokenHash?: string;
    currency?: string;
    customerPricing?: CheckoutPricing;
    taxRate?: number;
    stripePaymentIntentId?: string;
    stripeCheckoutSessionId?: string;
    bankTransferProof?: {
        url: string;
        publicId: string;
    };
    orderStatus: OrderStatus;
    assignedTo?: Types.ObjectId;
    createdBy?: Types.ObjectId;
    priority: 'normal' | 'urgent';
    startedAt?: Date;
    readyAt?: Date;
    deliveredAt?: Date;
    chefAssignment?: {
        chefId: Types.ObjectId;
        assignedAt: Date;
        capacityHeld?: boolean;
        acceptedAt?: Date;
        startedPreparingAt?: Date;
        readyAt?: Date;
        rejected?: boolean;
    };
    waiterFlow?: {
        createdBy?: Types.ObjectId;
        servedBy?: Types.ObjectId;
        servedAt?: Date;
    };
    subTotal: number;
    tax: number;
    deliveryFee: number;
    couponCode?: string; // Applied coupon code
    loyaltyPointsEarned?: number;
    loyaltyPointsRedeemed?: number;
    loyaltyDiscountAmount?: number;
    discountAmount?: number; // Discount applied
    reviewStatus: 'pending' | 'reviewed' | 'dismissed';
    reviewId?: Types.ObjectId;
    totalAmount: number;
    costBreakdown?: {
        menuItemId: Types.ObjectId;
        inventoryItemId: Types.ObjectId;
        batchId: Types.ObjectId;
        quantityUsed: number;
        costPrice: number;
    }[];
    totalCost?: number;
    profit?: number;
    statusHistory: {
        status: string;
        time: Date;
        updatedBy?: Types.ObjectId;
    }[];
    specialInstructions?: string;
    expiresAt?: Date; // For auto-cancellation of unpaid orders
    createdAt: Date;
    updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
    {
        menuItem: {
            type: Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: true,
        },
        name: { type: String, required: true },
        image: { type: String, default: '' },
        quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] },
        price: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
        spiceLevel: { type: String, default: 'Normal' },
        addons: { type: [String], default: [] },
        dealUnitCost: { type: Number, min: 0, select: false },
        isDeal: { type: Boolean, default: false },
        dealId: {
            type: Schema.Types.ObjectId,
            ref: 'Deal',
            required: false,
        },
    },
    { _id: false, toJSON: { transform(_doc, value) { delete value.dealUnitCost; return value; } } },
);

const deliveryAddressSchema = new Schema<IDeliveryAddress>(
    {
        street: { type: String, required: false },
        city: { type: String, required: false },
        state: { type: String, required: false },
        zipCode: { type: String, required: false },
    },
    { _id: false },
);

const orderSchema = new Schema<IOrder>(
    {
        orderCode: {
            type: String,
            required: [true, 'Order code is required'],
            unique: true,
            index: true,
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: false,  // Optional for guest dine-in orders
        },
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: [true, 'Restaurant reference is required'],
            index: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: [true, 'Branch reference is required'],
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items: IOrderItem[]) => items.length > 0,
                message: 'Order must contain at least one item',
            },
        },
        orderType: {
            type: String,
            enum: ['dinein', 'takeaway', 'online'],
            required: [true, 'Order type is required'],
            default: 'dinein',
        },
        tableNumber: {
            type: String,
            required: false,
        },
        customerName: {
            type: String,
            required: false,
        },
        email: {
            type: String,
            required: false,
        },
        phone: {
            type: String,
            required: false,
        },
        deliveryAddress: {
            type: deliveryAddressSchema,
            required: false,
        },
        paymentMethod: {
            type: String,
            enum: ['COD', 'STRIPE', 'BANK'],
            required: [true, 'Payment method is required'],
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'paid', 'failed'],
            default: 'pending',
        },
        isPaid: {
            type: Boolean,
            default: false,
        },
        paidAt: {
            type: Date,
        },
        guestTokenHash: { type: String, select: false },
        currency: { type: String, immutable: true },
        customerPricing: { type: new Schema({
            currency: { type: String, required: true }, pkrPerUnit: { type: Number, required: true },
            rounding: { type: String, required: true }, effectiveAt: { type: Date, required: true },
            unitPrices: { type: [Number], required: true }, subTotal: { type: Number, required: true },
            tax: { type: Number, required: true }, deliveryFee: { type: Number, required: true },
            totalAmount: { type: Number, required: true },
        }, { _id: false }), immutable: true },
        taxRate: { type: Number, immutable: true },
        stripePaymentIntentId: {
            type: String,
        },
        stripeCheckoutSessionId: {
            type: String,
        },
        bankTransferProof: {
            url: String,
            publicId: String,
        },
        orderStatus: {
            type: String,
            enum: ['CREATED', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED'],
            default: 'CREATED',
        },
        statusHistory: [
            {
                status: { type: String, required: true },
                time: { type: Date, default: Date.now },
                updatedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' }
            },
        ],
        assignedTo: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
        },
        priority: {
            type: String,
            enum: ['normal', 'urgent'],
            default: 'normal',
        },
        startedAt: Date,
        readyAt: Date,
        deliveredAt: Date,
        chefAssignment: {
            chefId: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
            assignedAt: { type: Date, default: Date.now },
            capacityHeld: Boolean,
            acceptedAt: Date,
            startedPreparingAt: Date,
            readyAt: Date,
            rejected: { type: Boolean, default: false }
        },
        waiterFlow: {
            createdBy: {
                type: Schema.Types.ObjectId,
                ref: 'ResturentUser',
                required: false,
            },
            servedBy: {
                type: Schema.Types.ObjectId,
                ref: 'ResturentUser',
            },
            servedAt: Date,
        },
        subTotal: {
            type: Number,
            required: [true, 'Sub-total is required'],
            min: [0, 'Sub-total cannot be negative'],
        },
        tax: {
            type: Number,
            required: true,
            default: 0,
        },
        deliveryFee: {
            type: Number,
            required: true,
            default: 0,
        },
        couponCode: {
            type: String,
            index: true,
        },
        loyaltyPointsEarned: { type: Number, min: 0 },
        loyaltyDiscountAmount: { type: Number, min: 0 },
        loyaltyPointsRedeemed: { type: Number, min: 0 },
        discountAmount: {
            type: Number,
            default: 0,
            min: 0,
        },
        reviewStatus: {
            type: String,
            enum: ['pending', 'reviewed', 'dismissed'],
            default: 'pending',
            index: true,
        },
        reviewId: {
            type: Schema.Types.ObjectId,
            ref: 'Review',
            required: false,
            index: true,
        },
        totalAmount: {
            type: Number,
            required: [true, 'Total amount is required'],
            min: [0, 'Total amount cannot be negative'],
        },
        specialInstructions: {
            type: String,
            maxlength: [500, 'Special instructions cannot exceed 500 characters'],
        },
        expiresAt: {
            type: Date, // TTL index can be added if needed: orderSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
        },
        costBreakdown: [
            {
                menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem' },
                inventoryItemId: { type: Schema.Types.ObjectId, ref: 'InventoryItem' },
                batchId: { type: Schema.Types.ObjectId },
                quantityUsed: { type: Number },
                costPrice: { type: Number }
            }
        ],
        totalCost: {
            type: Number,
            default: 0
        },
        profit: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true },
);

orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });

// ─── Indexes ─────────────────────────────────────────────────────────────────
// CRITICAL INDEXES FOR ANALYTICS (May 22, 2026)
// These compound indexes make analytics queries 100-1000x faster for large datasets

// Index 1: Most common analytics query - optimizes dashboard loading
orderSchema.index({ 
    restaurantId: 1,
    branchId: 1, 
    orderStatus: 1, 
    paymentStatus: 1, 
    createdAt: -1 
}, { name: 'idx_analytics_main' });

// Index 2: For date-based filtering across branches
orderSchema.index({ 
    restaurantId: 1,
    branchId: 1, 
    createdAt: -1 
}, { name: 'idx_branch_date' });

// Index 3: For payment status queries
orderSchema.index({ 
    restaurantId: 1,
    branchId: 1, 
    paymentStatus: 1, 
    orderStatus: 1 
}, { name: 'idx_payment_status' });

// Index 4: For order type analytics
orderSchema.index({ 
    restaurantId: 1,
    branchId: 1, 
    orderType: 1, 
    createdAt: -1 
}, { name: 'idx_order_type' });

// Existing indexes (keeping for backward compatibility)
orderSchema.index({ restaurantId: 1, branchId: 1 });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ branchId: 1, orderStatus: 1 });
orderSchema.index({ stripePaymentIntentId: 1 }, { sparse: true });
orderSchema.index({ stripeCheckoutSessionId: 1 }, { sparse: true });
orderSchema.index({ 'chefAssignment.chefId': 1 }, { sparse: true });

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PRE-SAVE HOOKS (Payment-Driven Completion Validation)
 * ═══════════════════════════════════════════════════════════════════════════════
 * Ensures orders cannot be marked COMPLETED unless payment is verified
 * This is critical for financial integrity (same rule as KFC/Albaik)
 */
orderSchema.pre('findOneAndUpdate', async function (this: any, next: any) {
    const update = this.getUpdate() as any;
    
    // Check if status is being updated to COMPLETED
    if (update.$set?.orderStatus === 'COMPLETED' || update.orderStatus === 'COMPLETED') {
        const orderId = this.getFilter()._id;
        const order: any = await mongoose.model('ResturentOrder').findById(orderId).lean();
        
        if (order && order.paymentStatus !== 'paid') {
            const error = new Error(
                `Cannot complete unpaid order. Payment status: ${order.paymentStatus}`
            );
            (error as any).statusCode = 403;
            (error as any).code = 'ORDER_UNPAID';
            next(error);
            return;
        }
    }
    next();
});

/**
 * Pre-save validation for direct save operations
 */
orderSchema.pre('save', async function (next) {
    // Check if this is an update to COMPLETED status
    if (this.isModified('orderStatus') && this.orderStatus === 'COMPLETED') {
        if (this.paymentStatus !== 'paid') {
            const error = new Error(
                `Cannot complete unpaid order. Payment status: ${this.paymentStatus}`
            );
            (error as any).statusCode = 403;
            (error as any).code = 'ORDER_UNPAID';
            next(error);
            return;
        }
    }
    next();
});

/**
 * Pre-update hook for updateOne operations
 */
orderSchema.pre('updateOne', async function (next) {
    const update = this.getUpdate() as any;
    const filter = this.getFilter() as any;
    
    // Check if status is being updated to COMPLETED
    if (update.$set?.orderStatus === 'COMPLETED' || update.orderStatus === 'COMPLETED') {
        const order = await OrderModel.findOne(filter).lean();
        
        if (order && order.paymentStatus !== 'paid') {
            const error = new Error(
                `Cannot complete unpaid order. Payment status: ${order.paymentStatus}`
            );
            (error as any).statusCode = 403;
            (error as any).code = 'ORDER_UNPAID';
            next(error);
            return;
        }
    }
    next();
});

const OrderModel = mongoose.model<IOrder>('ResturentOrder', orderSchema);
export default OrderModel;
