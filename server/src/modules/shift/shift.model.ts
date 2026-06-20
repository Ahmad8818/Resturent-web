// import mongoose, { Schema, Document, Types } from 'mongoose';

// export type ShiftType = 'morning' | 'evening' | 'night' | 'custom';

// export interface IShift extends Document {
//   _id: Types.ObjectId;
//   restaurantId: Types.ObjectId;
//   branchId: Types.ObjectId;
//   name: string;
//   shiftType: ShiftType;
//   startTime: string;
//   endTime: string;
//   breakMinutes: number;
//   workingDays: number[];
//   maxStaff?: number;
//   isActive: boolean;
//   createdBy: Types.ObjectId;
//   updatedBy?: Types.ObjectId | null;
//   createdAt: Date;
//   updatedAt: Date;
// }

// export interface IShiftAssignment extends Document {
//   _id: Types.ObjectId;
//   restaurantId: Types.ObjectId;
//   staffProfileId: Types.ObjectId;
//   userId: Types.ObjectId;
//   branchId: Types.ObjectId;
//   shiftId: Types.ObjectId;
//   effectiveFrom: Date;
//   effectiveTo?: Date | null;
//   isActive: boolean;
//   assignedBy: Types.ObjectId;
//   createdAt: Date;
//   updatedAt: Date;
// }

// const shiftSchema = new Schema<IShift>(
//   {
//     restaurantId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Restaurant',
//       required: true,
//       index: true,
//     },
//     branchId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Branch',
//       required: true,
//       index: true,
//     },
//     name: {
//       type: String,
//       required: [true, 'Shift name is required'],
//       trim: true,
//       maxlength: 100,
//     },
//     shiftType: {
//       type: String,
//       enum: ['morning', 'evening', 'night', 'custom'],
//       required: true,
//       index: true,
//     },
//     startTime: {
//       type: String,
//       required: true,
//       match: /^([01]\d|2[0-3]):([0-5]\d)$/,
//     },
//     endTime: {
//       type: String,
//       required: true,
//       match: /^([01]\d|2[0-3]):([0-5]\d)$/,
//     },
//     breakMinutes: {
//       type: Number,
//       default: 30,
//       min: 0,
//       max: 120,
//     },
//     workingDays: {
//       type: [
//         {
//           type: Number,
//           min: 0,
//           max: 6,
//           required: true,
//         },
//       ],
//       required: true,
//       validate: {
//         validator: (days: number[]) => Array.isArray(days) && days.length > 0,
//         message: 'At least one working day is required',
//       },
//     },
//     maxStaff: {
//       type: Number,
//       min: 1,
//       default: undefined,
//     },
//     isActive: { type: Boolean, default: true, index: true },
//     createdBy: {
//       type: Schema.Types.ObjectId,
//       ref: 'ResturentUser',
//       required: true,
//     },
//     updatedBy: {
//       type: Schema.Types.ObjectId,
//       ref: 'ResturentUser',
//       default: null,
//     },
//   },
//   { timestamps: true },
// );

// shiftSchema.index({ restaurantId: 1, branchId: 1, isActive: 1 });
// shiftSchema.index({ restaurantId: 1, branchId: 1, shiftType: 1 });
// shiftSchema.index({ restaurantId: 1, branchId: 1, name: 1 });

// const shiftAssignmentSchema = new Schema<IShiftAssignment>(
//   {
//     restaurantId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Restaurant',
//       required: true,
//       index: true,
//     },
//     staffProfileId: {
//       type: Schema.Types.ObjectId,
//       ref: 'StaffProfile',
//       required: true,
//       index: true,
//     },
//     userId: {
//       type: Schema.Types.ObjectId,
//       ref: 'ResturentUser',
//       required: true,
//       index: true,
//     },
//     branchId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Branch',
//       required: true,
//       index: true,
//     },
//     shiftId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Shift',
//       required: true,
//       index: true,
//     },
//     effectiveFrom: {
//       type: Date,
//       required: true,
//     },
//     effectiveTo: {
//       type: Date,
//       default: null,
//     },
//     isActive: { type: Boolean, default: true, index: true },
//     assignedBy: {
//       type: Schema.Types.ObjectId,
//       ref: 'ResturentUser',
//       required: true,
//     },
    
