// import mongoose, { Schema, Document, Types } from 'mongoose';

// // ─── Sub-document: Verification Document ────────────────────────────────────

// export interface IStaffDocument {
//     type:
//         | 'cnic'
//         | 'license'
//         | 'bike_registration'
//         | 'certificate'
//         | 'experience_letter'
//         | 'medical'
//         | 'police_clearance'
//         | 'other';
//     label?: string;
//     number?: string;
//     imageUrl?: string;
//     imagePublicId?: string;
//     expiryDate?: Date;
//     isVerified: boolean;
//     verifiedBy?: Types.ObjectId;
//     verifiedAt?: Date;
//     notes?: string;
// }

// // ─── Sub-document: Emergency Contact ────────────────────────────────────────

// export interface IEmergencyContact {
//     name: string;
//     relationship: string;
//     phone: string;
// }

// // ─── Main Interface ──────────────────────────────────────────────────────────

// export type StaffType = 'waiter' | 'chef' | 'kitchen' | 'delivery' | 'cashier' | 'cleaner' | 'security' | 'other';
// export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'probation';
// export type StaffStatus = 'active' | 'on_leave' | 'suspended' | 'terminated' | 'resigned';

// export interface IStaffProfile extends Document {
//     _id: Types.ObjectId;
//     /** Reference to the auth User document */
//     userId?: Types.ObjectId;
//     name?: string;
//     email?: string;
//     phone?: string;
//     position?: string;
//     salary?: number;
//     restaurantId:Types.ObjectId,
//     branchId: Types.ObjectId;
//     /** The dynamic role reference */
//     roleId?: Types.ObjectId;
//     staffType: StaffType;
//     employmentType: EmploymentType;
//     employeeCode: string;
//     /** Date hired */
//     joiningDate: Date;
//     /** Date of exit (termination/resignation) */
//     exitDate?: Date;
//     status: StaffStatus;
//     /** Physical address */
//     address?: string;
//     city?: string;
//     /** Biometric/ID reference */
//     cnic?: string;
//     dateOfBirth?: Date;
//     gender?: 'male' | 'female' | 'other';
//     /** Vehicle info — relevant for delivery riders */
//     vehicleType?: string;
//     vehicleNumber?: string;
//     vehicleRegistration?: string;
//     /** Verification documents */
//     documents: IStaffDocument[];
//     emergencyContact?: IEmergencyContact;
//     /** Notes by manager/admin */
//     notes?: string;
//     createdBy: Types.ObjectId;
//     updatedBy?: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }

// // ─── Sub-Schemas ──────────────────────────────────────────────────────────────

// const staffDocumentSchema = new Schema<IStaffDocument>(
//     {
//         type: {
//             type: String,
//             enum: ['cnic', 'license', 'bike_registration', 'certificate', 'experience_letter', 'medical', 'police_clearance', 'other'],
//             required: true,
//         },
//         label: { type: String, trim: true },
//         number: { type: String, trim: true },
//         imageUrl: { type: String },
//         imagePublicId: { type: String },
//         expiryDate: { type: Date },
//         isVerified: { type: Boolean, default: false },
//         verifiedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
//         verifiedAt: { type: Date },
//         notes: { type: String },
//     },
//     { _id: true },
// );

// const emergencyContactSchema = new Schema<IEmergencyContact>(
//     {
//         name: { type: String, required: true, trim: true },
//         relationship: { type: String, required: true, trim: true },
//         phone: { type: String, required: true, trim: true },
//     },
//     { _id: false },
// );

// // ─── Main Schema ──────────────────────────────────────────────────────────────

// const staffProfileSchema = new Schema<IStaffProfile>(
//     {
//         userId: {
//             type: Schema.Types.ObjectId,
//             ref: 'ResturentUser',
//             index: true,
//             unique: true,
//             sparse: true,
//         },

//          restaurantId: {
//             type: Schema.Types.ObjectId,
//             ref: 'Rastaurent',
//             required: [true, 'Rastaurent is required'],
//             index: true,
//         },

