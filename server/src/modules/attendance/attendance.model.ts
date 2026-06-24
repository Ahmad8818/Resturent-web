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