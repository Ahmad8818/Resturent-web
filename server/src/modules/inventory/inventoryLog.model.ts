import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInventoryLog extends Document {
    type: 'RESTOCK' | 'CONSUME' | 'REFUND' | 'WASTAGE';
    inventoryItemId: Types.ObjectId;
    batchId?: Types.ObjectId;
    quantity: number; // Positive for IN, negative for OUT
    costPrice: number;
    referenceId?: Types.ObjectId; // OrderId or WasteLogId
    performedBy?: Types.ObjectId;
    branchId: Types.ObjectId;
    createdAt: Date;
}

const inventoryLogSchema = new Schema<IInventoryLog>(
    {
        type: {
            type: String,
            enum: ['RESTOCK', 'CONSUME', 'REFUND', 'WASTAGE'],
            required: true,
        },
        inventoryItemId: {
            type: Schema.Types.ObjectId,
            ref: 'InventoryItem',
            required: true,
        },
        batchId: {
            type: Schema.Types.ObjectId,
            required: false,
        },
        quantity: {
            type: Number,
            required: true,
        },
        costPrice: {
            type: Number,
            required: true,
            min: [0, 'Cost price cannot be negative'],
        },
        referenceId: {
            type: Schema.Types.ObjectId,
            required: false,
        },
        performedBy: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: function (this: IInventoryLog) { return !this.referenceId || !['CONSUME', 'REFUND'].includes(this.type); },
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: true,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false }
    }
);

// Indexes for auditing & reporting performance
inventoryLogSchema.index({ branchId: 1, createdAt: -1 });
inventoryLogSchema.index({ inventoryItemId: 1, createdAt: -1 });
inventoryLogSchema.index({ type: 1, createdAt: -1 });

const InventoryLogModel = mongoose.model<IInventoryLog>('InventoryLog', inventoryLogSchema);
export default InventoryLogModel;
