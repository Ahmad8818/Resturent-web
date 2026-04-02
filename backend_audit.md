# Backend Architecture Audit

## Project Structure
```
server/src/models
├── Category.ts
├── Chef.ts
├── Idempotency.ts
├── MenuItem.ts
├── Order.ts
├── Review.ts
├── Table.ts
├── TableBooking.ts
└── User.ts
server/src/services
├── cloudinaryService.ts
└── orderService.ts
server/src/controllers
├── authController.ts
├── bookingController.ts
├── categoryController.ts
├── chefController.ts
├── menuController.ts
├── orderController.ts
├── reviewController.ts
├── tableController.ts
└── userController.ts
server/src/middleware
├── errorHandler.ts
├── multer.ts
├── protect.ts
├── rateLimiter.ts
├── restrictTo.ts
└── validate.ts
admin/src/hooks
├── booking
│   └── index.ts
├── category
│   └── index.ts
├── chef
│   └── index.ts
├── dashboard
│   └── index.ts
├── menu
│   └── index.ts
├── order
│   └── index.ts
├── review
│   └── index.ts
├── table
│   └── index.ts
├── user
│   └── index.ts
└── useAuth.ts
```

## Source Code

// server/src/models/Category.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICategory extends Document {
    _id: Types.ObjectId;
    name: string;
    image?: {
        url: string;
        public_id: string;
    };
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
    {
        name: {
            type: String,
            required: [true, 'Category name is required'],
            unique: true,
            trim: true,
            maxlength: [50, 'Category name cannot exceed 50 characters'],
        },
        image: {
            url: {
                type: String,
                default: '',
            },
            public_id: {
                type: String,
                default: '',
            },
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

const CategoryModel = mongoose.model<ICategory>('Category', categorySchema, 'resturentcats');
export default CategoryModel;

```

// server/src/models/Chef.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

interface ISignatureDish {
    name: string;
    description: string;
}

interface ISocialLinks {
    instagram?: string;
    linkedin?: string;
    twitter?: string;
}

export interface IChef extends Document {
    _id: Types.ObjectId;
    name: string;
    role: string;               // e.g., "Executive Chef", "Pastry Chef"
    specialty?: string;
    experienceYears?: number;
    bio?: string;
    quote?: string;
    image?: {
        url: string;
        public_id: string;
    };
    signatureDishes: ISignatureDish[];
    awards: string[];
    socialLinks: ISocialLinks;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const signatureDishSchema = new Schema<ISignatureDish>(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
    },
    { _id: false },
);

const socialLinksSchema = new Schema<ISocialLinks>(
    {
        instagram: { type: String, trim: true },
        linkedin: { type: String, trim: true },
        twitter: { type: String, trim: true },
    },
    { _id: false },
);

const chefSchema = new Schema<IChef>(
    {
        name: {
            type: String,
            required: [true, 'Chef name is required'],
            trim: true,
        },
        role: {
            type: String,
            required: [true, 'Chef role is required'],
            trim: true,
            // e.g., "Executive Chef", "Head Pastry Chef"
        },
        specialty: {
            type: String,
            trim: true,
        },
        experienceYears: {
            type: Number,
            min: [0, 'Experience years cannot be negative'],
        },
        bio: {
            type: String,
            maxlength: [2000, 'Bio cannot exceed 2000 characters'],
        },
        quote: {
            type: String,
            maxlength: [300, 'Quote cannot exceed 300 characters'],
        },
        image: {
            url: {
                type: String,
                default: '',
            },
            public_id: {
                type: String,
                default: '',
            },
        },
        signatureDishes: {
            type: [signatureDishSchema],
            default: [],
        },
        awards: {
            type: [String],
            default: [],
        },
        socialLinks: {
            type: socialLinksSchema,
            default: {},
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

const ChefModel = mongoose.model<IChef>('Chef', chefSchema);
export default ChefModel;

```

// server/src/models/Idempotency.ts

```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IIdempotency extends Document {
    key: string;
    responsePayload: any;
    expiresAt: Date;
}

const idempotencySchema = new Schema<IIdempotency>(
    {
        key: {
            type: String,
            required: [true, 'Idempotency key is required'],
            unique: true,
            index: true,
        },
        responsePayload: {
            type: Schema.Types.Mixed,
            required: [true, 'Response payload is required'],
        },
        expiresAt: {
            type: Date,
            required: true,
            expires: 0, // MongoDB TTL index: Document deletes automatically at this time
        },
    },
    { timestamps: true }
);

const IdempotencyModel = mongoose.model<IIdempotency>('Idempotency', idempotencySchema);
export default IdempotencyModel;

```

// server/src/models/MenuItem.ts

```typescript
import mongoose, { Schema, Document, Types, Model } from 'mongoose';

export interface IMenuItem extends Document {
    _id: Types.ObjectId;
    name: string;
    description: string;
    price: number;
    category: Types.ObjectId;
    image: {
        url: string;
        public_id: string;
    };
    ingredients: string[];
    isVegetarian: boolean;
    averageRating: number;
    ratingsQuantity: number;
    isAvailable: boolean;
    featured: boolean;
    preparationTime?: number;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

interface IMenuItemModel extends Model<IMenuItem> {
    calcAverageRatings(menuItemId: Types.ObjectId): Promise<void>;
}

const menuItemSchema = new Schema<IMenuItem, IMenuItemModel>(
    {
        name: {
            type: String,
            required: [true, 'Menu item name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            maxlength: [500, 'Description cannot exceed 500 characters'],
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative'],
        },
        category: {
            type: Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category is required'],
        },
        image: {
            url: {
                type: String,
                required: [true, 'Image URL is required'],
            },
            public_id: {
                type: String,
                required: [true, 'Cloudinary public_id is required'],
            },
        },
        ingredients: {
            type: [String],
            default: [],
        },
        isVegetarian: {
            type: Boolean,
            default: false,
        },
        averageRating: {
            type: Number,
            default: 0,
            min: [0, 'Rating cannot be below 0'],
            max: [5, 'Rating cannot be above 5'],
            set: (val: number) => Math.round(val * 10) / 10,
        },
        ratingsQuantity: {
            type: Number,
            default: 0,
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
        featured: {
            type: Boolean,
            default: false,
        },
        preparationTime: {
            type: Number,    // in minutes
            min: [0, 'Preparation time cannot be negative'],
        },
        tags: {
            type: [String],
            default: [],
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    },
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
menuItemSchema.index({ name: 'text', description: 'text' });
menuItemSchema.index({ category: 1 });
menuItemSchema.index({ averageRating: -1 });
menuItemSchema.index({ price: 1 });

// ─── Static: recalculate average rating ──────────────────────────────────────
menuItemSchema.statics.calcAverageRatings = async function (
    menuItemId: Types.ObjectId,
): Promise<void> {
    const ReviewModel = mongoose.model('Review');
    const stats = await ReviewModel.aggregate([
        { $match: { menuItem: menuItemId } },
        {
            $group: {
                _id: '$menuItem',
                nRating: { $sum: 1 },
                avgRating: { $avg: '$rating' },
            },
        },
    ]);

    if (stats.length > 0) {
        await (this as IMenuItemModel).findByIdAndUpdate(menuItemId, {
            ratingsQuantity: stats[0].nRating,
            averageRating: stats[0].avgRating,
        });
    } else {
        await (this as IMenuItemModel).findByIdAndUpdate(menuItemId, {
            ratingsQuantity: 0,
            averageRating: 0,
        });
    }
};

const MenuItemModel = mongoose.model<IMenuItem, IMenuItemModel>('MenuItem', menuItemSchema);
export default MenuItemModel;

```

// server/src/models/Order.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IOrderItem {
    menuItem: Types.ObjectId;
    name: string;
    image: string;
    quantity: number;
    price: number;  // price locked at time of order
}

export interface IDeliveryAddress {
    street: string;
    city: string;
    state: string;
    zipCode: string;
}

export type OrderStatus =
    | 'pending'
    | 'preparing'
    | 'ready'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';

export type PaymentMethod = 'card' | 'cash_on_delivery';
export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface IOrder extends Document {
    _id: Types.ObjectId;
    orderCode: string;  // Custom order ID for tracking (e.g., 'ORD-9BAFFFB9')
    user: Types.ObjectId;
    items: IOrderItem[];
    deliveryAddress: IDeliveryAddress;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    stripePaymentIntentId?: string;
    orderStatus: OrderStatus;
    subTotal: number;
    tax: number;
    deliveryFee: number;
    totalAmount: number;
    specialInstructions?: string;
    createdAt: Date;
    updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
    {
        menuItem: {
            type: Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: true,
        },
        name: { type: String, required: true },
        image: { type: String, required: true },
        quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] },
        price: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
    },
    { _id: false },
);

const deliveryAddressSchema = new Schema<IDeliveryAddress>(
    {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
    },
    { _id: false },
);

