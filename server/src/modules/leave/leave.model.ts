// import mongoose, { Schema, Document, Types } from 'mongoose';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * LEAVE REQUEST MODEL
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Tracks staff leave requests with multi-tenant isolation.
//  * 
//  * KEY FIELDS:
//  * - staffProfileId: Staff requesting leave
//  * - dateFrom/dateTo: Leave period
//  * - status: pending, approved, rejected, cancelled
//  * - totalDays: Auto-calculated days (includes weekends)
//  * - isPaid: Whether salary is paid during leave
//  * - restaurantId + branchId: Multi-tenant isolation
//  * 
//  * INDEXES:
//  * - (restaurantId, branchId, staffProfileId) - Main query
//  * - (restaurantId, branchId, status) - Status reports
//  * - (staffProfileId, dateFrom, dateTo) - Overlap detection
//  */

// export type LeaveType = 'annual' | 'sick' | 'casual' | 'unpaid' | 'emergency' | 'maternity' | 'paternity';
// export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

// export interface ILeaveRequest extends Document {
//     _id: Types.ObjectId;
    
//     /** Staff reference */
//     staffProfileId: Types.ObjectId;
//     userId: Types.ObjectId;
    
//     /** Tenant isolation */
//     restaurantId: Types.ObjectId;
//     branchId: Types.ObjectId;
    
//     /** Leave details */
//     leaveType: LeaveType;
//     dateFrom: Date;
//     dateTo: Date;
//     totalDays: number;
//     reason: string;
    
//     /** Status & review */
//     status: LeaveStatus;
//     reviewedBy?: Types.ObjectId;
//     reviewedAt?: Date;
//     rejectionReason?: string;
    
//     /** Payroll */
//     isPaid: boolean;
    
//     /** Timestamps */
//     createdAt: Date;
//     updatedAt: Date;
// }

// // ─── SCHEMA ───────────────────────────────────────────────────────────────────

// const leaveRequestSchema = new Schema<ILeaveRequest>(
//     {
//         staffProfileId: {
//             type: Schema.Types.ObjectId,
//             ref: 'StaffProfile',
//             required: [true, 'Staff profile is required'],
//             index: true,
//         },
//         userId: {
//             type: Schema.Types.ObjectId,
//             ref: 'ResturentUser',
//             required: [true, 'User is required'],
//             index: true,
//         },
//         restaurantId: {
//             type: Schema.Types.ObjectId,
//             ref: 'Restaurant',
//             required: [true, 'Restaurant is required'],
//             index: true,
//         },
//         branchId: {
//             type: Schema.Types.ObjectId,
//             ref: 'Branch',
//             required: [true, 'Branch is required'],
//             index: true,
//         },
//         leaveType: {
//             type: String,
//             enum: ['annual', 'sick', 'casual', 'unpaid', 'emergency', 'maternity', 'paternity'],
//             required: [true, 'Leave type is required'],
//         },
//         dateFrom: {
//             type: Date,
//             required: [true, 'Start date is required'],
//             index: true,
//         },
//         dateTo: {
//             type: Date,
//             required: [true, 'End date is required'],
//             index: true,
//         },
//         totalDays: {
//             type: Number,
//             required: true,
//             min: [0.5, 'Minimum leave is half a day'],
//         },
//         reason: {
//             type: String,
//             required: [true, 'Reason is required'],
//             minlength: [10, 'Reason must be at least 10 characters'],
//             maxlength: [1000, 'Reason cannot exceed 1000 characters'],
//         },
//         status: {
//             type: String,
//             enum: ['pending', 'approved', 'rejected', 'cancelled'],
//             default: 'pending',
//             index: true,
//         },
//         reviewedBy: {
//             type: Schema.Types.ObjectId,
//             ref: 'ResturentUser',
//         },
//         reviewedAt: {
//             type: Date,
//         },
//         rejectionReason: {
//             type: String,
//             maxlength: [500, 'Rejection reason cannot exceed 500 characters'],
//         },
//         isPaid: {
//             type: Boolean,
//             default: true,
//         },
//     },
//     { 
//         timestamps: true,
//         collection: 'leave_requests'
//     }
// );

// // ─── INDEXES ──────────────────────────────────────────────────────────────────

// // Main query: staff leaves in branch
// leaveRequestSchema.index({ restaurantId: 1, branchId: 1, staffProfileId: 1 });

