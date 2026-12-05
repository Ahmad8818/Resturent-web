import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IAddress {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
}

export interface IUser extends Document {
    _id: Types.ObjectId;
    name: string;
    email: string;
    password: string;
    role: 'user' | 'admin' | 'manager' | 'kitchen' | 'chef' | 'delivery' | 'waiter' | 'cleaner' | 'security' | 'other' | 'cashier';
    activeOrdersCount: number;
    maxCapacity: number;
    onDuty: boolean;
    isAvailable: boolean;
    restaurantId?: Types.ObjectId;
    branchId?: Types.ObjectId;
    managerScope?: 'restaurant' | 'branch';
    permissions?: string[];
    phone?: string;
    avatar?: {
        url: string;
        public_id: string;
    };
    address?: IAddress;
    verify_email: boolean;
    otp?: string | null;
    otpPurpose?: 'verify' | 'reset' | 'staff-login';
    otpExpires?: Date | null;
    sessionVersion?: number;
    last_login_date?: Date;
    refresh_token?: string;
    status: 'Active' | 'Inactive' | 'Suspended';
    signUpWithGoogle: boolean;
    googleSubject?: string;
    googleLinkChallenge?: { digest: string; expiresAt: Date };
    order_history: Types.ObjectId[];
    // Account lockout (brute-force protection)
    failedLoginAttempts: number;
    lockUntil?: Date | null;
    // RBAC & Staff Extensibility
    roleRef?: Types.ObjectId;
    staffProfileId?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

const addressSchema = new Schema<IAddress>(
    {
        street: { type: String },
        city: { type: String },
        state: { type: String },
        zipCode: { type: String },
    },
    { _id: false },
);

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, 'Please provide your name'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
            maxlength: [60, 'Name cannot exceed 60 characters'],
        },
        email: {
            type: String,
            required: [true, 'Please provide your email'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
        },
        password: {
            type: String,
            required: [true, 'Please provide a password'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false,
        },
        role: {
            type: String,
            enum: ['user', 'admin', 'manager', 'kitchen', 'chef', 'delivery', 'waiter','cleaner' , 'security' , 'other' , 'cashier'],
            default: 'user',
        },
        activeOrdersCount: {
            type: Number,
            default: 0,
        },
        maxCapacity: {
            type: Number,
            default: 2,
        },
        onDuty: {
            type: Boolean,
            default: false,
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            default: null
        },
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            default: null
        },
        permissions: { type: [String], default: [] },
        managerScope: {
            type: String,
            enum: ['restaurant', 'branch'],
        },
        phone: {
            type: String,
            trim: true,
        },
        avatar: {
            url: { type: String, default: '' },
            public_id: { type: String, default: '' },
        },
        address: {
            type: addressSchema,
        },
        sessionVersion: { type: Number, default: 0 },
        verify_email: {
            type: Boolean,
            default: false,
        },
        otp: {
            type: String,
            default: null,
        },
        otpPurpose: { type: String, enum: ['verify', 'reset', 'staff-login'], select: false },
        otpExpires: {
            type: Date,
            default: null,
        },
        last_login_date: {
            type: Date,
        },
        refresh_token: {
            type: String,
            default: '',
        },
        status: {
            type: String,
            enum: ['Active', 'Inactive', 'Suspended'],
            default: 'Active',
        },
        signUpWithGoogle: {
            type: Boolean,
            default: false,
        },
        googleSubject: { type: String, select: false },
        googleLinkChallenge: {
            type: new Schema({ digest: String, expiresAt: Date }, { _id: false }),
            select: false,
        },
        order_history: [
            {
                type: Schema.Types.ObjectId,
                ref: 'ResturentOrder',
            },
        ],
        // Account lockout (brute-force protection)
        failedLoginAttempts: {
            type: Number,
            default: 0,
        },
        lockUntil: {
            type: Date,
            default: null,
        },
        roleRef: {
            type: Schema.Types.ObjectId,
            ref: 'StaffRole',
        },
        staffProfileId: {
            type: Schema.Types.ObjectId,
            ref: 'StaffProfile',
        },
    },
    { timestamps: true },
);

// ─── Pre-save: Hash password ─────────────────────────────────────────────────
export async function hashPassword(password: string): Promise<string> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.hash(password, 12);
}

userSchema.pre<IUser>('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await hashPassword(this.password);
    next();
});

// ─── Instance method: compare passwords ──────────────────────────────────────
userSchema.methods.comparePassword = async function (
    candidatePassword: string,
): Promise<boolean> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.compare(candidatePassword, this.password);
};

// ─── Indexes ────────────────────────────────────────────────────────────────
userSchema.index({ branchId: 1, role: 1 });
userSchema.index({ status: 1 });

const UserModel = mongoose.model<IUser>('ResturentUser', userSchema);
export default UserModel;
