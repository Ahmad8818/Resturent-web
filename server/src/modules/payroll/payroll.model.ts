// import mongoose, { Schema, Document, Types } from 'mongoose';

// // ─── Interfaces ──────────────────────────────────────────────────────────────

// export type SalaryType = 'monthly' | 'daily' | 'hourly';
// export type PaymentMethod = 'bank_transfer' | 'cash' | 'cheque';

// export interface ISalaryProfile extends Document {
//     _id: Types.ObjectId;
//     staffProfileId: Types.ObjectId;
//     userId: Types.ObjectId;
//     restaurantId: Types.ObjectId;
//     branchId: Types.ObjectId;
//     salaryType: SalaryType;
//     /** Base amount (e.g. monthly salary, or hourly rate) */
//     baseAmount: number;
//     /** Standard working hours expected (for calculation reference) */
//     standardHoursPerDay: number;
//     paymentMethod: PaymentMethod;
//     bankName?: string;
//     accountTitle?: string;
//     accountNumber?: string;
//     iban?: string;
//     isActive: boolean;
//     createdBy: Types.ObjectId;
//     updatedBy?: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }

// export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled';

// export interface ISalaryPayment extends Document {
//     _id: Types.ObjectId;
//     staffProfileId: Types.ObjectId;
//     userId: Types.ObjectId;
//     restaurantId: Types.ObjectId;
//     branchId: Types.ObjectId;
//     /** Format: "YYYY-MM" */
//     period: string;
//     salaryType: SalaryType;
    
//     // Components (Immutable history of what was paid)
//     baseAmount: number;
//     bonus: number;
    
//     // Deductions
//     absentDeduction: number;
//     latePenalty: number;
//     advanceDeduction: number;
//     otherDuesDeduction: number;
    
//     // Final
//     netPayable: number;
    
//     status: PaymentStatus;
//     paymentMethod: PaymentMethod;
//     paymentDate?: Date;
//     referenceNumber?: string;
//     notes?: string;
    
//     processedBy?: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }

// export type AdvanceStatus = 'pending' | 'approved' | 'rejected' | 'paid_out' | 'settled';

// export interface IAdvancePayment extends Document {
//     _id: Types.ObjectId;
//     staffProfileId: Types.ObjectId;
//     userId: Types.ObjectId;
//     restaurantId: Types.ObjectId;
//     branchId: Types.ObjectId;
    
//     requestDate: Date;
//     amountRequested: number;
//     reason: string;
    
//     status: AdvanceStatus;
//     amountApproved?: number;
    
//     /** Amount to deduct from each monthly salary until settled */
//     monthlyDeductionInstallment?: number;
//     /** Total amount deducted so far */
//     amountSettled: number;
    
//     reviewedBy?: Types.ObjectId;
//     reviewedAt?: Date;
//     rejectionReason?: string;
    
//     createdAt: Date;
//     updatedAt: Date;
// }

// export type StaffDueType = 'uniform' | 'food' | 'damage' | 'loan' | 'other';
// export type DueStatus = 'unpaid' | 'partial' | 'paid' | 'cancelled';

// export interface IStaffDue extends Document {
//     _id: Types.ObjectId;
//     staffProfileId: Types.ObjectId;
//     userId: Types.ObjectId;
//     restaurantId: Types.ObjectId;
//     branchId: Types.ObjectId;
    
//     dueType: StaffDueType;
//     description: string;
//     totalAmount: number;
//     amountPaid: number;
    
//     status: DueStatus;
//     incurredDate: Date;
    
//     createdBy: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }

// // ─── Schemas ──────────────────────────────────────────────────────────────────

// const salaryProfileSchema = new Schema<ISalaryProfile>({
//     staffProfileId: { type: Schema.Types.ObjectId, ref: 'StaffProfile', required: true, index: true, unique: true },
//     userId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
//     restaurantId: { type: Schema.Types.ObjectId, ref: 'Rastaurent', required: [true, 'Restaurant is required'], index: true },
//     branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
//     salaryType: { type: String, enum: ['monthly', 'daily', 'hourly'], required: true },
//     baseAmount: { type: Number, required: true, min: 0 },
//     standardHoursPerDay: { type: Number, default: 8, min: 1, max: 24 },
//     paymentMethod: { type: String, enum: ['bank_transfer', 'cash', 'cheque'], default: 'cash' },
//     bankName: { type: String, trim: true },
//     accountTitle: { type: String, trim: true },
//     accountNumber: { type: String, trim: true },
//     iban: { type: String, trim: true },
//     isActive: { type: Boolean, default: true },
//     createdBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
//     updatedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' }
// }, { timestamps: true });

