import mongoose, { Schema, Document, Types } from 'mongoose';

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface IPermission extends Document {
    _id: Types.ObjectId;
    /** Dot-notation permission string e.g. "staff.create" */
    key: string;
    /** Human-readable label */
    label: string;
    /** Logical grouping e.g. "staff", "attendance", "payroll" */
    module: string;
    /** Short description shown in admin UI */
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

// ─── Schema ───────────────────────────────────────────────────────────────────

const permissionSchema = new Schema<IPermission>(
    {
        key: {
            type: String,
            required: [true, 'Permission key is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[a-z]+\.[a-z_]+$/, 'Permission key format must be "module.action"'],
        },
        label: {
            type: String,
            required: [true, 'Permission label is required'],
            trim: true,
            maxlength: [100, 'Label cannot exceed 100 characters'],
        },
        module: {
            type: String,
            required: [true, 'Module is required'],
            trim: true,
            lowercase: true,
        },
        description: {
            type: String,
            maxlength: [500, 'Description cannot exceed 500 characters'],
        },
    },
    { timestamps: true },
);

permissionSchema.index({ key: 1 });
permissionSchema.index({ module: 1 });

const PermissionModel = mongoose.model<IPermission>('Permission', permissionSchema);
export default PermissionModel;