const orderSchema = new Schema<IOrder>(
    {
        orderCode: {
            type: String,
            required: [true, 'Order code is required'],
            unique: true,
            index: true,
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Order must belong to a user'],
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items: IOrderItem[]) => items.length > 0,
                message: 'Order must contain at least one item',
            },
        },
        deliveryAddress: {
            type: deliveryAddressSchema,
            required: [true, 'Delivery address is required'],
        },
        paymentMethod: {
            type: String,
            enum: ['card', 'cash_on_delivery'],
            required: [true, 'Payment method is required'],
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'completed', 'failed'],
            default: 'pending',
        },
        stripePaymentIntentId: {
            type: String,
        },
        orderStatus: {
            type: String,
            enum: ['pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
            default: 'pending',
        },
        subTotal: {
            type: Number,
            required: [true, 'Sub-total is required'],
            min: [0, 'Sub-total cannot be negative'],
        },
        tax: {
            type: Number,
            required: true,
            default: 0,
        },
        deliveryFee: {
            type: Number,
            required: true,
            default: 0,
        },
        totalAmount: {
            type: Number,
            required: [true, 'Total amount is required'],
            min: [0, 'Total amount cannot be negative'],
        },
        specialInstructions: {
            type: String,
            maxlength: [500, 'Special instructions cannot exceed 500 characters'],
        },
    },
    { timestamps: true },
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });

const OrderModel = mongoose.model<IOrder>('ResturentOrder', orderSchema);
export default OrderModel;

```

// server/src/models/Review.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';
import MenuItemModel from './MenuItem';

export interface IReview extends Document {
    _id: Types.ObjectId;
    review: string;
    rating: number;
    user: Types.ObjectId;
    menuItem: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
    {
        review: {
            type: String,
            required: [true, 'Review text is required'],
            trim: true,
            maxlength: [1000, 'Review cannot exceed 1000 characters'],
        },
        rating: {
            type: Number,
            required: [true, 'Rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Review must belong to a user'],
        },
        menuItem: {
            type: Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: [true, 'Review must belong to a menu item'],
        },
    },
    { timestamps: true },
);

// ─── Compound unique index: one review per user per menu item ─────────────────
reviewSchema.index({ user: 1, menuItem: 1 }, { unique: true });

// ─── Populate user on query ───────────────────────────────────────────────────
reviewSchema.pre(/^find/, function (next) {
    (this as mongoose.Query<IReview[], IReview>).populate({
        path: 'user',
        select: 'name avatar',
    });
    next();
});

// ─── Post-save: recalculate ratings on MenuItem ───────────────────────────────
reviewSchema.post<IReview>('save', async function () {
    await MenuItemModel.calcAverageRatings(this.menuItem);
});

// ─── Post-delete: recalculate ratings on MenuItem ────────────────────────────
reviewSchema.post(
    /^findOneAnd/,
    async (doc: IReview | null) => {
        if (doc) {
            await MenuItemModel.calcAverageRatings(doc.menuItem);
        }
    },
);

const ReviewModel = mongoose.model<IReview>('ResturentReview', reviewSchema);
export default ReviewModel;

```

// server/src/models/Table.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export type TableType = 'couple' | 'friends' | 'family' | 'business';