// const salaryPaymentSchema = new Schema<ISalaryPayment>({
//     staffProfileId: { type: Schema.Types.ObjectId, ref: 'StaffProfile', required: true, index: true },
//     userId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
//     restaurantId: { type: Schema.Types.ObjectId, ref: 'Rastaurent', required: [true, 'Restaurant is required'], index: true },
//     branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
//     period: { type: String, required: true, match: [/^\d{4}-\d{2}$/, 'Period must be YYYY-MM'] },
//     salaryType: { type: String, enum: ['monthly', 'daily', 'hourly'], required: true },
//     baseAmount: { type: Number, required: true, min: 0 },
//     bonus: { type: Number, default: 0, min: 0 },
//     absentDeduction: { type: Number, default: 0, min: 0 },
//     latePenalty: { type: Number, default: 0, min: 0 },
//     advanceDeduction: { type: Number, default: 0, min: 0 },
//     otherDuesDeduction: { type: Number, default: 0, min: 0 },
//     netPayable: { type: Number, required: true },
//     status: { type: String, enum: ['pending', 'processing', 'paid', 'failed', 'cancelled'], default: 'pending', index: true },
//     paymentMethod: { type: String, enum: ['bank_transfer', 'cash', 'cheque'], required: true },
//     paymentDate: { type: Date },
//     referenceNumber: { type: String, trim: true },
//     notes: { type: String },
//     processedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' }
// }, { timestamps: true });

// salaryPaymentSchema.index({ staffProfileId: 1, period: 1 }, { unique: true }); // One payment per period

// const advancePaymentSchema = new Schema<IAdvancePayment>({
//     staffProfileId: { type: Schema.Types.ObjectId, ref: 'StaffProfile', required: true, index: true },
//     userId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
//     restaurantId: { type: Schema.Types.ObjectId, ref: 'Rastaurent', required: [true, 'Restaurant is required'], index: true },
//     branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
//     requestDate: { type: Date, default: Date.now, required: true },
//     amountRequested: { type: Number, required: true, min: 1 },
//     reason: { type: String, required: true, trim: true, maxlength: 500 },
//     status: { type: String, enum: ['pending', 'approved', 'rejected', 'paid_out', 'settled'], default: 'pending', index: true },
//     amountApproved: { type: Number, min: 1 },
//     monthlyDeductionInstallment: { type: Number, min: 1 },
//     amountSettled: { type: Number, default: 0, min: 0 },
//     reviewedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
//     reviewedAt: { type: Date },
//     rejectionReason: { type: String, maxlength: 500 }
// }, { timestamps: true });

// const staffDueSchema = new Schema<IStaffDue>({
//     staffProfileId: { type: Schema.Types.ObjectId, ref: 'StaffProfile', required: true, index: true },
//     userId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
//     restaurantId: { type: Schema.Types.ObjectId, ref: 'Rastaurent', required: [true, 'Restaurant is required'], index: true },
//     branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
//     dueType: { type: String, enum: ['uniform', 'food', 'damage', 'loan', 'other'], required: true },
//     description: { type: String, required: true, trim: true, maxlength: 500 },
//     totalAmount: { type: Number, required: true, min: 1 },
//     amountPaid: { type: Number, default: 0, min: 0 },
//     status: { type: String, enum: ['unpaid', 'partial', 'paid', 'cancelled'], default: 'unpaid', index: true },
//     incurredDate: { type: Date, default: Date.now, required: true },
//     createdBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true }
// }, { timestamps: true });

// export const SalaryProfileModel = mongoose.model<ISalaryProfile>('SalaryProfile', salaryProfileSchema);
// export const SalaryPaymentModel = mongoose.model<ISalaryPayment>('SalaryPayment', salaryPaymentSchema);
// export const AdvancePaymentModel = mongoose.model<IAdvancePayment>('AdvancePayment', advancePaymentSchema);
// export const StaffDueModel = mongoose.model<IStaffDue>('StaffDue', staffDueSchema);



