import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IVoidRefundLog extends Document {
    branchId: mongoose.Types.ObjectId;
    type: 'VOID' | 'REFUND';
    reason: string;
    amount: number;
    orderId: mongoose.Types.ObjectId;
    employeeId: mongoose.Types.ObjectId;
    managerApprovalId?: mongoose.Types.ObjectId;
    timestamp: Date;
}

const VoidRefundLogSchema = new Schema<IVoidRefundLog>({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    type: { type: String, enum: ['VOID', 'REFUND'], required: true, index: true },
    reason: { type: String, required: true },
    amount: { type: Number, required: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'ResturentOrder', required: true },
    employeeId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true, index: true },
    managerApprovalId: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
    timestamp: { type: Date, default: Date.now, index: true },
}, { timestamps: true });

// Compound indexes for fast reporting queries (branch + date, employee + date)
VoidRefundLogSchema.index({ branchId: 1, timestamp: -1 });
VoidRefundLogSchema.index({ employeeId: 1, timestamp: -1 });
VoidRefundLogSchema.index({ branchId: 1, type: 1, timestamp: -1 });

export default mongoose.model<IVoidRefundLog>('VoidRefundLog', VoidRefundLogSchema);