// // Status reports by branch
// leaveRequestSchema.index({ restaurantId: 1, branchId: 1, status: 1 });

// // Overlap detection for same staff
// leaveRequestSchema.index({ staffProfileId: 1, dateFrom: 1, dateTo: 1 });

// // Period-based queries
// leaveRequestSchema.index({ restaurantId: 1, branchId: 1, dateFrom: 1, dateTo: 1 });

// const LeaveRequestModel = mongoose.model<ILeaveRequest>('LeaveRequest', leaveRequestSchema);
// export default LeaveRequestModel; 


// import mongoose, { Schema, Document, Types } from 'mongoose';

// export type LeaveType =
//   | 'annual'
//   | 'sick'
//   | 'casual'
//   | 'unpaid'
//   | 'emergency'
//   | 'maternity'
//   | 'paternity';

// export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

// export interface ILeaveRequest extends Document {
//   _id: Types.ObjectId;
//   staffProfileId: Types.ObjectId;
//   userId: Types.ObjectId;
//   restaurantId: Types.ObjectId;
//   branchId: Types.ObjectId;
//   leaveType: LeaveType;
//   dateFrom: Date;
//   dateTo: Date;
//   totalDays: number;
//   reason: string;
//   status: LeaveStatus;
//   reviewedBy?: Types.ObjectId | null;
//   reviewedAt?: Date | null;
//   rejectionReason?: string | null;
//   isPaid: boolean;
//   createdAt: Date;
//   updatedAt: Date;
// }

// const leaveRequestSchema = new Schema<ILeaveRequest>(
//   {
//     staffProfileId: {
//       type: Schema.Types.ObjectId,
//       ref: 'StaffProfile',
//       required: [true, 'Staff profile is required'],
//       index: true,
//     },
//     userId: {
//       type: Schema.Types.ObjectId,
//       ref: 'ResturentUser',
//       required: [true, 'User is required'],
//       index: true,
//     },
//     restaurantId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Restaurant',
//       required: [true, 'Restaurant is required'],
//       index: true,
//     },
//     branchId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Branch',
//       required: [true, 'Branch is required'],
//       index: true,
//     },
//     leaveType: {
//       type: String,
//       enum: ['annual', 'sick', 'casual', 'unpaid', 'emergency', 'maternity', 'paternity'],
//       required: [true, 'Leave type is required'],
//     },
//     dateFrom: {
//       type: Date,
//       required: [true, 'Start date is required'],
//       index: true,
//     },
//     dateTo: {
//       type: Date,
//       required: [true, 'End date is required'],
//       index: true,
//     },
//     totalDays: {
//       type: Number,
//       required: true,
//       min: [0.5, 'Minimum leave is half a day'],
//     },
//     reason: {
//       type: String,
//       required: [true, 'Reason is required'],
//       minlength: [10, 'Reason must be at least 10 characters'],
//       maxlength: [1000, 'Reason cannot exceed 1000 characters'],
//       trim: true,
//     },
//     status: {
//       type: String,
//       enum: ['pending', 'approved', 'rejected', 'cancelled'],
//       default: 'pending',
//       index: true,
//     },
//     reviewedBy: {
//       type: Schema.Types.ObjectId,
//       ref: 'ResturentUser',
//       default: null,
//     },
//     reviewedAt: {
//       type: Date,
//       default: null,
//     },
//     rejectionReason: {
//       type: String,
//       maxlength: [500, 'Rejection reason cannot exceed 500 characters'],
//       default: null,
//     },
//     isPaid: {
//       type: Boolean,
//       default: true,
//     },
//   },
//   {
//     timestamps: true,
//     collection: 'leave_requests',
//   },
// );

// leaveRequestSchema.index({ restaurantId: 1, branchId: 1, staffProfileId: 1, status: 1 });
// leaveRequestSchema.index({ restaurantId: 1, branchId: 1, status: 1 });
// leaveRequestSchema.index({ staffProfileId: 1, dateFrom: 1, dateTo: 1 });
// leaveRequestSchema.index({ restaurantId: 1, branchId: 1, dateFrom: 1, dateTo: 1 });

// const LeaveRequestModel = mongoose.model<ILeaveRequest>('LeaveRequest', leaveRequestSchema);
// export default LeaveRequestModel;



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