import mongoose, { Schema, Document, Types } from 'mongoose';

export type SalaryType = 'monthly' | 'daily' | 'hourly';
export type PaymentMethod = 'bank_transfer' | 'cash' | 'cheque';

export interface ISalaryProfile extends Document {
  _id: Types.ObjectId;
  staffProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  restaurantId: Types.ObjectId;
  branchId: Types.ObjectId;
  salaryType: SalaryType;
  baseAmount: number;
  standardHoursPerDay: number;
  paymentMethod: PaymentMethod;
  bankName?: string;
  accountTitle?: string;
  accountNumber?: string;
  iban?: string;
  isActive: boolean;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled';

export interface ISalaryPayment extends Document {
  _id: Types.ObjectId;
  staffProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  restaurantId: Types.ObjectId;
  branchId: Types.ObjectId;
  period: string;
  periodStart?: Date;
  periodEnd?: Date;
  salaryType: SalaryType;

  baseAmount: number;
  calculatedBase: number;
  bonus: number;
  dailyRate: number;
  hourlyRate: number;

  daysPresent: number;
  daysAbsent: number;
  daysLate: number;
  daysHalfDay: number;
  paidLeaveDays: number;
  unpaidLeaveDays: number;
  holidayDays: number;
  sickDays: number;

  totalLateMinutes: number;
  totalOvertimeMinutes: number;
  totalNetWorkingMinutes: number;

  absentDeduction: number;
  halfDayDeduction: number;
  unpaidLeaveDeduction: number;
  sickLeaveDeduction: number;
  latePenalty: number;
  overtimeBonus: number;

  advanceDeduction: number;
  otherDuesDeduction: number;

  grossPay: number;
  totalDeductions: number;
  netPayable: number;