export interface ITable extends Document {
    _id: Types.ObjectId;
    tableNumber: number;
    capacity: number;
    type: TableType;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const tableSchema = new Schema<ITable>(
    {
        tableNumber: {
            type: Number,
            required: [true, 'Table number is required'],
            unique: true,
            min: [1, 'Table number must be positive'],
        },
        capacity: {
            type: Number,
            required: [true, 'Capacity is required'],
            min: [1, 'Capacity must be at least 1'],
        },
        type: {
            type: String,
            enum: ['couple', 'friends', 'family', 'business'],
            required: [true, 'Table type is required'],
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

const TableModel = mongoose.model<ITable>('Table', tableSchema);
export default TableModel;

```

// server/src/models/TableBooking.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type TableType = 'couple' | 'friends' | 'family' | 'business';

export interface ITableBooking extends Document {
    _id: Types.ObjectId;
    user?: Types.ObjectId;       // optional – allows guest bookings
    table?: Types.ObjectId;
    name: string;
    email: string;
    phone: string;
    date: Date;
    time: string;                // e.g., "19:30"
    guests: number;
    tableType: TableType;
    duration: number;             // duration in minutes, defaults to 60
    specialRequest?: string;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
}

const tableBookingSchema = new Schema<ITableBooking>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            // Optional: allows unauthenticated / guest reservations
        },
        table: {
            type: Schema.Types.ObjectId,
            ref: 'Table',
        },
        name: {
            type: String,
            required: [true, 'Guest name is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            trim: true,
        },
        date: {
            type: Date,
            required: [true, 'Reservation date is required'],
        },
        time: {
            type: String,
            required: [true, 'Reservation time is required'],
        },
        guests: {
            type: Number,
            required: [true, 'Number of guests is required'],
            min: [1, 'At least 1 guest is required'],
            max: [20, 'Cannot book for more than 20 guests at once'],
        },
        tableType: {
            type: String,
            enum: ['couple', 'friends', 'family', 'business'],
            required: [true, 'Table type is required'],
        },
        duration: {
            type: Number,
            default: 60,
        },
        specialRequest: {
            type: String,
            maxlength: [500, 'Special request cannot exceed 500 characters'],
        },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'completed', 'cancelled'],
            default: 'pending',
        },
    },
    { timestamps: true },
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
tableBookingSchema.index({ date: 1 });
tableBookingSchema.index({ user: 1 });
tableBookingSchema.index({ status: 1 });

const TableBookingModel = mongoose.model<ITableBooking>('TableBooking', tableBookingSchema);
export default TableBookingModel;

```

// server/src/models/User.ts

```typescript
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
    role: 'user' | 'admin';
    phone?: string;
    avatar?: {
        url: string;
        public_id: string;
    };
    address?: IAddress;
    verify_email: boolean;
    otp?: string | null;
    otpExpires?: Date | null;
    last_login_date?: Date;
    refresh_token?: string;
    status: 'Active' | 'Inactive' | 'Suspended';
    signUpWithGoogle: boolean;
    order_history: Types.ObjectId[];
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
            enum: ['user', 'admin'],
            default: 'user',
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
        verify_email: {
            type: Boolean,
            default: false,
        },
        otp: {
            type: String,
            default: null,
        },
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
        order_history: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Order',
            },
        ],
    },
    { timestamps: true },
);

// ─── Pre-save: Hash password ─────────────────────────────────────────────────
userSchema.pre<IUser>('save', async function (next) {
    if (!this.isModified('password')) return next();
    const bcrypt = await import('bcryptjs');
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// ─── Instance method: compare passwords ──────────────────────────────────────
userSchema.methods.comparePassword = async function (
    candidatePassword: string,
): Promise<boolean> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.compare(candidatePassword, this.password);
};

const UserModel = mongoose.model<IUser>('ResturentUser', userSchema);
export default UserModel;

```

// server/src/services/cloudinaryService.ts

```typescript
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import streamifier from 'streamifier';
import cloudinaryConfig from '../config/cloudinary';

// Initialize cloudinary with config
cloudinaryConfig;

export interface ICloudinaryResponse {
    url: string;
    public_id: string;
}

/**
 * Uploads a buffer to Cloudinary
 * @param buffer The file buffer (from multer)
 * @param folder The folder path in Cloudinary
 * @returns Object containing secure_url and public_id
 */
export const uploadImage = (buffer: Buffer, folder: string): Promise<ICloudinaryResponse> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder,
                use_filename: true,
                unique_filename: true,
                resource_type: 'auto',
            },
            (error, result: UploadApiResponse | undefined) => {
                if (error || !result) {
                    console.error('Cloudinary Upload Error:', error);
                    return reject(new Error('Cloudinary upload failed'));
                }
                resolve({
                    url: result.secure_url,
                    public_id: result.public_id,
                });
            }
        );

        streamifier.createReadStream(buffer).pipe(uploadStream);
    });
};

/**
 * Deletes an image from Cloudinary using its public_id
 * @param public_id The Cloudinary public_id
 * @returns Promise resolving to the deletion result
 */
export const deleteImage = async (public_id: string): Promise<any> => {
    if (!public_id) return null;
    try {
        const result = await cloudinary.uploader.destroy(public_id);
        if (result.result !== 'ok' && result.result !== 'not found') {
            console.warn(`Cloudinary Deletion Warning for ${public_id}:`, result);
        }
        return result;
    } catch (error) {
        console.error(`Cloudinary Deletion Error for ${public_id}:`, error);
        // We don't throw here to avoid crashing the controller logic, 
        // but we log the error for tracking.
        return null;
    }
};

```

// server/src/services/orderService.ts

```typescript
// import mongoose from 'mongoose';
// import OrderModel from '../models/Order';
// import MenuItemModel from '../models/MenuItem';
// import UserModel from '../models/User';
// import AppError from '../utils/AppError';

// export default class OrderService {
//     /**
//      * Creates an order inside an ACID Transaction.
//      * Prevents partial data saving if an error occurs mid-process.
//      */
//     static async createBulletproofOrder(payload: any) {
//         // 1. Start an ACID Transaction session
//         const session = await mongoose.startSession();
//         session.startTransaction();

//         try {
//             // 2. Validate items strictly against the Database
//             const validatedItems = await Promise.all(
//                 payload.items.map(async (item: { menuItemId: string; quantity: number }) => {
//                     // Fetch the live item inside the transaction
//                     const menuItem = await MenuItemModel.findById(item.menuItemId).session(session);

//                     if (!menuItem || !menuItem.isAvailable) {
//                         throw new AppError(`Menu item "${item.menuItemId}" is unavailable or invalid.`, 400);
//                     }

//                     return {
//                         menuItem: menuItem._id,
//                         name: menuItem.name,
//                         image: menuItem.image,
//                         quantity: item.quantity,
//                         price: menuItem.price, // Server validates price natively here
//                     };
//                 })
//             );

//             // 3. Financial calculations
//             const subTotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
//             const tax = parseFloat((subTotal * 0.08).toFixed(2));
//             const deliveryFee = subTotal >= 30 ? 0 : 3.99;
//             const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

//             // 4. Create Order inside the transaction
//             const [order] = await OrderModel.create([{
//                 user: payload.userId,
//                 orderCode: payload.orderCode,
//                 items: validatedItems,
//                 deliveryAddress: payload.deliveryAddress,
//                 paymentMethod: payload.paymentMethod,
//                 subTotal,
//                 tax,
//                 deliveryFee,
//                 totalAmount,
//                 paymentStatus: payload.paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending',
//                 orderStatus: 'pending',
//                 specialInstructions: payload.specialInstructions
//             }], { session });

//             // 5. Update user history inside the transaction
//             await UserModel.findByIdAndUpdate(
//                 payload.userId,
//                 { $push: { order_history: order._id } },
//                 { session }
//             );

//             // 6. Commit the transaction (Saves everything simultaneously)
//             await session.commitTransaction();
//             return order;

//         } catch (error) {
//             // 7. Atomic Rollback: If anything fails, revert the order and history updates
//             await session.abortTransaction();
//             throw error; // Pass the error back up to the controller
//         } finally {
//             session.endSession();
//         }
//     }

//     /**
//      * Strict State Machine for Order Transitions
//      */
//     static async updateOrderStatus(orderId: string, newStatus: string) {
//         // Define allowable state transitions
//         const validTransitions: Record<string, string[]> = {
//             'pending': ['preparing', 'cancelled'],
//             'preparing': ['ready', 'cancelled'],
//             'ready': ['out_for_delivery', 'delivered'],
//             'out_for_delivery': ['delivered'],
//             'delivered': [],
//             'cancelled': [] // Terminal state, no escape
//         };

//         const currentOrder = await OrderModel.findById(orderId);
//         if (!currentOrder) throw new AppError('Order not found.', 404);

//         const allowedNextStates = validTransitions[currentOrder.orderStatus];

//         if (!allowedNextStates || !allowedNextStates.includes(newStatus)) {
//             throw new AppError(`State Machine Error: Cannot transition order from '${currentOrder.orderStatus}' to '${newStatus}'.`, 400);
//         }

//         currentOrder.orderStatus = newStatus as typeof currentOrder.orderStatus;
//         await currentOrder.save();

//         return currentOrder;
//     }
// }

import mongoose from 'mongoose';
import OrderModel from '../models/Order';
import MenuItemModel from '../models/MenuItem';
import UserModel from '../models/User';
import AppError from '../utils/AppError';

export default class OrderService {
    /**
     * Creates an order inside an ACID Transaction with Atomic Stock Deduction.
     * Logic: If any item is out of stock or the user update fails, the whole process reverts.
     */
    static async createBulletproofOrder(payload: {
        userId: string;
        restaurantId: string;
        orderCode: string;
        items: Array<{ menuItemId: string; quantity: number }>;
        deliveryAddress: any;
        paymentMethod: string;
        specialInstructions?: string;
    }) {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            // 1. ATOMIC VALIDATION & STOCK DEDUCTION
            // We use findOneAndUpdate with a stock check to prevent race conditions.
            const validatedItems = await Promise.all(
                payload.items.map(async (item) => {
                    const updatedMenuItem = await MenuItemModel.findOneAndUpdate(
                        {
                            _id: item.menuItemId,
                            restaurantId: payload.restaurantId, // Tenant Isolation
                            isAvailable: true,
                            stock: { $gte: item.quantity } // Concurrency Check: Only deduct if stock is enough
                        },
                        { $inc: { stock: -item.quantity } }, // Atomic Deduction
                        { session, new: true }
                    );

                    if (!updatedMenuItem) {
                        throw new AppError(
                            `Item ${item.menuItemId} is unavailable, out of stock, or invalid for this restaurant.`,
                            400
                        );
                    }

                    return {
                        menuItem: updatedMenuItem._id,
                        name: updatedMenuItem.name,
                        image: updatedMenuItem.image,
                        quantity: item.quantity,
                        price: updatedMenuItem.price, // Trust the DB price, not the client
                    };
                })
            );

            // 2. FINANCIAL CALCULATIONS
            const subTotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
            const tax = parseFloat((subTotal * 0.08).toFixed(2));
            const deliveryFee = subTotal >= 30 ? 0 : 3.99;
            const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

            // 3. CREATE ORDER RECORD
            const [order] = await OrderModel.create(
                [
                    {
                        user: payload.userId,
                        restaurantId: payload.restaurantId, // SaaS Scoping
                        orderCode: payload.orderCode,
                        items: validatedItems,
                        deliveryAddress: payload.deliveryAddress,
                        paymentMethod: payload.paymentMethod,
                        subTotal,
                        tax,
                        deliveryFee,
                        totalAmount,
                        paymentStatus: 'pending',
                        orderStatus: 'pending',
                        specialInstructions: payload.specialInstructions,
                    },
                ],
                { session }
            );

            // 4. UPDATE USER ORDER HISTORY
            await UserModel.findByIdAndUpdate(
                payload.userId,
                { $push: { order_history: order._id } },
                { session }
            );

            // 5. COMMIT TRANSACTION
            // If we reached here, everything succeeded. Save to DB.
            await session.commitTransaction();
            return order;

        } catch (error) {
            // 6. ATOMIC ROLLBACK
            // If any item was out of stock or a DB error occurred, 
            // all stock deductions and records are automatically reverted.
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }

    /**
     * Strict State Machine for Order Transitions with Tenant Isolation
     */
    static async updateOrderStatus(orderId: string, restaurantId: string, newStatus: string) {
        const validTransitions: Record<string, string[]> = {
            'pending': ['preparing', 'cancelled'],
            'preparing': ['ready', 'cancelled'],
            'ready': ['out_for_delivery', 'delivered'],
            'out_for_delivery': ['delivered'],
            'delivered': [],
            'cancelled': []
        };

        // Ensure we only find orders belonging to this specific restaurant owner
        const currentOrder = await OrderModel.findOne({ _id: orderId, restaurantId });

        if (!currentOrder) {
            throw new AppError('Order not found or you do not have permission.', 404);
        }

        const allowedNextStates = validTransitions[currentOrder.orderStatus];

        if (!allowedNextStates || !allowedNextStates.includes(newStatus)) {
            throw new AppError(
                `Invalid transition: Cannot move order from '${currentOrder.orderStatus}' to '${newStatus}'.`,
                400
            );
        }

        currentOrder.orderStatus = newStatus as any;
        await currentOrder.save();

        return currentOrder;
    }
}

```

// server/src/controllers/authController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import UserModel from '../models/User';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/generateToken';
import { sendEmail, verifyEmailTemplate, forgotPasswordTemplate } from '../utils/email';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// ─── Cookie Options ────────────────────────────────────────────────────────────
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'none' as const,
};

// ─── POST /api/auth/register ───────────────────────────────────────────────────
export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return next(new AppError('Please provide name, email, and password.', 400));
    }

    const existing = await UserModel.findOne({ email });
    if (existing) return next(new AppError('An account with this email already exists.', 409));

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const user = await UserModel.create({
        name,
        email,
        password,
        otp,
        otpExpires: Date.now() + 10 * 60 * 1000, // 10 min
    });

    await sendEmail({
        to: email,
        subject: 'Verify your email – Restaurant App',
        html: verifyEmailTemplate(name, otp),
    });

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await UserModel.findByIdAndUpdate(user._id, { refresh_token: refreshToken });

    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(201).json({
        success: true,
        message: 'Registered successfully! Please check your email to verify your account.',
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            accessToken,
        },
    });
});

// ─── POST /api/auth/verify-email ──────────────────────────────────────────────
export const verifyEmail = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) return next(new AppError('User not found.', 404));

    if (user.otp !== otp) return next(new AppError('Invalid OTP.', 400));
    if (!user.otpExpires || user.otpExpires < new Date())
        return next(new AppError('OTP has expired. Please request a new one.', 400));

    user.verify_email = true;
    user.otp = null;
    user.otpExpires = null;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: 'Email verified successfully.',
        data: null,
    });
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppError('Please provide email and password.', 400));
    }

    const user = await UserModel.findOne({ email }).select('+password');
    if (!user) return next(new AppError('Invalid email or password.', 401));

    if (!user.verify_email)
        return next(new AppError('Please verify your email before logging in.', 401));

    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) return next(new AppError('Invalid email or password.', 401));

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await UserModel.findByIdAndUpdate(user._id, {
        last_login_date: new Date(),
        refresh_token: refreshToken,
    });

    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(200).json({
        success: true,
        message: 'Logged in successfully.',
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
            },
            accessToken,
        },
    });
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
export const logout = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (userId) {
        await UserModel.findByIdAndUpdate(userId, { refresh_token: '' });
    }

    res.clearCookie('accessToken', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);

    res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
        data: null,
    });
});

// ─── POST /api/auth/forgot-password ───────────────────────────────────────────
export const forgotPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;
    const user = await UserModel.findOne({ email });
    // Always respond with 200 to prevent email enumeration
    if (!user) {
        return res.status(200).json({
            success: true,
            message: 'If an account exists for this email, you will receive a reset OTP.',
            data: null,
        });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await sendEmail({
        to: email,
        subject: 'Password Reset OTP – Restaurant App',
        html: forgotPasswordTemplate(user.name, otp),
    });

    res.status(200).json({
        success: true,
        message: 'If an account exists for this email, you will receive a reset OTP.',
        data: null,
    });
});