//   },
//   { timestamps: true },
// );

// shiftAssignmentSchema.index({ staffProfileId: 1, isActive: 1 });
// shiftAssignmentSchema.index({ restaurantId: 1, branchId: 1, shiftId: 1 });
// shiftAssignmentSchema.index(
//   { staffProfileId: 1, isActive: 1 },
//   { unique: true, partialFilterExpression: { isActive: true } },
// );

// export const ShiftModel = mongoose.model<IShift>('Shift', shiftSchema);
// export const ShiftAssignmentModel = mongoose.model<IShiftAssignment>('ShiftAssignment', shiftAssignmentSchema);


import mongoose, { Schema, Document, Types } from 'mongoose';

export type ShiftType = 'morning' | 'evening' | 'night' | 'custom';

export interface IShift extends Document {
  _id: Types.ObjectId;
  restaurantId: Types.ObjectId;
  branchId: Types.ObjectId;
  name: string;
  shiftType: ShiftType;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  lateGraceMinutes: number;
  overtimeAllowedAfterMinutes: number;
  workingDays: number[];
  maxStaff?: number;
  isActive: boolean;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IShiftAssignment extends Document {
  _id: Types.ObjectId;
  restaurantId: Types.ObjectId;
  staffProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  branchId: Types.ObjectId;
  shiftId: Types.ObjectId;
  effectiveFrom: Date;
  effectiveTo?: Date | null;
  isActive: boolean;
  assignedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const shiftSchema = new Schema<IShift>(
  {
    restaurantId: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Shift name is required'],
      trim: true,
      maxlength: 100,
    },
    shiftType: {
      type: String,
      enum: ['morning', 'evening', 'night', 'custom'],
      required: true,
      index: true,
    },
    startTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):([0-5]\d)$/,
    },
    endTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):([0-5]\d)$/,
    },
    breakMinutes: {
      type: Number,
      default: 30,
      min: 0,
      max: 240,
    },
    lateGraceMinutes: {
      type: Number,
      default: 10,
      min: 0,
      max: 240,
    },
    overtimeAllowedAfterMinutes: {
      type: Number,
      default: 0,
      min: 0,
      max: 240,
    },
    workingDays: {
      type: [
        {
          type: Number,
          min: 0,
          max: 6,
          required: true,
        },
      ],
      required: true,
      validate: {
        validator: (days: number[]) => Array.isArray(days) && days.length > 0,
        message: 'At least one working day is required',
      },
    },
    maxStaff: {
      type: Number,
      min: 1,
      default: undefined,
    },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'ResturentUser',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'ResturentUser',
      default: null,
    },
  },
  { timestamps: true },
);

shiftSchema.index({ restaurantId: 1, branchId: 1, isActive: 1 });
shiftSchema.index({ restaurantId: 1, branchId: 1, shiftType: 1 });
shiftSchema.index({ restaurantId: 1, branchId: 1, name: 1 });

const shiftAssignmentSchema = new Schema<IShiftAssignment>(
  {
    restaurantId: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    staffProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'StaffProfile',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'ResturentUser',
      required: true,
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
      index: true,
    },
    shiftId: {
      type: Schema.Types.ObjectId,
      ref: 'Shift',
      required: true,
      index: true,
    },
    effectiveFrom: {
      type: Date,
      required: true,
    },
    effectiveTo: {
      type: Date,
      default: null,
    },
    isActive: { type: Boolean, default: true, index: true },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'ResturentUser',
      required: true,
    },
  },
  { timestamps: true },
);

shiftAssignmentSchema.index({ staffProfileId: 1, isActive: 1 });
shiftAssignmentSchema.index({ restaurantId: 1, branchId: 1, shiftId: 1 });
shiftAssignmentSchema.index(
  { staffProfileId: 1, isActive: 1 },
  { unique: true, partialFilterExpression: { isActive: true } },
);

export const ShiftModel = mongoose.model<IShift>('Shift', shiftSchema);
export const ShiftAssignmentModel = mongoose.model<IShiftAssignment>('ShiftAssignment', shiftAssignmentSchema);