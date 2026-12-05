import mongoose, { Schema, Document, Types } from 'mongoose';
import type { CurrencyRate } from './settings.schema';

export interface IRestaurantSettings extends Document {
    _id: Types.ObjectId;
    restaurantId: Types.ObjectId;
    currency: string;
    checkoutRates?: (CurrencyRate & { effectiveAt: Date })[];
    timezone: string;
    taxRate: number;
    lateCheckInGraceMinutes: number;
    overtimeThresholdMinutes: number;
    leaveApproverRole: string;
    advanceApproverRole: string;
    createdBy: Types.ObjectId;
    updatedBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const restaurantSettingsSchema = new Schema<IRestaurantSettings>(
    {
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: [true, 'Restaurant reference is required'],
            unique: true,
            index: true,
        },
        currency: {
            type: String,
            default: 'PKR',
            trim: true,
        },
        checkoutRates: { type: [new Schema({
            currency: { type: String, required: true, enum: ['PKR', 'USD', 'EUR'] },
            pkrPerUnit: { type: Number, required: true, min: 0.000001 },
            deliveryFee: { type: Number, required: true, min: 0 },
            rounding: { type: String, required: true, enum: ['nearest', 'up', 'down'] },
            effectiveAt: { type: Date, required: true },
        }, { _id: false })], default: undefined },
        timezone: {
            type: String,
            default: 'UTC',
            trim: true,
        },
        taxRate: {
            type: Number,
            default: 0,
            min: 0,
        },
        lateCheckInGraceMinutes: {
            type: Number,
            default: 15,
            min: 0,
        },
        overtimeThresholdMinutes: {
            type: Number,
            default: 480,
            min: 0,
        },
        leaveApproverRole: {
            type: String,
            default: 'manager',
        },
        advanceApproverRole: {
            type: String,
            default: 'admin',
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: true,
        },
        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
        },
    },
    { timestamps: true },
);

const RestaurantSettingsModel = mongoose.model<IRestaurantSettings>('RestaurantSettings', restaurantSettingsSchema);
export default RestaurantSettingsModel;
export { RestaurantSettingsModel };