// ─── POST /api/auth/reset-password ────────────────────────────────────────────
export const resetPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp, newPassword } = req.body;

    const user = await UserModel.findOne({ email }).select('+password');
    if (!user) return next(new AppError('User not found.', 404));
    if (user.otp !== otp) return next(new AppError('Invalid OTP.', 400));
    if (!user.otpExpires || user.otpExpires < new Date())
        return next(new AppError('OTP has expired. Please request a new one.', 400));

    user.password = newPassword;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.status(200).json({
        success: true,
        message: 'Password reset successfully. Please log in.',
        data: null,
    });
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
export const getMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserModel.findById(req.user?._id).select('-password -otp -otpExpires -refresh_token');
    res.status(200).json({
        success: true,
        message: 'Profile fetched successfully.',
        data: user,
    });
});

// ─── PATCH /api/auth/update-profile ───────────────────────────────────────────
export const updateProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, phone, address } = req.body;

    // Disallow password changes via this route
    if (req.body.password) {
        return next(new AppError('This route is not for password updates. Use /reset-password.', 400));
    }

    const updated = await UserModel.findByIdAndUpdate(
        req.user?._id,
        { name, phone, address },
        { new: true, runValidators: true },
    ).select('-password -otp -otpExpires -refresh_token');

    res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        data: updated,
    });
});

// ─── PATCH /api/auth/update-avatar ────────────────────────────────────────────
export const updateAvatar = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) return next(new AppError('Please upload an image file.', 400));

    const user = await UserModel.findById(req.user?._id);
    if (!user) return next(new AppError('User not found.', 404));

    // Delete old avatar from Cloudinary if it exists
    if (user.avatar?.public_id) {
        await deleteImage(user.avatar.public_id);
    }

    const uploadResult = await uploadImage(req.file.buffer, 'restaurant/avatars');
    user.avatar = uploadResult;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: 'Avatar updated successfully.',
        data: { avatar: uploadResult.url },
    });
});

// ─── POST /api/auth/google ─────────────────────────────────────────────────────
export const googleAuth = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, avatar } = req.body;

    let user = await UserModel.findOne({ email });

    if (!user) {
        user = await UserModel.create({
            name,
            email,
            password: `google_${Date.now()}`,
            avatar: { url: avatar, public_id: '' },
            signUpWithGoogle: true,
            verify_email: true,
            role: 'user',
        });
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await UserModel.findByIdAndUpdate(user._id, {
        last_login_date: new Date(),
        refresh_token: refreshToken,
    });

    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(200).json({
        success: true,
        message: 'Logged in with Google successfully.',
        data: {
            user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
            accessToken,
        },
    });
});

// ─── POST /api/auth/refresh-token ─────────────────────────────────────────────
export const refreshToken = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) return next(new AppError('No refresh token provided.', 401));

    const decoded = verifyToken(token);
    const user = await UserModel.findById(decoded.id);
    if (!user || user.refresh_token !== token)
        return next(new AppError('Invalid refresh token. Please log in again.', 401));

    const newAccessToken = generateAccessToken(user._id.toString());

    res.cookie('accessToken', newAccessToken, cookieOptions);
    res.status(200).json({
        success: true,
        message: 'Token refreshed successfully.',
        data: { accessToken: newAccessToken },
    });
});

```

// server/src/controllers/bookingController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableBookingModel from '../models/TableBooking';
import TableModel from '../models/Table';

// ─── POST /api/bookings ────────────────────────────────────────────────────────
export const createBooking = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, phone, date, time, guests, tableId, tableType, specialRequest } = req.body;

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    let assignedTableId = tableId;

    // 1. If no tableId provided, find an available table of the requested type/capacity
    if (!assignedTableId) {
        const potentialTables = await TableModel.find({
            isActive: true,
            capacity: { $gte: guests },
            ...(tableType ? { type: tableType } : {})
        });

        // Check availability for each potential table
        for (const table of potentialTables) {
            const overlapping = await TableBookingModel.findOne({
                table: table._id,
                date: bookingDate,
                time,
                status: { $in: ['confirmed', 'pending'] }
            });

            if (!overlapping) {
                assignedTableId = table._id;
                break;
            }
        }
    } else {
        // 2. If tableId provided, verify it's available
        const overlapping = await TableBookingModel.findOne({
            table: assignedTableId,
            date: bookingDate,
            time,
            status: { $in: ['confirmed', 'pending'] }
        });

        if (overlapping) {
            return next(new AppError('This table is already booked for the selected time.', 400));
        }
    }

    if (!assignedTableId) {
        return next(new AppError('No tables available for the selected time and guest count.', 400));
    }

    const booking = await TableBookingModel.create({
        user: req.user?._id,
        table: assignedTableId,
        name,
        email,
        phone,
        date: bookingDate,
        time,
        guests,
        tableType,
        specialRequest,
    });

    res.status(201).json({
        success: true,
        message: 'Table reservation created! We will confirm shortly.',
        data: booking,
    });
});

// ─── GET /api/bookings/my-bookings ────────────────────────────────────────────
export const getMyBookings = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);

    const [total, bookings] = await Promise.all([
        TableBookingModel.countDocuments({ user: req.user?._id }),
        TableBookingModel.find({ user: req.user?._id })
            .populate('table')
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
    ]);

    res.status(200).json({
        success: true,
        message: 'My bookings fetched successfully.',
        data: {
            bookings,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── GET /api/bookings (admin) ────────────────────────────────────────────────
export const getAllBookings = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const status = req.query.status as string | undefined;

    const query = status ? { status } : {};

    const [total, bookings] = await Promise.all([
        TableBookingModel.countDocuments(query),
        TableBookingModel.find(query)
            .populate('user', 'name email rounded')
            .populate('table')
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
    ]);

    res.status(200).json({
        success: true,
        message: 'All bookings fetched successfully.',
        data: {
            bookings,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── PATCH /api/bookings/:id/status (admin) ───────────────────────────────────
export const updateBookingStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
        return next(new AppError(`Invalid status. Valid values: ${validStatuses.join(', ')}`, 400));
    }

    const booking = await TableBookingModel.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true },
    );
    if (!booking) return next(new AppError('Booking not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Booking status updated successfully.',
        data: booking,
    });
});

// ─── DELETE /api/bookings/:id (admin) ────────────────────────────────────────
export const deleteBooking = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const booking = await TableBookingModel.findByIdAndDelete(req.params.id);
    if (!booking) return next(new AppError('Booking not found.', 404));
    res.status(200).json({
        success: true,
        message: 'Booking deleted successfully.',
        data: null,
    });
});

```

// server/src/controllers/categoryController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import CategoryModel from '../models/Category';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// Removed local uploadToCloudinary helper

// ─── GET /api/categories ───────────────────────────────────────────────────────
export const getAllCategories = asyncHandler(async (_req: Request, res: Response) => {
    const categories = await CategoryModel.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({
        success: true,
        message: 'Categories fetched successfully.',
        data: {
            categories,
            results: categories.length,
        },
    });
});

// ─── GET /api/categories/:id ──────────────────────────────────────────────────
export const getCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category || !category.isActive) {
        return next(new AppError('Category not found.', 404));
    }
    res.status(200).json({
        success: true,
        message: 'Category fetched successfully.',
        data: category,
    });
});

// ─── POST /api/categories ─────────────────────────────────────────────────────
export const createCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name } = req.body;
    if (!name) return next(new AppError('Category name is required.', 400));

    if (req.file) {
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/categories');
    }

    const category = await CategoryModel.create(req.body);
    res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        data: category,
    });
});

// ─── PATCH /api/categories/:id ────────────────────────────────────────────────
export const updateCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category) return next(new AppError('Category not found.', 404));

    if (req.file) {
        // Delete old image from Cloudinary safely
        if (category.image?.public_id) {
            await deleteImage(category.image.public_id);
        }
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/categories');
    }

    const updated = await CategoryModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        success: true,
        message: 'Category updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/categories/:id (hard delete) ────────────────────────────────
export const deleteCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category) return next(new AppError('Category not found.', 404));

    try {
        // 1. Delete image from Cloudinary if it exists
        if (category.image?.public_id) {
            await deleteImage(category.image.public_id);
        }

        // 2. Permanently delete from database
        await CategoryModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Category and associated image deleted permanently.',
            data: null,
        });
    } catch (error) {
        console.error('Delete Error:', error);
        return next(new AppError('Failed to delete category and associated media.', 500));
    }
});

