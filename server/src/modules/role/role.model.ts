import mongoose, { Schema, Document, Types } from 'mongoose';

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface IRole extends Document {
    _id: Types.ObjectId;
    /** Unique machine-readable name e.g. "branch_manager" */
    name: string;
    /** Human-readable label */
    label: string;
    /** Restaurant this role belongs to */
    restaurantId: Types.ObjectId;
    /** Which branch this role belongs to — null means restaurant-level role */
    branchId?: Types.ObjectId;
    /** Array of permission keys granted to this role */
    permissions: string[];
    /** System roles cannot be deleted */
    isSystem: boolean;
    /** Soft-delete */
    isActive: boolean;
    createdBy: Types.ObjectId;
    updatedBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

// ─── Schema ───────────────────────────────────────────────────────────────────

const roleSchema = new Schema<IRole>(
    {
        name: {
            type: String,
            required: [true, 'Role name is required'],
            lowercase: true,
            trim: true,
            maxlength: [60, 'Role name cannot exceed 60 characters'],
            match: [/^[a-z0-9_]+$/, 'Role name must be lowercase alphanumeric with underscores'],
        },
        label: {
            type: String,
            required: [true, 'Role label is required'],
            trim: true,
            maxlength: [100, 'Label cannot exceed 100 characters'],
        },
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Rastaurent',
            required: [true, 'Restaurant is required'],
            index: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            index: true,
        },
        permissions: {
            type: [String],
            default: [],
        },
        isSystem: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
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

// Unique per restaurant per branch (null branchId = restaurant-level)
roleSchema.index({ name: 1, restaurantId: 1, branchId: 1 }, { unique: true });
roleSchema.index({ restaurantId: 1, branchId: 1, isActive: 1 });

const RoleModel = mongoose.model<IRole>('StaffRole', roleSchema);
export default RoleModel;