//         branchId: {
//             type: Schema.Types.ObjectId,
//             ref: 'Branch',
//             required: [true, 'Branch is required'],
//             index: true,
//         },
//         roleId: {
//             type: Schema.Types.ObjectId,
//             ref: 'StaffRole',
//         },
//         staffType: {
//             type: String,
//             enum: ['waiter', 'chef', 'kitchen', 'delivery', 'cashier', 'cleaner', 'security', 'other'],
//             required: [true, 'Staff type is required'],
//         },
//         employmentType: {
//             type: String,
//             enum: ['full_time', 'part_time', 'contract', 'probation'],
//             default: 'full_time',
//         },
//         employeeCode: {
//             type: String,
//             required: [true, 'Employee code is required'],
//             // unique: true,
//             trim: true,
//             uppercase: true,
//         },
//         joiningDate: {
//             type: Date,
//             required: [true, 'Joining date is required'],
//         },
//         exitDate: { type: Date },
//         status: {
//             type: String,
//             enum: ['active', 'on_leave', 'suspended', 'terminated', 'resigned'],
//             default: 'active',
//             index: true,
//         },
//         address: { type: String, trim: true },
//         city: { type: String, trim: true },
//         cnic: {
//             type: String,
//             trim: true,
//             match: [/^[0-9]{13}$/, 'CNIC must be 13 digits (no dashes)'],
//         },
//         dateOfBirth: { type: Date },
//         gender: {
//             type: String,
//             enum: ['male', 'female', 'other'],
//         },
//         vehicleType: { type: String, trim: true },
//         vehicleNumber: { type: String, trim: true, uppercase: true },
//         vehicleRegistration: { type: String, trim: true },
//         documents: {
//             type: [staffDocumentSchema],
//             default: [],
//         },
//         emergencyContact: {
//             type: emergencyContactSchema,
//         },
//         notes: { type: String, maxlength: 1000 },
//         createdBy: {
//             type: Schema.Types.ObjectId,
//             ref: 'ResturentUser',
//             required: true,
//         },
//         updatedBy: {
//             type: Schema.Types.ObjectId,
//             ref: 'ResturentUser',
//         },
//     },
//     { timestamps: true },
// );

// // ─── Indexes ──────────────────────────────────────────────────────────────────
// // staffProfileSchema.index({ branchId: 1, status: 1 });
// // staffProfileSchema.index({ branchId: 1, staffType: 1 });
// staffProfileSchema.index({ restaurantId:1, branchId:1, status:1 });
// staffProfileSchema.index({ restaurantId:1, branchId:1, staffType:1 });
// staffProfileSchema.index({ employeeCode: 1 }, { unique: true });
// staffProfileSchema.index({ cnic: 1 }, { sparse: true });

// const StaffProfileModel = mongoose.model<IStaffProfile>('StaffProfile', staffProfileSchema);
// export default StaffProfileModel;


// import mongoose, { Schema, Document, Types } from 'mongoose';

// export interface IStaffDocument {
//   type:
//     | 'cnic'
//     | 'license'
//     | 'bike_registration'
//     | 'certificate'
//     | 'experience_letter'
//     | 'medical'
//     | 'police_clearance'
//     | 'other';
//   label?: string;
//   number?: string;
//   imageUrl?: string;
//   imagePublicId?: string;
//   expiryDate?: Date;
//   isVerified: boolean;
//   verifiedBy?: Types.ObjectId;
//   verifiedAt?: Date;
//   notes?: string;
// }

// export interface IEmergencyContact {
//   name: string;
//   relationship: string;
//   phone: string;
// }

// export type StaffRole =
//   | 'manager'
//   | 'waiter'
//   | 'chef'
//   | 'kitchen'
//   | 'delivery'
//   | 'cashier'
//   | 'cleaner'
//   | 'security'
//   | 'other';

// export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'probation';
// export type StaffStatus = 'active' | 'on_leave' | 'suspended' | 'terminated' | 'resigned';

