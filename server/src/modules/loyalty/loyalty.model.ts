import mongoose, { Schema, Document, Types } from 'mongoose';

export type LoyaltyTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export interface ILoyaltyProgram extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    branchId: Types.ObjectId;
    points: number; // Current available points
    totalPointsEarned: number; // Lifetime points
    pointsRedeemed: number; // Lifetime redeemed
    tier: LoyaltyTier; // Member tier
    tierMultiplier: number; // Points multiplier (1.0, 1.5, 2.0)
    totalSpent: number; // Total amount spent (PKR)
    orderCount: number; // Total orders
    memberSince: Date;
    lastPointEarned?: Date;
    lastRedeemDate?: Date;
    redeemHistory: Array<{
        orderId: Types.ObjectId;
        pointsUsed: number;
        discountAmount: number;
        date: Date;
    }>;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const loyaltySchema = new Schema<ILoyaltyProgram>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: true,
            unique: true,
            index: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            index: true,
        },
        points: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalPointsEarned: {
            type: Number,
            default: 0,
            min: 0,
        },
        pointsRedeemed: {
            type: Number,
            default: 0,
            min: 0,
        },
        tier: {
            type: String,
            enum: ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'],
            default: 'BRONZE',
        },
        tierMultiplier: {
            type: Number,
            default: 1.0,
            enum: [1.0, 1.5, 2.0], // BRONZE: 1.0x, SILVER: 1.5x, GOLD: 2.0x
        },
        totalSpent: {
            type: Number,
            default: 0,
            min: 0,
        },
        orderCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        memberSince: {
            type: Date,
            default: Date.now,
        },
        lastPointEarned: Date,
        lastRedeemDate: Date,
        redeemHistory: [
            {
                orderId: {
                    type: Schema.Types.ObjectId,
                    ref: 'Order',
                },
                pointsUsed: Number,
                discountAmount: Number,
                date: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
loyaltySchema.index({ userId: 1, tier: 1 });
loyaltySchema.index({ branchId: 1, tier: 1 });
loyaltySchema.index({ totalSpent: -1 }); // For leaderboards

const LoyaltyModel = mongoose.model<ILoyaltyProgram>('LoyaltyProgram', loyaltySchema);

export default LoyaltyModel;
