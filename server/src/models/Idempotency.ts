import mongoose, { Schema, Document } from 'mongoose';

export interface IIdempotency extends Document {
    key: string;
    responsePayload?: Record<string, unknown>;
    fingerprint?: string;
    orderId?: mongoose.Types.ObjectId;
    restaurantId?: mongoose.Types.ObjectId;
    branchId?: mongoose.Types.ObjectId;
    state?: 'claimed' | 'completed' | 'reconciliation';
    providerSessionId?: string;
    expiresAt?: Date;
}

const idempotencySchema = new Schema<IIdempotency>(
    {
        key: {
            type: String,
            required: [true, 'Idempotency key is required'],
            unique: true,
            index: true,
        },
        fingerprint: String,
        orderId: { type: Schema.Types.ObjectId, ref: 'ResturentOrder' },
        restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant' },
        branchId: { type: Schema.Types.ObjectId, ref: 'Branch' },
        state: { type: String, enum: ['claimed','completed','reconciliation'] },
        providerSessionId: String,
        responsePayload: {
            type: Schema.Types.Mixed,

        },
        expiresAt: {
            type: Date,
            expires: 0, // MongoDB TTL index: Document deletes automatically at this time
        },
    },
    { timestamps: true }
);

const IdempotencyModel = mongoose.model<IIdempotency>('Idempotency', idempotencySchema);
export default IdempotencyModel;