```

// server/src/controllers/chefController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import ChefModel from '../models/Chef';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// Removed local uploadToCloudinary helper

// ─── GET /api/chefs ────────────────────────────────────────────────────────────
export const getAllChefs = asyncHandler(async (_req: Request, res: Response) => {
    const chefs = await ChefModel.find({ isActive: true }).sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        message: 'Chefs fetched successfully.',
        data: {
            chefs,
            results: chefs.length,
        },
    });
});

// ─── GET /api/chefs/:id ────────────────────────────────────────────────────────
export const getChef = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const chef = await ChefModel.findOne({ _id: req.params.id, isActive: true });
    if (!chef) return next(new AppError('Chef not found.', 404));
    res.status(200).json({
        success: true,
        message: 'Chef fetched successfully.',
        data: chef,
    });
});

// ─── POST /api/chefs (admin) ──────────────────────────────────────────────────
export const createChef = asyncHandler(async (req: Request, res: Response) => {
    if (req.file) {
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/chefs');
    }

    // Parse embedded JSON fields if sent as form-data strings
    if (typeof req.body.signatureDishes === 'string') {
        try { req.body.signatureDishes = JSON.parse(req.body.signatureDishes); } catch { req.body.signatureDishes = []; }
    }
    if (typeof req.body.awards === 'string') {
        try { req.body.awards = JSON.parse(req.body.awards); } catch { req.body.awards = []; }
    }
    if (typeof req.body.socialLinks === 'string') {
        try { req.body.socialLinks = JSON.parse(req.body.socialLinks); } catch { req.body.socialLinks = {}; }
    }

    const chef = await ChefModel.create(req.body);
    res.status(201).json({
        success: true,
        message: 'Chef created successfully.',
        data: chef,
    });
});

// ─── PATCH /api/chefs/:id (admin) ─────────────────────────────────────────────
export const updateChef = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const chef = await ChefModel.findById(req.params.id);
    if (!chef) return next(new AppError('Chef not found.', 404));

    if (req.file) {
        if (chef.image?.public_id) {
            await deleteImage(chef.image.public_id);
        }
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/chefs');
    }

    if (typeof req.body.signatureDishes === 'string') {
        try { req.body.signatureDishes = JSON.parse(req.body.signatureDishes); } catch { /* keep original */ }
    }

    const updated = await ChefModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        success: true,
        message: 'Chef updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/chefs/:id (admin – permanent delete) ─────────────────────────
export const deleteChef = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const chef = await ChefModel.findById(req.params.id);
    if (!chef) return next(new AppError('Chef not found.', 404));

    try {
        // 1. Delete image from Cloudinary if it exists
        if (chef.image?.public_id) {
            await deleteImage(chef.image.public_id);
        }

        // 2. Permanently delete from database
        await ChefModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Chef and associated image deleted permanently from both systems.',
            data: null,
        });
    } catch (error) {
        console.error('Delete Error:', error);
        return next(new AppError('Failed to delete chef and associated media.', 500));
    }
});

```

// server/src/controllers/menuController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import MenuItemModel from '../models/MenuItem';
import ApiFeatures from '../utils/apiFeatures';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// Removed local uploadToCloudinary helper

// ─── GET /api/menu ─────────────────────────────────────────────────────────────
export const getAllMenuItems = asyncHandler(async (req: Request, res: Response) => {
    const baseQuery = MenuItemModel.find({ isAvailable: true }).populate('category', 'name image');
    const features = new ApiFeatures(baseQuery, req.query as Record<string, string>)
        .filter()
        .search()
        .sort()
        .limitFields()
        .paginate();

    const items = await features.query;
    const total = await MenuItemModel.countDocuments({ isAvailable: true });

    res.status(200).json({
        success: true,
        message: 'Menu items fetched successfully.',
        data: {
            items,
            total,
            results: items.length,
        },
    });
});

// ─── GET /api/menu/featured ────────────────────────────────────────────────────
export const getFeaturedItems = asyncHandler(async (_req: Request, res: Response) => {
    const items = await MenuItemModel.find({ isAvailable: true, averageRating: { $gte: 4 } })
        .populate('category', 'name')
        .sort({ averageRating: -1 })
        .limit(8);

    res.status(200).json({
        success: true,
        message: 'Featured items fetched successfully.',
        data: {
            items,
            results: items.length,
        },
    });
});

// ─── GET /api/menu/:id ─────────────────────────────────────────────────────────
export const getMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id).populate('category', 'name image');
    if (!item || !item.isAvailable) {
        return next(new AppError('Menu item not found.', 404));
    }
    res.status(200).json({
        success: true,
        message: 'Menu item fetched successfully.',
        data: item,
    });
});

// ─── POST /api/menu ────────────────────────────────────────────────────────────
export const createMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) return next(new AppError('Item image is required.', 400));

    const uploadResult = await uploadImage(req.file.buffer, 'restaurant/menu');

    // Parse arrays sent as JSON strings from form-data
    if (typeof req.body.ingredients === 'string') {
        try { req.body.ingredients = JSON.parse(req.body.ingredients); } catch { req.body.ingredients = []; }
    }
    if (typeof req.body.tags === 'string') {
        try { req.body.tags = JSON.parse(req.body.tags); } catch { req.body.tags = []; }
    }

    const item = await MenuItemModel.create({ ...req.body, image: uploadResult });
    res.status(201).json({
        success: true,
        message: 'Menu item created successfully.',
        data: item,
    });
});

// ─── PATCH /api/menu/:id ───────────────────────────────────────────────────────
export const updateMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id);
    if (!item) return next(new AppError('Menu item not found.', 404));

    if (req.file) {
        // Remove old image from Cloudinary safely
        if (item.image?.public_id) {
            await deleteImage(item.image.public_id);
        }
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/menu');
    }

    const updated = await MenuItemModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        success: true,
        message: 'Menu item updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/menu/:id (hard delete) ───────────────────────────────────────
export const deleteMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id);
    if (!item) return next(new AppError('Menu item not found.', 404));

    try {
        // 1. Delete associated image from Cloudinary
        if (item.image?.public_id) {
            await deleteImage(item.image.public_id);
        }

        // 2. Permanently delete from database
        await MenuItemModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Menu item deleted successfully from both DB and Cloudinary.',
            data: null,
        });
    } catch (error) {
        console.error('Delete Error:', error);
        return next(new AppError('Failed to delete menu item. Please try again.', 500));
    }
});

```

// server/src/controllers/orderController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import OrderModel, { IOrder } from '../models/Order';
import MenuItemModel from '../models/MenuItem';
import UserModel from '../models/User';
import stripe from '../config/stripe';
import OrderService from '../services/orderService';
import IdempotencyModel from '../models/Idempotency';

// ─── POST /api/orders ──────────────────────────────────────────────────────────
export const createOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { items, deliveryAddress, paymentMethod, specialInstructions, orderCode, restaurantId } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new AppError('Order must contain at least one item.', 400));
    }

    if (!orderCode) {
        return next(new AppError('Order code is required.', 400));
    }

    // 1. Idempotency Extraction
    // Fallback to orderCode if frontend hasn't implemented the header yet
    const idempotencyKey = (req.headers['idempotency-key'] as string) || `order-${orderCode}`;

    // 2. Exact-Match Idempotency Check (Prevents double-charging or duplicate orders)
    const existingReq = await IdempotencyModel.findOne({ key: idempotencyKey });
    if (existingReq) {
        return res.status(200).json({
            success: true,
            message: 'Order already processed (Idempotency Hit).',
            data: existingReq.responsePayload,
        });
    }

    // 3. Delegate to Service Layer (ACID Transactions)
    const order = await OrderService.createBulletproofOrder({
        userId: req.user?._id?.toString() as string,
        restaurantId: restaurantId as string,
        orderCode,
        items,
        deliveryAddress,
        paymentMethod,
        specialInstructions
    });

    // 4. Save Idempotency Result (Fire and forget, handled async)
    await IdempotencyModel.create({
        key: idempotencyKey,
        responsePayload: order,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Keep for 24h
    });

    res.status(201).json({
        success: true,
        message: 'Order created successfully.',
        data: order,
    });
});

// ─── POST /api/orders/stripe-checkout ─────────────────────────────────────────
export const stripeCheckout = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { items, deliveryAddress, specialInstructions, orderCode, restaurantId } = req.body;
    
    if (!orderCode) {
        return next(new AppError('Order code is required for checkout.', 400));
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new AppError('Order must contain at least one item.', 400));
    }

    // Validate & fetch all items from DB
    const validatedItems = await Promise.all(
        items.map(async (item: { menuItemId: string; quantity: number }) => {
            const menuItem = await MenuItemModel.findById(item.menuItemId);
            if (!menuItem || !menuItem.isAvailable)
                throw new AppError(`Menu item "${item.menuItemId}" is not available.`, 400);
            return { menuItem, quantity: item.quantity };
        }),
    );

    const lineItems = validatedItems.map(({ menuItem, quantity }) => ({
        price_data: {
            currency: 'usd',
            product_data: {
                name: menuItem.name,
                images: menuItem.image?.url ? [menuItem.image.url] : [],
                description: menuItem.description,
            },
            unit_amount: Math.round(menuItem.price * 100), // Stripe uses cents
        },
        quantity,
    }));

    const session = await stripe.checkout.sessions.create({
        line_items: lineItems,
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL}/order-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/checkout`,
        metadata: {
            userId: req.user?._id.toString() || '',
            items: JSON.stringify(items),
            deliveryAddress: JSON.stringify(deliveryAddress),
            specialInstructions: specialInstructions || '',
            orderCode,
            restaurantId: restaurantId || '',
        },
    });

    res.status(200).json({
        success: true,
        message: 'Checkout session created successfully.',
        data: { url: session.url },
    });
});

