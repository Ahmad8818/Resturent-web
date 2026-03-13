import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IOrderItem {
    menuItem: Types.ObjectId;
    name: string;
    image: string;
    quantity: number;
    price: number;  // price locked at time of order
}

export interface IDeliveryAddress {
    street: string;
    city: string;
    state: string;
    zipCode: string;
}

export type OrderStatus =
    | 'pending'
    | 'preparing'
    | 'ready'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';

export type PaymentMethod = 'card' | 'cash_on_delivery';
export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface IOrder extends Document {
    _id: Types.ObjectId;
    orderCode: string;  // Custom order ID for tracking (e.g., 'ORD-9BAFFFB9')
    user: Types.ObjectId;
    items: IOrderItem[];
    deliveryAddress: IDeliveryAddress;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    stripePaymentIntentId?: string;
    orderStatus: OrderStatus;
    subTotal: number;
    tax: number;
    deliveryFee: number;
    totalAmount: number;
    specialInstructions?: string;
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
        image: { type: String, required: true },
        quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] },
        price: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
    },
    { _id: false },
);

const deliveryAddressSchema = new Schema<IDeliveryAddress>(
    {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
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
            ref: 'User',
            required: [true, 'Order must belong to a user'],
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items: IOrderItem[]) => items.length > 0,
                message: 'Order must contain at least one item',
            },
        },
        deliveryAddress: {
            type: deliveryAddressSchema,
            required: [true, 'Delivery address is required'],
        },
        paymentMethod: {
            type: String,
            enum: ['card', 'cash_on_delivery'],
            required: [true, 'Payment method is required'],
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'completed', 'failed'],
            default: 'pending',
        },
        stripePaymentIntentId: {
            type: String,
        },
        orderStatus: {
            type: String,
            enum: ['pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
            default: 'pending',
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
        totalAmount: {
            type: Number,
            required: [true, 'Total amount is required'],
            min: [0, 'Total amount cannot be negative'],
        },
        specialInstructions: {
            type: String,
            maxlength: [500, 'Special instructions cannot exceed 500 characters'],
        },
    },
    { timestamps: true },
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });

const OrderModel = mongoose.model<IOrder>('Order', orderSchema);
export default OrderModel;
