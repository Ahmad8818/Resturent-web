import mongoose, { Schema, Document, Types, Model } from 'mongoose';

export interface IMenuItem extends Document {
    _id: Types.ObjectId;
    name: string;
    description: string;
    price: number;
    category: Types.ObjectId;
    restaurantId: Types.ObjectId; // Reference to Restaurant
    branchId: Types.ObjectId; // Reference to Branch
    image: {
        url: string;
        public_id: string;
    };
    ingredients: string[];
    isVegetarian: boolean;
    averageRating: number;
    ratingsQuantity: number;
    isAvailable: boolean;
    /**
     * Max quantity that can be fulfilled based on current ingredient inventory.
     * This is an asynchronously computed cache to avoid DB joins on every menu read.
     */
    maxAvailable: number;
    costPrice: number;
    featured: boolean;
    isDeal: boolean;
    dealPrice?: number;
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
        maxAvailable: {
            type: Number,
            default: 9999, // Treat as uncapped until recipes are attached
            min: [0, 'maxAvailable cannot be negative'],
        },
        costPrice: {
            type: Number,
            required: true,
            default: 0,
            min: [0, 'Cost price cannot be negative'],
        },
        featured: {
            type: Boolean,
            default: false,
        },
        isDeal: {
            type: Boolean,
            default: false,
        },
        dealPrice: {
            type: Number,
            min: [0, 'Deal price cannot be negative'],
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
menuItemSchema.index({ restaurantId: 1, branchId: 1 });
menuItemSchema.index({ restaurantId: 1 });
menuItemSchema.index({ branchId: 1 });
menuItemSchema.index({ averageRating: -1 });
menuItemSchema.index({ price: 1 });
// Compound index for finding active and available products
menuItemSchema.index({ restaurantId: 1, branchId: 1, isAvailable: 1, maxAvailable: 1 });

// Note: `isAvailable` and `maxAvailable` are now managed asynchronously 
// when Inventory or Recipes change, rather than via a pre-save hook on the product.

// ─── Static: recalculate average rating ──────────────────────────────────────
menuItemSchema.statics.calcAverageRatings = async function (
    menuItemId: Types.ObjectId,
): Promise<void> {
    // Use lazy import to avoid circular dependency
    const ReviewModel = (await import('../../models/Review')).default;

    const stats = await ReviewModel.aggregate([
        {
            $match: {
                $or: [
                    { menuItem: menuItemId },
                    { 'menuItems.menuItem': menuItemId },
                ],
            },
        },
        {
            $project: {
                ratings: {
                    $concatArrays: [
                        {
                            $cond: [
                                { $eq: ['$menuItem', menuItemId] },
                                ['$rating'],
                                [],
                            ],
                        },
                        {
                            $map: {
                                input: {
                                    $filter: {
                                        input: '$menuItems',
                                        as: 'item',
                                        cond: { $eq: ['$$item.menuItem', menuItemId] },
                                    },
                                },
                                as: 'item',
                                in: '$$item.rating',
                            },
                        },
                    ],
                },
            },
        },
        { $unwind: '$ratings' },
        {
            $group: {
                _id: null,
                nRating: { $sum: 1 },
                avgRating: { $avg: '$ratings' },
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