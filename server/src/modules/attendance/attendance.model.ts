// import mongoose, { Schema, Document, Types } from 'mongoose';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ATTENDANCE MODEL
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Tracks daily attendance for staff members.
 * One record per staff per day (unique constraint).
 * 
 * KEY FIELDS:
 * - staffProfileId: Reference to Staff profile
 * - date: Date of attendance (unique per staff per day)
 * - status: present, absent, late, half_day, on_leave, holiday, sick
 * - checkIn/checkOut: Timestamps of actual clock in/out
 * - workingHours: Calculated from check times
 * - branchId + restaurantId: For multi-tenant isolation
 * 
 * INDEXES:
 * - (restaurantId, branchId, staffProfileId, date) - Main query
 * - (staffProfileId, date) - Staff monthly reports
 * - (date, status) - Branch daily reports
 */

// export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half_day' | 'on_leave' | 'holiday' | 'sick';

// export interface IAttendance extends Document {
//     _id: Types.ObjectId;
    
//     /** Staff reference */
//     staffProfileId: Types.ObjectId;
//     userId: Types.ObjectId;
    
//     /** Tenant isolation */
//     restaurantId: Types.ObjectId;
//     branchId: Types.ObjectId;
    
//     /** Shift reference (optional) */
//     shiftId?: Types.ObjectId;
    
//     /** Attendance date (stored as midnight UTC) */
//     date: Date;
    
//     /** Check times */
//     checkIn?: Date;
//     checkOut?: Date;
    
//     /** Attendance status */
//     status: AttendanceStatus;
    
//     /** Calculated metrics */
//     lateMinutes: number;
//     overtimeMinutes: number;
//     workingHours: number;
    
//     /** Manual entry tracking */
//     isManualEntry: boolean;
//     manualEntryBy?: Types.ObjectId;
    
//     /** Notes (reason for absence, etc.) */
//     notes?: string;
    
//     /** Metadata */
//     createdAt: Date;
//     updatedAt: Date;
// }

// const attendanceSchema = new Schema<IAttendance>(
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
//         shiftId: {
//             type: Schema.Types.ObjectId,
//             ref: 'Shift',
//         },
//         date: {
//             type: Date,
//             required: [true, 'Date is required'],
//             index: true,
//         },
//         checkIn: {
//             type: Date,
//         },
//         checkOut: {
//             type: Date,
//         },
//         status: {
//             type: String,
//             enum: ['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday', 'sick'],
//             default: 'absent',
//             index: true,
//         },
//         lateMinutes: {
//             type: Number,
//             default: 0,
//             min: 0,
//         },
//         overtimeMinutes: {
//             type: Number,
//             default: 0,
//             min: 0,
//         },
//         workingHours: {
//             type: Number,
//             default: 0,
//             min: 0,
//             max: 24,
//         },
//         isManualEntry: {
//             type: Boolean,
//             default: false,
//         },
//         manualEntryBy: {
//             type: Schema.Types.ObjectId,
//             ref: 'ResturentUser',
//         },
//         notes: {
//             type: String,
//             maxlength: 500,
//         },
//     },
//     { 
//         timestamps: true,
//         collection: 'attendance'
//     }
// );

// // ─── INDEXES ──────────────────────────────────────────────────────────────────

// // Composite index for main query pattern
// attendanceSchema.index({ restaurantId: 1, branchId: 1, staffProfileId: 1, date: 1 });

// // Unique constraint: one record per staff per day per branch
// attendanceSchema.index(
//     { restaurantId: 1, branchId: 1, staffProfileId: 1, date: 1 },
//     { unique: true, sparse: true }
// );

// // For staff monthly reports
// attendanceSchema.index({ staffProfileId: 1, date: -1 });

// // For branch daily reports
// attendanceSchema.index({ restaurantId: 1, branchId: 1, date: 1, status: 1 });

// // ─── METHODS ────────────────────────────────────────────────────────────────────

// /**
//  * Calculate working hours from check-in and check-out times
//  */
// attendanceSchema.methods.calculateWorkingHours = function() {
//     if (this.checkIn && this.checkOut) {
//         const diffMs = this.checkOut.getTime() - this.checkIn.getTime();
//         this.workingHours = diffMs / (1000 * 60 * 60); // Convert ms to hours
//     }
// };

