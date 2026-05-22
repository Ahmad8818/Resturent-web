import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStockLog extends Document {
    type: 'IN' | 'OUT';
    source: 'ORDER' | 'MANUAL' | 'WASTAGE' | 'PURCHASE';
    itemId: Types.ObjectId;
    quantity: number;
    referenceId?: Types.ObjectId;
    createdBy: Types.ObjectId;
    branchId: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const stockLogSchema = new Schema<IStockLog>(
    {
        type: {
            type: String,
            enum: ['IN', 'OUT'],
            required: true,
        },
        source: {
            type: String,
            enum: ['ORDER', 'MANUAL', 'WASTAGE', 'PURCHASE'],
            required: true,
        },
        itemId: {
            type: Schema.Types.ObjectId,
            ref: 'InventoryItem',
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: [0.01, 'Quantity must be positive'],
        },
        referenceId: {
            type: Schema.Types.ObjectId,
            required: false, // OrderId, UserId, etc.
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: true,
        },
    },
    { timestamps: true }
);

// Indexes
stockLogSchema.index({ branchId: 1, itemId: 1, createdAt: -1 });
stockLogSchema.index({ referenceId: 1 }, { sparse: true });

const StockLogModel = mongoose.model<IStockLog>('StockLog', stockLogSchema);
export default StockLogModel;
