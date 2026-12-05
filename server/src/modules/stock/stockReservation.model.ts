import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStockReservationItem {
    menuItemId?: Types.ObjectId;
    inventoryItemId: Types.ObjectId;
    quantity: number;
}

export interface IStockReservation extends Document {
    orderId: Types.ObjectId;
    branchId: Types.ObjectId;
    items: IStockReservationItem[];
    status: 'RESERVED' | 'CONFIRMED' | 'RELEASED';
    expiresAt: Date;
    idempotencyKey?: string;
    createdAt: Date;
    updatedAt: Date;
}

const stockReservationSchema = new Schema<IStockReservation>(
    {
        orderId: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentOrder',
            required: true,
            unique: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: true,
        },
        items: [
            {
                menuItemId: { type: Schema.Types.ObjectId },
                inventoryItemId: {
                    type: Schema.Types.ObjectId,
                    ref: 'InventoryItem',
                    required: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: [0.001, 'Quantity must be positive'],
                },
            },
        ],
        status: {
            type: String,
            enum: ['RESERVED', 'CONFIRMED', 'RELEASED'],
            default: 'RESERVED',
            required: true,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        idempotencyKey: {
            type: String,
            required: false,
        },
    },
    { timestamps: true }
);

// Indexes
stockReservationSchema.index({ status: 1, expiresAt: 1 });
// Standard index for querying expired reservations safely via the cron job.
// We DO NOT use MongoDB TTL (expireAfterSeconds) because we must run compensation logic to release stock.
stockReservationSchema.index({ expiresAt: 1 });

const StockReservationModel = mongoose.model<IStockReservation>('StockReservation', stockReservationSchema);
export default StockReservationModel;
