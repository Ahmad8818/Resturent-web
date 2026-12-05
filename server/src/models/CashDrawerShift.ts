import mongoose, { Document, Schema } from 'mongoose';

export interface ICashDrawerShift extends Document {
    branchId: mongoose.Types.ObjectId;
    cashierId: mongoose.Types.ObjectId;
    shiftStart: Date;
    shiftEnd?: Date;
    openingBalance: number;
    expectedClosingBalance: number; // Calculated from cash sales
    actualClosingBalance?: number;  // Entered by cashier/manager
    discrepancyAmount?: number;     // actual - expected
    noSaleOpenings: number;         // Count of times drawer was opened without a sale
    status: 'OPEN' | 'CLOSED';
}

const CashDrawerShiftSchema = new Schema<ICashDrawerShift>({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    cashierId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true, index: true },
    shiftStart: { type: Date, required: true, default: Date.now, index: true },
    shiftEnd: { type: Date },
    openingBalance: { type: Number, required: true },
    expectedClosingBalance: { type: Number, required: true, default: 0 },
    actualClosingBalance: { type: Number },
    discrepancyAmount: { type: Number },
    noSaleOpenings: { type: Number, default: 0 },
    status: { type: String, enum: ['OPEN', 'CLOSED'], default: 'OPEN' }
}, { timestamps: true });

// Compound indexes for reporting
CashDrawerShiftSchema.index({ branchId: 1, shiftStart: -1 });
CashDrawerShiftSchema.index({ cashierId: 1, shiftStart: -1 });

export default mongoose.model<ICashDrawerShift>('CashDrawerShift', CashDrawerShiftSchema);