// ─── POST /api/orders/stripe-webhook ──────────────────────────────────────────
export const stripeWebhook = asyncHandler(async (req: Request, res: Response) => {
    const sig = req.headers['stripe-signature'] as string;
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET!,
        );
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Webhook error';
        res.status(400).send(`Webhook Error: ${message}`);
        return;
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as import('stripe').Stripe.Checkout.Session;
        const meta = session.metadata!;

        const rawItems: { menuItemId: string; quantity: number }[] = JSON.parse(meta.items);
        const deliveryAddress = JSON.parse(meta.deliveryAddress);

        const validatedItems = await Promise.all(
            rawItems.map(async (item) => {
                const menuItem = await MenuItemModel.findById(item.menuItemId);
                if (!menuItem) throw new Error(`MenuItem ${item.menuItemId} not found`);
                return {
                    menuItem: menuItem._id,
                    name: menuItem.name,
                    image: menuItem.image?.url || '',
                    quantity: item.quantity,
                    price: menuItem.price,
                };
            }),
        );

        const subTotal = validatedItems.reduce((s, i) => s + i.price * i.quantity, 0);
        const tax = parseFloat((subTotal * 0.08).toFixed(2));
        const deliveryFee = subTotal >= 30 ? 0 : 3.99;
        const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

        const order = await OrderModel.create({
            user: meta.userId,
            restaurantId: meta.restaurantId,
            orderCode: meta.orderCode,
            items: validatedItems,
            deliveryAddress,
            paymentMethod: 'card',
            paymentStatus: 'completed',
            stripePaymentIntentId: session.payment_intent as string,
            orderStatus: 'pending',
            subTotal,
            tax,
            deliveryFee,
            totalAmount,
            specialInstructions: meta.specialInstructions || '',
        });

        await UserModel.findByIdAndUpdate(meta.userId, {
            $push: { order_history: order._id },
        });
    }

    res.json({ received: true });
});

// ─── GET /api/orders/my-orders ────────────────────────────────────────────────
export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 8);

    const [total, orders] = await Promise.all([
        OrderModel.countDocuments({ user: req.user?._id }),
        OrderModel.find({ user: req.user?._id })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
    ]);

    res.status(200).json({
        success: true,
        message: 'My orders fetched successfully.',
        data: orders,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
    });
});

// ─── GET /api/orders/:id ──────────────────────────────────────────────────────
export const getOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const order = await OrderModel.findById(req.params.id).populate('user', 'name email');
    if (!order) return next(new AppError('Order not found.', 404));

    // Users can only see their own order; admins can see any
    if (
        order.user.toString() !== req.user?._id.toString() &&
        req.user?.role !== 'admin'
    ) {
        return next(new AppError('You do not have permission to view this order.', 403));
    }

    res.status(200).json({
        success: true,
        message: 'Order fetched successfully.',
        data: order,
    });
});

// ─── GET /api/orders (admin) ──────────────────────────────────────────────────
export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const search = (req.query.search as string) || '';

    const query = search
        ? { $or: [{ orderStatus: { $regex: search, $options: 'i' } }] }
        : {};

    const [total, orders] = await Promise.all([
        OrderModel.countDocuments(query),
        OrderModel.find(query)
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
    ]);

    res.status(200).json({
        success: true,
        message: 'All orders fetched successfully.',
        data: {
            orders,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── GET /api/orders/:id/status (polling endpoint) ──────────────────────────
/**
 * Returns the current order status for polling from client.
 * This endpoint is public - allows unauthenticated access for order tracking.
 * Queries by orderCode (custom ID like 'ORD-9BAFFFB9') instead of MongoDB _id.
 */
export const getOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    // Query by orderCode (custom order ID) for public tracking
    const order = await OrderModel.findOne({ orderCode: req.params.id })
        .select('orderStatus updatedAt orderCode')
        .lean();
    
    if (!order) return next(new AppError('Order not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Order status fetched successfully.',
        data: {
            orderId: order.orderCode,
            orderStatus: order.orderStatus,
            updatedAt: order.updatedAt,
        },
    });
});

// ─── PATCH /api/orders/:id/status (admin) ─────────────────────────────────────
/**
 * Updates order status implementing a Strict State Machine via OrderService.
 */
export const updateOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { orderStatus, restaurantId } = req.body;
    
    // Delegate to Service Layer State Machine
    const order = await OrderService.updateOrderStatus(req.params.id as string, restaurantId as string, orderStatus);

    res.status(200).json({
        success: true,
        message: 'Order status updated successfully.',
        data: order,
    });
});

// ─── GET /api/orders/stats (admin) ────────────────────────────────────────────
export const getOrderStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await OrderModel.aggregate([
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                },
                totalRevenue: { $sum: '$totalAmount' },
                totalOrders: { $sum: 1 },
                avgOrderValue: { $avg: '$totalAmount' },
            },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 },
    ]);

    const totalRevenue = await OrderModel.aggregate([
        { $match: { paymentStatus: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    res.status(200).json({
        success: true,
        message: 'Order stats fetched successfully.',
        data: {
            monthlySales: stats,
            totalRevenue: totalRevenue[0]?.total || 0,
        },
    });
});

```

// server/src/controllers/reviewController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import ReviewModel from '../models/Review';
import MenuItemModel from '../models/MenuItem';

// ─── POST /api/reviews ────────────────────────────────────────────────────────
export const createReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { review, rating, menuItemId } = req.body;

    if (!menuItemId) return next(new AppError('menuItemId is required.', 400));

    const item = await MenuItemModel.findById(menuItemId);
    if (!item) return next(new AppError('Menu item not found.', 404));

    // Check if user already reviewed this item (DB unique index will also catch this)
    const existing = await ReviewModel.findOne({ user: req.user?._id, menuItem: menuItemId });
    if (existing) return next(new AppError('You have already reviewed this item.', 400));

    const newReview = await ReviewModel.create({
        review,
        rating,
        user: req.user?._id,
        menuItem: menuItemId,
    });

    res.status(201).json({
        success: true,
        message: 'Review created successfully.',
        data: newReview,
    });
});

// ─── GET /api/reviews/menu/:menuId ────────────────────────────────────────────
export const getMenuItemReviews = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const menuItem = await MenuItemModel.findById(req.params.menuId);
    if (!menuItem) return next(new AppError('Menu item not found.', 404));

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
        ReviewModel.find({ menuItem: req.params.menuId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
        ReviewModel.countDocuments({ menuItem: req.params.menuId }),
    ]);

    res.status(200).json({
        success: true,
        message: 'Reviews fetched successfully.',
        data: {
            reviews,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            results: reviews.length,
        },
    });
});

// ─── PATCH /api/reviews/:id ───────────────────────────────────────────────────
export const updateReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const review = await ReviewModel.findById(req.params.id);
    if (!review) return next(new AppError('Review not found.', 404));

    // Only the review owner can update
    if (review.user.toString() !== req.user?._id.toString()) {
        return next(new AppError('You can only update your own reviews.', 403));
    }

    const updated = await ReviewModel.findByIdAndUpdate(
        req.params.id,
        { review: req.body.review, rating: req.body.rating },
        { new: true, runValidators: true },
    );

    res.status(200).json({
        success: true,
        message: 'Review updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/reviews/:id ──────────────────────────────────────────────────
export const deleteReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const review = await ReviewModel.findById(req.params.id);
    if (!review) return next(new AppError('Review not found.', 404));

    // Owner or admin can delete
    if (
        review.user.toString() !== req.user?._id.toString() &&
        req.user?.role !== 'admin'
    ) {
        return next(new AppError('You do not have permission to delete this review.', 403));
    }

    await ReviewModel.findByIdAndDelete(req.params.id);
    // Post-delete hook on the Review schema will recalculate averageRating

    res.status(200).json({
        success: true,
        message: 'Review deleted successfully.',
        data: null,
    });
});

// ─── GET /api/reviews (admin) ────────────────────────────────────────────────
export const getAllReviews = asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
        ReviewModel.find()
            .populate('user', 'name avatar')
            .populate('menuItem', 'name image')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
        ReviewModel.countDocuments(),
    ]);

    res.status(200).json({
        success: true,
        message: 'All reviews fetched successfully.',
        data: {
            reviews,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            results: reviews.length,
        },
    });
});

```

// server/src/controllers/tableController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableModel from '../models/Table';
import TableBookingModel from '../models/TableBooking';

// ─── GET /api/tables ───────────────────────────────────────────────────────────
export const getAllTables = asyncHandler(async (_req: Request, res: Response) => {
    const tables = await TableModel.find().sort({ tableNumber: 1 });
    res.status(200).json({
        success: true,
        data: tables,
    });
});

// ─── POST /api/tables (admin) ──────────────────────────────────────────────────
export const createTable = asyncHandler(async (req: Request, res: Response) => {
    const { tableNumber, capacity, type } = req.body;

    const existing = await TableModel.findOne({ tableNumber });
    if (existing) {
        throw new AppError(`Table number ${tableNumber} already exists.`, 400);
    }

    const table = await TableModel.create({ tableNumber, capacity, type });

    res.status(201).json({
        success: true,
        message: 'Table created successfully.',
        data: table,
    });
});

// ─── PATCH /api/tables/:id (admin) ─────────────────────────────────────────────
export const updateTable = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const table = await TableModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    if (!table) return next(new AppError('Table not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Table updated successfully.',
        data: table,
    });
});

// ─── DELETE /api/tables/:id (admin) ────────────────────────────────────────────
export const deleteTable = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const table = await TableModel.findByIdAndDelete(req.params.id);
    if (!table) return next(new AppError('Table not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Table deleted successfully.',
    });
});