// /**
//  * Mark as late if check-in was after expected time
//  */
// attendanceSchema.methods.calculateLateMinutes = function(expectedCheckInTime?: Date) {
//     if (this.checkIn && expectedCheckInTime) {
//         const diffMs = this.checkIn.getTime() - expectedCheckInTime.getTime();
//         if (diffMs > 0) {
//             this.lateMinutes = Math.floor(diffMs / (1000 * 60));
//             if (this.lateMinutes > 0 && this.status !== 'late') {
//                 this.status = 'late';
//             }
//         }
//     }
// };

// /**
//  * Pre-save hook: Calculate metrics
//  */
// attendanceSchema.pre('save', function(next) {
//     if (this.isModified('checkIn') || this.isModified('checkOut')) {
//         (this as any).calculateWorkingHours();
//     }
//     next();
// });

// const AttendanceModel = mongoose.model<IAttendance>('Attendance', attendanceSchema);

// export default AttendanceModel;



import mongoose, { Schema, Document, Types } from 'mongoose';

export type AttendanceStatus =
  | 'present'
  | 'absent'
  | 'late'
  | 'half_day'
  | 'on_leave'
  | 'holiday'
  | 'sick';

export interface IShiftSnapshot {
  shiftId: Types.ObjectId;
  shiftName?: string;
  shiftType?: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  lateGraceMinutes: number;
  overtimeAllowedAfterMinutes: number;
}

export interface IAttendance extends Document {
  _id: Types.ObjectId;
  staffProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  restaurantId: Types.ObjectId;
  branchId: Types.ObjectId;
  shiftId?: Types.ObjectId | null;
  shiftSnapshot?: IShiftSnapshot | null;
  date: Date;
  checkIn?: Date | null;
  checkOut?: Date | null;
  scheduledStart?: Date | null;
  scheduledEnd?: Date | null;
  status: AttendanceStatus;
  lateMinutes: number;
  overtimeMinutes: number;
  grossWorkingMinutes: number;
  breakMinutesApplied: number;
  netWorkingMinutes: number;
  workingHours: number;
  isManualEntry: boolean;
  manualEntryBy?: Types.ObjectId | null;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const shiftSnapshotSchema = new Schema<IShiftSnapshot>(
  {
    shiftId: { type: Schema.Types.ObjectId, ref: 'Shift', required: true },
    shiftName: { type: String, default: '' },
    shiftType: { type: String, default: '' },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    breakMinutes: { type: Number, default: 0, min: 0 },
    lateGraceMinutes: { type: Number, default: 0, min: 0 },
    overtimeAllowedAfterMinutes: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

const attendanceSchema = new Schema<IAttendance>(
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
    shiftId: {
      type: Schema.Types.ObjectId,
      ref: 'Shift',
      default: null,
    },
    shiftSnapshot: {
      type: shiftSnapshotSchema,
      default: null,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true,
    },
    checkIn: { type: Date, default: null },
    checkOut: { type: Date, default: null },
    scheduledStart: { type: Date, default: null },
    scheduledEnd: { type: Date, default: null },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday', 'sick'],
      default: 'absent',
      index: true,
    },
    lateMinutes: { type: Number, default: 0, min: 0 },
    overtimeMinutes: { type: Number, default: 0, min: 0 },
    grossWorkingMinutes: { type: Number, default: 0, min: 0 },
    breakMinutesApplied: { type: Number, default: 0, min: 0 },
    netWorkingMinutes: { type: Number, default: 0, min: 0 },
    workingHours: { type: Number, default: 0, min: 0, max: 24 },
    isManualEntry: { type: Boolean, default: false },
    manualEntryBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser', default: null },
    notes: { type: String, maxlength: 500, default: '' },
  },
  { timestamps: true, collection: 'attendance' },
);

attendanceSchema.index(
  { restaurantId: 1, branchId: 1, staffProfileId: 1, date: 1 },
  { unique: true },
);
attendanceSchema.index({ staffProfileId: 1, date: -1 });
attendanceSchema.index({ restaurantId: 1, branchId: 1, date: 1, status: 1 });

const AttendanceModel = mongoose.model<IAttendance>('Attendance', attendanceSchema);
export default AttendanceModel;