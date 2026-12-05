import mongoose, { Document, Schema } from 'mongoose';

export interface IWasteLog extends Document {
    branchId: mongoose.Types.ObjectId;
    inventoryItem: mongoose.Types.ObjectId;
    batchId?: mongoose.Types.ObjectId;
    quantity: number;
    unit: 'g' | 'ml' | 'piece';
    reason: 'SPOILAGE' | 'EXPIRED' | 'MISTAKE' | 'SHRINKAGE' | 'OTHER';
    costLoss: number;
    reportedBy: mongoose.Types.ObjectId;
    notes?: string;
    timestamp: Date;
}

const WasteLogSchema = new Schema<IWasteLog>({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    inventoryItem: { type: Schema.Types.ObjectId, ref: 'InventoryItem', required: true, index: true },
    batchId: { type: Schema.Types.ObjectId },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, enum: ['g', 'ml', 'piece'], required: true },
    reason: { 
        type: String, 
        enum: ['SPOILAGE', 'EXPIRED', 'MISTAKE', 'SHRINKAGE', 'OTHER'], 
        required: true 
    },
    costLoss: { type: Number, required: true, min: 0 },
    reportedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
    notes: { type: String },
    timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

// Compound indexes for fast reporting queries
WasteLogSchema.index({ branchId: 1, timestamp: -1 });
WasteLogSchema.index({ branchId: 1, reason: 1, timestamp: -1 });

export default mongoose.model<IWasteLog>('WasteLog', WasteLogSchema);
