import mongoose, { Schema, Document, Types } from 'mongoose';

export type RefundStatus = 'pending' | 'approved' | 'rejected' | 'processed' | 'failed';
export type RefundReason = 'payment_failed' | 'order_cancelled' | 'item_unavailable' | 'customer_request' | 'other';

export interface IRefund extends Document {
    _id: Types.ObjectId;
    orderId: Types.ObjectId;
    branchId: Types.ObjectId;
    userId?: Types.ObjectId;
    amount: number; // Refund amount
    currency: string; // PKR, USD, etc.
    reason: RefundReason;
    description: string;
    status: RefundStatus;
    paymentMethod: 'COD' | 'STRIPE' | 'BANK';
    stripeRefundId?: string; // Stripe refund ID if applicable
    bankDetails?: {
        accountNumber?: string;
        accountHolder?: string;
        bankName?: string;
    };
    requestedAt: Date;
    approvedAt?: Date;
    approvedBy?: Types.ObjectId; // Admin who approved
    processedAt?: Date;
    failureReason?: string; // If failed
    createdAt: Date;
    updatedAt: Date;
}

const refundSchema = new Schema<IRefund>(
    {
        orderId: {
            type: Schema.Types.ObjectId,
            ref: 'Order',
            required: true,
            index: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: true,
            index: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            index: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            default: 'PKR',
            enum: ['PKR', 'USD', 'EUR'],
        },
        reason: {
            type: String,
            required: true,
            enum: ['payment_failed', 'order_cancelled', 'item_unavailable', 'customer_request', 'other'],
        },
        description: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected', 'processed', 'failed'],
            default: 'pending',
            index: true,
        },
        paymentMethod: {
            type: String,
            required: true,
            enum: ['COD', 'STRIPE', 'BANK'],
        },
        stripeRefundId: String,
        bankDetails: {
            accountNumber: String,
            accountHolder: String,
            bankName: String,
        },
        requestedAt: {
            type: Date,
            default: Date.now,
            index: true,
        },
        approvedAt: Date,
        approvedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        processedAt: Date,
        failureReason: String,
    },
    {
        timestamps: true,
    }
);

// Compound index for branch-scoped queries
refundSchema.index({ branchId: 1, status: 1, requestedAt: -1 });
refundSchema.index({ userId: 1, requestedAt: -1 });

const RefundModel = mongoose.model<IRefund>('Refund', refundSchema);

export default RefundModel;