// export interface IStaffProfile extends Document {
//   _id: Types.ObjectId;
//   userId: Types.ObjectId;
//   restaurantId: Types.ObjectId;
//   branchId: Types.ObjectId;
//   employmentType: EmploymentType;
//   joiningDate: Date;
//   exitDate?: Date | null;
//   status: StaffStatus;
//   salary?: number;
//   address?: string;
//   city?: string;
//   cnic?: string;
//   dateOfBirth?: Date;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   documents: IStaffDocument[];
//   emergencyContact?: IEmergencyContact;
//   notes?: string;
//   createdBy: Types.ObjectId;
//   updatedBy?: Types.ObjectId | null;
//   createdAt: Date;
//   updatedAt: Date;
// }

// const staffDocumentSchema = new Schema<IStaffDocument>(
//   {
//     type: {
//       type: String,
//       enum: [
//         'cnic',
//         'license',
//         'bike_registration',
//         'certificate',
//         'experience_letter',
//         'medical',
//         'police_clearance',
//         'other',
//       ],
//       required: true,
//     },
//     label: { type: String, trim: true },
//     number: { type: String, trim: true },
//     imageUrl: { type: String, default: '' },
//     imagePublicId: { type: String, default: '' },
//     expiryDate: { type: Date },
//     isVerified: { type: Boolean, default: false },
//     verifiedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
//     verifiedAt: { type: Date },
//     notes: { type: String, trim: true },
//   },
//   { _id: true },
// );

// const emergencyContactSchema = new Schema<IEmergencyContact>(
//   {
//     name: { type: String, required: true, trim: true },
//     relationship: { type: String, required: true, trim: true },
//     phone: { type: String, required: true, trim: true },
//   },
//   { _id: false },
// );

// const staffProfileSchema = new Schema<IStaffProfile>(
//   {
//     userId: {
//       type: Schema.Types.ObjectId,
//       ref: 'ResturentUser',
//       required: true,
//       unique: true,
//       index: true,
//     },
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
//     employmentType: {
//       type: String,
//       enum: ['full_time', 'part_time', 'contract', 'probation'],
//       default: 'full_time',
//     },
//     joiningDate: {
//       type: Date,
//       required: true,
//     },
//     exitDate: { type: Date, default: null },
//     status: {
//       type: String,
//       enum: ['active', 'on_leave', 'suspended', 'terminated', 'resigned'],
//       default: 'active',
//       index: true,
//     },
//     salary: {
//       type: Number,
//       min: 0,
//       default: 0,
//     },
//     address: { type: String, trim: true, maxlength: 200 },
//     city: { type: String, trim: true, maxlength: 100 },
//     cnic: {
//       type: String,
//       trim: true,
//       match: [/^[0-9]{13}$/, 'CNIC must be 13 digits (no dashes)'],
//       unique: true,
//       sparse: true,
//     },
//     dateOfBirth: { type: Date },
//     gender: {
//       type: String,
//       enum: ['male', 'female', 'other'],
//     },
//     vehicleType: { type: String, trim: true },
//     vehicleNumber: { type: String, trim: true, uppercase: true },
//     vehicleRegistration: { type: String, trim: true },
//     documents: {
//       type: [staffDocumentSchema],
//       default: [],
//     },
//     emergencyContact: {
//       type: emergencyContactSchema,
//     },
//     notes: { type: String, trim: true, maxlength: 1000 },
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

// staffProfileSchema.index({ restaurantId: 1, branchId: 1, status: 1 });
// staffProfileSchema.index({ restaurantId: 1, branchId: 1, employmentType: 1 });
// staffProfileSchema.index({ restaurantId: 1, branchId: 1, cnic: 1 }, { sparse: true });

// const StaffProfileModel = mongoose.model<IStaffProfile>('StaffProfile', staffProfileSchema);
// export default StaffProfileModel;