// ─── GET /api/tables/status ─────────────────────────────────────────────────────
// Returns tables with their status (Available, Booked) for a given date/time
export const getTablesWithStatus = asyncHandler(async (req: Request, res: Response) => {
    const { date, startTime, duration } = req.query; // date format: YYYY-MM-DD, startTime: HH:mm, duration: minutes
    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const tables = await TableModel.find({ isActive: true }).sort({ tableNumber: 1 });
    
    // Fetch all confirmed/pending bookings for this date
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    const bookings = await TableBookingModel.find({
        date: { $gte: targetDate, $lte: dayEnd },
        status: { $in: ['confirmed', 'pending'] }
    });

    const result = tables.map(table => {
        const tableBookings = bookings.filter(b => b.table?.toString() === table._id.toString());
        
        let status = 'available';

        if (startTime) {
            // If startTime is provided, check for overlapping bookings
            const reqStart = new Date(`${date}T${startTime}`);
            const reqDuration = parseInt(duration as string) || 60;
            const reqEnd = new Date(reqStart.getTime() + reqDuration * 60000);

            const isBooked = tableBookings.some(b => {
                const bStart = new Date(`${date}T${b.time}`);
                const bDuration = (b as any).duration || 60;
                const bEnd = new Date(bStart.getTime() + bDuration * 60000);

                // Overlap check: (start1 < end2) && (end1 > start2)
                return (reqStart < bEnd) && (reqEnd > bStart);
            });

            status = isBooked ? 'booked' : 'available';
        } else {
            // Fallback to simple check if any booking exists on that day
            status = tableBookings.length > 0 ? 'booked' : 'available';
        }

        return {
            ...table.toObject(),
            bookings: tableBookings,
            status
        };
    });

    res.status(200).json({
        success: true,
        data: result,
    });
});

// ─── POST /api/tables/seed (admin) ─────────────────────────────────────────────
export const seedTables = asyncHandler(async (_req: Request, res: Response) => {
    const existingCount = await TableModel.countDocuments();
    if (existingCount > 0) {
        return res.status(200).json({ success: true, message: 'Tables already seeded.' });
    }

    const initialTables = [
        { tableNumber: 1, capacity: 2, type: 'couple' },
        { tableNumber: 2, capacity: 2, type: 'couple' },
        { tableNumber: 3, capacity: 4, type: 'friends' },
        { tableNumber: 4, capacity: 4, type: 'friends' },
        { tableNumber: 5, capacity: 6, type: 'family' },
        { tableNumber: 6, capacity: 6, type: 'family' },
        { tableNumber: 7, capacity: 8, type: 'family' },
        { tableNumber: 8, capacity: 4, type: 'business' },
        { tableNumber: 9, capacity: 2, type: 'couple' },
        { tableNumber: 10, capacity: 4, type: 'friends' },
    ];

    await TableModel.insertMany(initialTables);

    res.status(201).json({
        success: true,
        message: '10 initial tables seeded successfully.',
    });
});

```

// server/src/controllers/userController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import UserModel from '../models/User';

// ─── GET /api/users ───────────────────────────────────────────────────────────
export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
    const users = await UserModel.find().sort({ createdAt: -1 });
    
    res.status(200).json({
        success: true,
        message: 'Users fetched successfully.',
        data: users
    });
});

// ─── GET /api/users/:id ───────────────────────────────────────────────────────
export const getUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const user = await UserModel.findById(req.params.id);
    if (!user) {
        return next(new AppError('User not found.', 404));
    }
    
    res.status(200).json({
        success: true,
        message: 'User fetched successfully.',
        data: user
    });
});

// ─── PATCH /api/users/:id/status ──────────────────────────────────────────────
export const updateUserStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    if (!['Active', 'Inactive', 'Suspended'].includes(status)) {
        return next(new AppError('Invalid status.', 400));
    }

    const user = await UserModel.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
    );

    if (!user) {
        return next(new AppError('User not found.', 404));
    }

    res.status(200).json({
        success: true,
        message: `User status updated to ${status}.`,
        data: user
    });
});

// ─── GET /api/users/search ─────────────────────────────────────────────────────
export const searchUsers = asyncHandler(async (req: Request, res: Response) => {
    const { q } = req.query;
    if (!q) {
        return res.status(200).json({ success: true, data: [] });
    }

    const users = await UserModel.find({
        $or: [
            { name: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } }
        ]
    }).limit(20);

    res.status(200).json({
        success: true,
        message: 'Users found.',
        data: users
    });
});

```

// server/src/middleware/errorHandler.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import AppError from '../utils/AppError';

// ─── Error Transformers ──────────────────────────────────────────────────────

const handleCastError = (err: MongooseError.CastError): AppError =>
    new AppError(`Invalid ${err.path}: ${err.value}.`, 400);

const handleDuplicateKeyError = (err: { keyValue: Record<string, unknown> }): AppError => {
    const value = Object.values(err.keyValue)[0];
    return new AppError(
        `Duplicate field value: "${value}". Please use another value.`,
        400,
    );
};

const handleValidationError = (err: MongooseError.ValidationError): AppError => {
    const messages = Object.values(err.errors)
        .map((e) => e.message)
        .join('. ');
    return new AppError(`Validation failed: ${messages}`, 400);
};

const handleJWTError = (): AppError =>
    new AppError('Invalid token. Please log in again.', 401);

const handleJWTExpiredError = (): AppError =>
    new AppError('Your token has expired. Please log in again.', 401);

// ─── Response Formatters ─────────────────────────────────────────────────────

const sendErrorDev = (err: AppError, res: Response): void => {
    res.status(err.statusCode).json({
        success: false,
        message: err.message,
        data: {
            status: err.status,
            statusCode: err.statusCode,
            stack: err.stack,
            error: err,
        },
    });
};

const sendErrorProd = (err: AppError, res: Response): void => {
    if (err.isOperational) {
        // Trusted / known error – send message to client
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            data: null,
        });
    } else {
        // Unknown / programming error – don't leak details
        console.error('💥 PROGRAMMING ERROR:', err);
        res.status(500).json({
            success: false,
            message: 'Something went very wrong!',
            data: null,
        });
    }
};

// ─── Global Error Handler ────────────────────────────────────────────────────

const errorHandler = (
    err: AppError & { code?: number; keyValue?: Record<string, unknown> },
    _req: Request,
    res: Response,
    _next: NextFunction,
): void => {
    const statusCode = err.statusCode || 500;
    const status = err.status || 'error';

    // Create a mutable copy for manipulation
    const errorWithDefaults = Object.assign(err, { statusCode, status });

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(errorWithDefaults, res);
    } else {
        let error = { ...err, message: err.message } as AppError & {
            code?: number;
            keyValue?: Record<string, unknown>;
        };

        if (errorWithDefaults.name === 'CastError') error = handleCastError(errorWithDefaults as unknown as MongooseError.CastError);
        if (errorWithDefaults.code === 11000) error = handleDuplicateKeyError(errorWithDefaults as { keyValue: Record<string, unknown> });
        if (errorWithDefaults.name === 'ValidationError') error = handleValidationError(errorWithDefaults as unknown as MongooseError.ValidationError);
        if (errorWithDefaults.name === 'JsonWebTokenError') error = handleJWTError();
        if (errorWithDefaults.name === 'TokenExpiredError') error = handleJWTExpiredError();

        sendErrorProd(error, res);
    }
};

export default errorHandler;

```

// server/src/middleware/multer.ts

```typescript
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import AppError from '../utils/AppError';

/** Use memory storage so files are available as buffers for Cloudinary streaming */
const storage = multer.memoryStorage();

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback): void => {
    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new AppError('Only JPEG, PNG, and WebP images are allowed.', 400));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
    },
});

export default upload;

```

// server/src/middleware/protect.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import UserModel from '../models/User';
import AppError from '../utils/AppError';
import { verifyToken } from '../utils/generateToken';

/**
 * protect – JWT authentication middleware.
 * Reads token from cookie or Authorization header.
 * Attaches `req.user` for downstream controllers.
 */
const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // 1. Get token
        let token: string | undefined;

        if (req.cookies?.accessToken) {
            token = req.cookies.accessToken;
        } else if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer ')
        ) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return next(new AppError('You are not logged in. Please log in to get access.', 401));
        }

        // 2. Verify token
        const decoded = verifyToken(token);

        // 3. Check if user still exists
        const currentUser = await UserModel.findById(decoded.id).select('+password');
        if (!currentUser) {
            return next(new AppError('The user belonging to this token no longer exists.', 401));
        }

        // 4. Check if user account is active
        if (currentUser.status !== 'Active') {
            return next(new AppError('Your account has been suspended. Contact support.', 401));
        }

        // 5. Attach user to request
        req.user = currentUser;
        next();
    } catch (error: unknown) {
        const err = error as Error;
        if (err.name === 'JsonWebTokenError') {
            return next(new AppError('Invalid token. Please log in again.', 401));
        }
        if (err.name === 'TokenExpiredError') {
            return next(new AppError('Your token has expired. Please log in again.', 401));
        }
        next(error);
    }
};

export default protect;

```

// server/src/middleware/rateLimiter.ts

```typescript
import rateLimit from 'express-rate-limit';

/** Applied only to auth routes – prevents brute-force attacks */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: 'fail',
        statusCode: 429,
        message: 'Too many requests from this IP address. Please try again in 15 minutes.',
    },
});

/** Global API limiter */
export const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: 'fail',
        statusCode: 429,
        message: 'Too many requests. Please slow down.',
    },
});

```

// server/src/middleware/restrictTo.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';

/**
 * restrictTo – Role-based authorization middleware.
 * Must always be called AFTER protect.
 *
 * Usage: router.patch('/admin-only', protect, restrictTo('admin'), handler)
 */
