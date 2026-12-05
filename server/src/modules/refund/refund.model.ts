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
    operationKey?: string;
    requestFingerprint?: string;
    requestKey?: string;
    manualEvidenceId?: string;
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
            ref: 'ResturentOrder',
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
            ref: 'ResturentUser',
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
        operationKey: String,
        requestFingerprint: String,
        requestKey: String,
        manualEvidenceId: { type: String, select: false },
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
            ref: 'ResturentUser',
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

// The tenant-qualified proof digest is the primary key so one document can attest one claim.
// Keep private cash receipts out of ordinary refund queries and customer history.
const evidenceSchema = new Schema({
    _id: { type: String, required: true },
    restaurantId: { type: Schema.Types.ObjectId, required: true },
    branchId: { type: Schema.Types.ObjectId, required: true },
    refundId: { type: Schema.Types.ObjectId, required: true },
    orderId: { type: Schema.Types.ObjectId, required: true },
    attestedBy: { type: Schema.Types.ObjectId, required: true },
    attestedAt: { type: Date, required: true },
    kind: { type: String, enum: ['cash_receipt', 'bank_reference'], required: true },
    bankReference: String,
    receiptType: String,
    receipt: { type: Buffer, select: false },
}, { versionKey: false });
export const ManualRefundEvidence = mongoose.model('ManualRefundEvidence', evidenceSchema);