import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStaffDocument {
  type:
    | 'cnic'
    | 'license'
    | 'bike_registration'
    | 'certificate'
    | 'experience_letter'
    | 'medical'
    | 'police_clearance'
    | 'other';
  label?: string;
  number?: string;
  imageUrl?: string;
  imagePublicId?: string;
  expiryDate?: Date;
  isVerified: boolean;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  notes?: string;
}

export interface IEmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export type StaffRole =
  | 'manager'
  | 'waiter'
  | 'chef'
  | 'kitchen'
  | 'delivery'
  | 'cashier'
  | 'cleaner'
  | 'security'
  | 'other';

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'probation';
export type StaffStatus = 'active' | 'on_leave' | 'suspended' | 'terminated' | 'resigned';

export interface IStaffProfile extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  restaurantId: Types.ObjectId;
  branchId: Types.ObjectId;
  employeeCode: string;
  employmentType: EmploymentType;
  joiningDate: Date;
  exitDate?: Date | null;
  status: StaffStatus;
  salary?: number;
  address?: string;
  city?: string;
  cnic?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  vehicleType?: string;
  vehicleNumber?: string;
  vehicleRegistration?: string;
  documents: IStaffDocument[];
  emergencyContact?: IEmergencyContact;
  notes?: string;
  currentShift?: {
  assignmentId: Types.ObjectId;
  shift: {
    _id: Types.ObjectId;
    name: string;
    startTime: string;
    endTime: string;
  } | null;
};
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
  
}

const staffDocumentSchema = new Schema<IStaffDocument>(
  {
    type: {
      type: String,
      enum: [
        'cnic',
        'license',
        'bike_registration',
        'certificate',
        'experience_letter',
        'medical',
        'police_clearance',
        'other',
      ],
      required: true,
    },
    label: { type: String, trim: true },
    number: { type: String, trim: true },
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    expiryDate: { type: Date },
    isVerified: { type: Boolean, default: false },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'ResturentUser' },
    verifiedAt: { type: Date },
    notes: { type: String, trim: true },
  },
  { _id: true },
);

const emergencyContactSchema = new Schema<IEmergencyContact>(
  {
    name: { type: String, required: true, trim: true },
    relationship: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const staffProfileSchema = new Schema<IStaffProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'ResturentUser',
      required: true,
      unique: true,
      index: true,
    },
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
    employeeCode: {
      type: String,
      required: [true, 'Employee code is required'],
      trim: true,
      uppercase: true,
      unique: true,
      index: true,
    },
    employmentType: {
      type: String,
      enum: ['full_time', 'part_time', 'contract', 'probation'],
      default: 'full_time',
    },
    joiningDate: {
      type: Date,
      required: true,
    },
    exitDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ['active', 'on_leave', 'suspended', 'terminated', 'resigned'],
      default: 'active',
      index: true,
    },
    salary: {
      type: Number,
      min: 0,
      default: 0,
    },
    address: { type: String, trim: true, maxlength: 200 },
    city: { type: String, trim: true, maxlength: 100 },
    cnic: {
      type: String,
      trim: true,
      match: [/^[0-9]{13}$/, 'CNIC must be 13 digits (no dashes)'],
      unique: true,
      sparse: true,
    },
    dateOfBirth: { type: Date },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    vehicleType: { type: String, trim: true },
    vehicleNumber: { type: String, trim: true, uppercase: true },
    vehicleRegistration: { type: String, trim: true },
    documents: {
      type: [staffDocumentSchema],
      default: [],
    },
    emergencyContact: {
      type: emergencyContactSchema,
    },
    notes: { type: String, trim: true, maxlength: 1000 },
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

staffProfileSchema.index({ restaurantId: 1, branchId: 1, status: 1 });
staffProfileSchema.index({ restaurantId: 1, branchId: 1, employmentType: 1 });
staffProfileSchema.index({ restaurantId: 1, branchId: 1, cnic: 1 }, { sparse: true });

const StaffProfileModel = mongoose.model<IStaffProfile>('StaffProfile', staffProfileSchema);
export default StaffProfileModel;