const restrictTo = (...roles: string[]) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new AppError('You do not have permission to perform this action.', 403));
        }
        next();
    };
};

export default restrictTo;

```

// server/src/middleware/validate.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import AppError from '../utils/AppError';

/**
 * Validation source enum
 * Determines which part of the request to validate
 */
export enum ValidationSource {
    BODY = 'body',
    QUERY = 'query',
    PARAMS = 'params',
}

/**
 * Generic validation middleware factory
 * Creates a middleware function that validates request data against a Zod schema
 *
 * @param schema - Zod schema to validate against
 * @param source - Which part of request to validate (body, query, or params)
 * @returns Express middleware function
 *
 * @example
 * // Validate request body
 * router.post('/register', validate(registerSchema, ValidationSource.BODY), registerController);
 *
 * // Validate query parameters
 * router.get('/users', validate(querySchema, ValidationSource.QUERY), getUsers);
 *
 * // Validate URL parameters
 * router.get('/users/:id', validate(idSchema, ValidationSource.PARAMS), getUser);
 */
export const validate =
    (schema: ZodSchema, source: ValidationSource = ValidationSource.BODY) =>
    (req: Request, _res: Response, next: NextFunction) => {
        try {
            // Get the data to validate based on source
            const dataToValidate = req[source];

            // Validate the data against the schema
            const validatedData = schema.parse(dataToValidate);

            // Replace the original data with validated (and possibly transformed) data
            // Only assign for body, query, and params (the mutable parts)
            if (source === ValidationSource.BODY) {
                (req as any).body = validatedData;
            } else if (source === ValidationSource.QUERY) {
                // Mutate req.query as it's often a getter and read-only
                Object.keys(req.query).forEach(key => delete (req.query as any)[key]);
                Object.assign(req.query, validatedData);
            } else if (source === ValidationSource.PARAMS) {
                // Mutate req.params for consistency
                Object.keys(req.params).forEach(key => delete (req.params as any)[key]);
                Object.assign(req.params, validatedData);
            }

            next();
        } catch (err) {
            if (err instanceof ZodError) {
                // Format Zod errors into a user-friendly message
                const formattedErrors = err.issues.map((error: any) => ({
                    field: error.path.join('.'),
                    message: error.message,
                    code: error.code,
                }));

                return next(
                    new AppError(
                        `Validation Error: ${formattedErrors.map((e: any) => `${e.field}: ${e.message}`).join('; ')}`,
                        400,
                    ),
                );
            }

            // Handle unexpected errors
            // Handle unexpected errors (e.g. within preprocessors)
            next(new AppError(`Validation failed: ${err instanceof Error ? err.message : 'Unknown error'}`, 400));
        }
    };

export default validate;
```

// admin/src/hooks/booking/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingService } from '../../services/bookingService';
import { ITableBooking, BookingStatus, ApiResponse } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const BOOKING_QUERY_KEY = ['bookings'];

export const useBookingsQuery = (params?: Record<string, string | number>) => {
  return useQuery<ApiResponse<{ bookings: ITableBooking[]; total: number }>>({
    queryKey: [...BOOKING_QUERY_KEY, params],
    queryFn: () => bookingService.getAllBookings(params),
  });
};

export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BookingStatus }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await bookingService.updateBookingStatus({ id, status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY });
      toast.success('Booking status updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update booking status';
      toast.error(message);
    },
  });
};

export const useDeleteBooking = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return bookingService.deleteBooking(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY });
      toast.success('Booking deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete booking';
      toast.error(message);
    },
  });
};

```

// admin/src/hooks/category/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '../../services/categoryService';
import { ICategory } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const CATEGORY_QUERY_KEY = ['categories'];

export const useCategories = () => {
  return useQuery<ICategory[]>({
    queryKey: CATEGORY_QUERY_KEY,
    queryFn: () => categoryService.getAllCategories(),
    staleTime: 10 * 60 * 1000,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await categoryService.createCategory(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create category';
      toast.error(message);
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await categoryService.updateCategory(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update category';
      toast.error(message);
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return categoryService.deleteCategory(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete category';
      toast.error(message);
    },
  });
};

```

// admin/src/hooks/chef/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chefService } from '../../services/chefService';
import { IChef } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const CHEF_QUERY_KEY = ['chefs'];

export const useChefsQuery = () => {
  return useQuery<IChef[]>({
    queryKey: CHEF_QUERY_KEY,
    queryFn: () => chefService.getAllChefs(),
  });
};

export const useCreateChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await chefService.createChef(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create chef';
      toast.error(message);
    },
  });
};

export const useUpdateChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await chefService.updateChef(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update chef';
      toast.error(message);
    },
  });
};

export const useDeleteChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return chefService.deleteChef(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete chef';
      toast.error(message);
    },
  });
};

```

// admin/src/hooks/dashboard/index.ts

```typescript
import { useQuery } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import { customerService } from '../../services/customerService';
import { menuService } from '../../services/menuService';
import { DashboardStats } from '../../types';

export const DASHBOARD_QUERY_KEY = ['dashboard'];

export const useDashboardStats = () => {
  return useQuery<DashboardStats>({
    queryKey: [...DASHBOARD_QUERY_KEY, 'summary'],
    queryFn: async () => {
      const [orderStats, usersResponse, menuItems] = await Promise.all([
        orderService.fetchOrderStats(),
        customerService.getAllCustomers({ limit: 1 }),
        menuService.getAllMenuItems(),
      ]);

      return {
        orderStats,
        userCount: usersResponse.data.total,
        menuCount: menuItems.length,
      };
    },
    staleTime: 5 * 60 * 1000,
  });
};

```

// admin/src/hooks/menu/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { menuService } from '../../services/menuService';
import { IMenuItem } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const MENU_QUERY_KEY = ['menu'];

export const useMenuQuery = (params?: Record<string, string>) => {
  return useQuery<IMenuItem[]>({
    queryKey: [...MENU_QUERY_KEY, params],
    queryFn: () => menuService.getAllMenuItems(params),
  });
};

export const useCreateMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await menuService.createMenuItem(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create menu item';
      toast.error(message);
    },
  });
};

export const useUpdateMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData | Partial<IMenuItem> }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await menuService.updateMenuItem({ id, data });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update menu item';
      toast.error(message);
    },
  });
};

export const useDeleteMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return menuService.deleteMenuItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete menu item';
      toast.error(message);
    },
  });
};

```

// admin/src/hooks/order/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import { Order } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const ORDER_QUERY_KEY = ['orders'];

export const useOrdersQuery = (params?: Record<string, string | number>) => {
  return useQuery<Order[]>({
    queryKey: [...ORDER_QUERY_KEY, params],
    queryFn: () => orderService.fetchAllOrders(params),
  });
};

export const useOrderStats = () => {
  return useQuery<any>({
    queryKey: [...ORDER_QUERY_KEY, 'stats'],
    queryFn: () => orderService.fetchOrderStats(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await orderService.updateOrderStatus(id, status);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast.success(`Order #${data.orderCode} status updated`);
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update order status';
      toast.error(message);
    },
  });
};

```

// admin/src/hooks/review/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewService } from '../../services/reviewService';
import { IReview } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const REVIEW_QUERY_KEY = ['reviews'];

export const useReviewsQuery = () => {
  return useQuery<IReview[]>({
    queryKey: REVIEW_QUERY_KEY,
    queryFn: () => reviewService.getAllReviews(),
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return reviewService.deleteReview(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEY });
      toast.success('Review deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete review';
      toast.error(message);
    },
  });
};

```

// admin/src/hooks/table/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tableService } from '../../services/tableService';
import { ITable } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const TABLE_QUERY_KEY = ['tables'];

export const useTablesWithStatus = (date: string) => {
  return useQuery<ITable[]>({
    queryKey: [...TABLE_QUERY_KEY, 'status', date],
    queryFn: () => tableService.getTablesWithStatus(date),
    refetchInterval: 3 * 60 * 1000,
  });
};

export const useCreateTable = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await tableService.createTable(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
      toast.success('Table created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create table';
      toast.error(message);
    },
  });
};

export const useSeedTables = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async () => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return tableService.seedTables();
    },
    onSuccess: (message) => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
      toast.success(message || 'Tables seeded successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Seeding failed';
      toast.error(message);
    },
  });
};

```

// admin/src/hooks/useAuth.ts

```typescript
import { useContext } from 'react';
import { AuthContext, AuthContextType } from '../context/AuthContext';

/**
 * Custom hook to access authentication context
 * Usage: const { user, login, logout, isAuthenticated } = useAuth();
 */
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default useAuth;

```

// admin/src/hooks/user/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../../services/customerService';
import { UserData as ICustomer, ApiResponse } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const USER_QUERY_KEY = ['users'];

export const useUsersQuery = (params?: Record<string, string | number>) => {
  return useQuery<ApiResponse<{ users: ICustomer[]; total: number }>>({
    queryKey: [...USER_QUERY_KEY, params],
    queryFn: () => customerService.getAllCustomers(params),
  });
};

export const useUpdateUserStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'Active' | 'Inactive' | 'Suspended' }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await customerService.updateCustomerStatus(id, status);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User status updated');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update status';
      toast.error(message);
    },
  });
};

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: 'user' | 'admin' }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await customerService.updateUserRole(id, role);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User role updated');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update role';
      toast.error(message);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return customerService.deleteUser(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete user';
      toast.error(message);
    },
  });
};

```

