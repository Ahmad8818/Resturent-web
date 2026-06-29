// server/src/modules/leave/leave.model.ts
import mongoose, { Schema, Document, Types } from 'mongoose';

export type LeaveType =
  | 'annual'
  | 'sick'
  | 'casual'
  | 'unpaid'
  | 'emergency'
  | 'maternity'
  | 'paternity';

export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface ILeaveRequest extends Document {
  _id: Types.ObjectId;
  staffProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  restaurantId: Types.ObjectId;
  branchId: Types.ObjectId;
  leaveType: LeaveType;
  dateFrom: Date;
  dateTo: Date;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  reviewedBy?: Types.ObjectId | null;
  reviewedAt?: Date | null;
  rejectionReason?: string | null;
  isPaid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const leaveRequestSchema = new Schema<ILeaveRequest>(
  {
    staffProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'StaffProfile',
      required: [true, 'Staff profile is required'],
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'ResturentUser',
      required: [true, 'User is required'],
      index: true,
    },
    restaurantId: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant is required'],
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      required: [true, 'Branch is required'],
      index: true,
    },
    leaveType: {
      type: String,
      enum: ['annual', 'sick', 'casual', 'unpaid', 'emergency', 'maternity', 'paternity'],
      required: [true, 'Leave type is required'],
      index: true,
    },
    dateFrom: {
      type: Date,
      required: [true, 'Start date is required'],
      index: true,
    },
    dateTo: {
      type: Date,
      required: [true, 'End date is required'],
      index: true,
    },
    totalDays: {
      type: Number,
      required: true,
      min: [0.5, 'Minimum leave is half a day'],
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      minlength: [10, 'Reason must be at least 10 characters'],
      maxlength: [1000, 'Reason cannot exceed 1000 characters'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'ResturentUser',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      maxlength: [500, 'Rejection reason cannot exceed 500 characters'],
      default: null,
    },
    isPaid: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'leave_requests',
  },
);

leaveRequestSchema.index({ restaurantId: 1, branchId: 1, staffProfileId: 1, status: 1 });
leaveRequestSchema.index({ restaurantId: 1, branchId: 1, status: 1 });
leaveRequestSchema.index({ staffProfileId: 1, dateFrom: 1, dateTo: 1 });
leaveRequestSchema.index({ restaurantId: 1, branchId: 1, dateFrom: 1, dateTo: 1 });

const LeaveRequestModel = mongoose.model<ILeaveRequest>('LeaveRequest', leaveRequestSchema);
export default LeaveRequestModel;