  calculationSnapshot?: Record<string, any>;

  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  paymentDate?: Date;
  referenceNumber?: string;
  notes?: string;
  processedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type AdvanceStatus = 'pending' | 'approved' | 'rejected' | 'paid_out' | 'settled';

export interface IAdvancePayment extends Document {
  _id: Types.ObjectId;
  staffProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  restaurantId: Types.ObjectId;
  branchId: Types.ObjectId;
  requestDate: Date;
  amountRequested: number;
  reason: string;
  status: AdvanceStatus;
  amountApproved?: number;
  monthlyDeductionInstallment?: number;
  amountSettled: number;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type StaffDueType = 'uniform' | 'food' | 'damage' | 'loan' | 'other';
export type DueStatus = 'unpaid' | 'partial' | 'paid' | 'cancelled';

export interface IStaffDue extends Document {
  _id: Types.ObjectId;
  staffProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  restaurantId: Types.ObjectId;
  branchId: Types.ObjectId;
  dueType: StaffDueType;
  description: string;
  totalAmount: number;
  amountPaid: number;
  status: DueStatus;
  incurredDate: Date;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const salaryProfileSchema = new Schema<ISalaryProfile>(
  {
    staffProfileId: { type: Schema.Types.ObjectId, ref: 'StaffProfile', required: true, index: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Rastaurent', required: [true, 'Restaurant is required'], index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    salaryType: { type: String, enum: ['monthly', 'daily', 'hourly'], required: true },
    baseAmount: { type: Number, required: true, min: 0 },
    standardHoursPerDay: { type: Number, default: 8, min: 1, max: 24 },
    paymentMethod: { type: String, enum: ['bank_transfer', 'cash', 'cheque'], default: 'cash' },
    bankName: { type: String, trim: true },
    accountTitle: { type: String, trim: true },
    accountNumber: { type: String, trim: true },
    iban: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
  },
  { timestamps: true },
);

const salaryPaymentSchema = new Schema<ISalaryPayment>(
  {
    staffProfileId: { type: Schema.Types.ObjectId, ref: 'StaffProfile', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Rastaurent', required: [true, 'Restaurant is required'], index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    period: { type: String, required: true, match: [/^\d{4}-\d{2}$/, 'Period must be YYYY-MM'] },
    periodStart: { type: Date },
    periodEnd: { type: Date },
    salaryType: { type: String, enum: ['monthly', 'daily', 'hourly'], required: true },

    baseAmount: { type: Number, required: true, min: 0 },
    calculatedBase: { type: Number, default: 0, min: 0 },
    bonus: { type: Number, default: 0, min: 0 },
    dailyRate: { type: Number, default: 0, min: 0 },
    hourlyRate: { type: Number, default: 0, min: 0 },

    daysPresent: { type: Number, default: 0, min: 0 },
    daysAbsent: { type: Number, default: 0, min: 0 },
    daysLate: { type: Number, default: 0, min: 0 },
    daysHalfDay: { type: Number, default: 0, min: 0 },
    paidLeaveDays: { type: Number, default: 0, min: 0 },
    unpaidLeaveDays: { type: Number, default: 0, min: 0 },
    holidayDays: { type: Number, default: 0, min: 0 },
    sickDays: { type: Number, default: 0, min: 0 },

    totalLateMinutes: { type: Number, default: 0, min: 0 },
    totalOvertimeMinutes: { type: Number, default: 0, min: 0 },
    totalNetWorkingMinutes: { type: Number, default: 0, min: 0 },

    absentDeduction: { type: Number, default: 0, min: 0 },
    halfDayDeduction: { type: Number, default: 0, min: 0 },
    unpaidLeaveDeduction: { type: Number, default: 0, min: 0 },
    sickLeaveDeduction: { type: Number, default: 0, min: 0 },
    latePenalty: { type: Number, default: 0, min: 0 },
    overtimeBonus: { type: Number, default: 0, min: 0 },

    advanceDeduction: { type: Number, default: 0, min: 0 },
    otherDuesDeduction: { type: Number, default: 0, min: 0 },

    grossPay: { type: Number, required: true, min: 0 },
    totalDeductions: { type: Number, default: 0, min: 0 },
    netPayable: { type: Number, required: true, min: 0 },

    calculationSnapshot: { type: Schema.Types.Mixed, default: {} },

    status: { type: String, enum: ['pending', 'processing', 'paid', 'failed', 'cancelled'], default: 'pending', index: true },
    paymentMethod: { type: String, enum: ['bank_transfer', 'cash', 'cheque'], required: true },
    paymentDate: { type: Date },
    referenceNumber: { type: String, trim: true },
    notes: { type: String },
    processedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
  },
  { timestamps: true },
);

salaryPaymentSchema.index({ staffProfileId: 1, period: 1 }, { unique: true });

const advancePaymentSchema = new Schema<IAdvancePayment>(
  {
    staffProfileId: { type: Schema.Types.ObjectId, ref: 'StaffProfile', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Rastaurent', required: [true, 'Restaurant is required'], index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    requestDate: { type: Date, default: Date.now, required: true },
    amountRequested: { type: Number, required: true, min: 1 },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'paid_out', 'settled'], default: 'pending', index: true },
    amountApproved: { type: Number, min: 1 },
    monthlyDeductionInstallment: { type: Number, min: 1 },
    amountSettled: { type: Number, default: 0, min: 0 },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
    reviewedAt: { type: Date },
    rejectionReason: { type: String, maxlength: 500 },
  },
  { timestamps: true },
);

const staffDueSchema = new Schema<IStaffDue>(
  {
    staffProfileId: { type: Schema.Types.ObjectId, ref: 'StaffProfile', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: 'Rastaurent', required: [true, 'Restaurant is required'], index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    dueType: { type: String, enum: ['uniform', 'food', 'damage', 'loan', 'other'], required: true },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    totalAmount: { type: Number, required: true, min: 1 },
    amountPaid: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['unpaid', 'partial', 'paid', 'cancelled'], default: 'unpaid', index: true },
    incurredDate: { type: Date, default: Date.now, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser', required: true },
  },
  { timestamps: true },
);

export const SalaryProfileModel = mongoose.model<ISalaryProfile>('SalaryProfile', salaryProfileSchema);
export const SalaryPaymentModel = mongoose.model<ISalaryPayment>('SalaryPayment', salaryPaymentSchema);
export const AdvancePaymentModel = mongoose.model<IAdvancePayment>('AdvancePayment', advancePaymentSchema);
export const StaffDueModel = mongoose.model<IStaffDue>('StaffDue', staffDueSchema);