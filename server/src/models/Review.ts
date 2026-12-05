import mongoose, { Schema, Document, Types } from 'mongoose';
import MenuItemModel from '../modules/product/product.model';
import { DealRepository } from '../modules/deal/deal.repository';


export const reviewTypeEnum = ['MENU_ITEM', 'DEAL', 'ORDER', 'RESTAURANT', 'BRANCH'] as const;
export type ReviewType = typeof reviewTypeEnum[number];

export interface IReview extends Document {
    _id: Types.ObjectId;
    review: string;
    overallRating: number;
    user: Types.ObjectId;
    menuItem?: Types.ObjectId;
    dealId?: Types.ObjectId;
    orderId?: Types.ObjectId;
    branchId?: Types.ObjectId;
    restaurantId?: Types.ObjectId;
    reviewType?: ReviewType;
    status: 'pending' | 'reviewed' | 'dismissed';
    images?: Array<{ url: string; publicId: string }>;
    menuItems?: Array<{ menuItem: Types.ObjectId; rating: number; comment?: string }>;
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
        overallRating: {
            type: Number,
            required: [true, 'Rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: [true, 'Review must belong to a user'],
        },
        menuItem: {
            type: Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: false,
        },
        dealId: {
            type: Schema.Types.ObjectId,
            ref: 'Deal',
            required: false,
            index: true,
        },
        orderId: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentOrder',
            required: false,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: false,
        },
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: false,
        },
        reviewType: {
            type: String,
            enum: reviewTypeEnum,
            required: false,
            index: true,
        },
        status: {
            type: String,
            enum: ['pending', 'reviewed', 'dismissed'],
            default: 'pending',
        },
        images: [
            {
                url: String,
                publicId: String,
            },
        ],
        menuItems: [
            {
                menuItem: {
                    type: Schema.Types.ObjectId,
                    ref: 'MenuItem',
                    required: true,
                },
                rating: {
                    type: Number,
                    required: [true, 'Item rating is required'],
                    min: [1, 'Rating must be at least 1'],
                    max: [5, 'Rating cannot exceed 5'],
                },
                comment: {
                    type: String,
                    trim: true,
                },
            },
        ],
    },
    { timestamps: true },
);

// ─── Compound unique index: one review per user per menu item ─────────────────
reviewSchema.index(
    { user: 1, menuItem: 1 },
    { unique: true, partialFilterExpression: { menuItem: { $exists: true } } },
);

// ─── Unique review per completed order ───────────────────────────────────────
reviewSchema.index({ orderId: 1 }, { unique: true, partialFilterExpression: { orderId: { $exists: true } } });

// ─── Populate user on query ───────────────────────────────────────────────────
// Note: Populate is handled in controllers to avoid circular dependency issues
// reviewSchema.pre(/^find/, function (next) {
//     (this as mongoose.Query<IReview[], IReview>).populate({
//         path: 'user',
//         select: 'name avatar email',
//     });
//     next();
// });

const getUniqueIds = (ids: Types.ObjectId[] = []) =>
    Array.from(new Set(ids.map((id) => id.toString()))).map((id) => new Types.ObjectId(id));

const recalcCachesForReview = async (review: IReview | null) => {
    if (!review) return;

    const menuItemIds: Types.ObjectId[] = [];
    const dealIds: Types.ObjectId[] = [];

    const reviewType = review.reviewType as ReviewType | undefined;

    if (reviewType === 'MENU_ITEM' || reviewType === 'ORDER' || !reviewType) {
        if (review.menuItem) {
            menuItemIds.push(review.menuItem);
        }

        if (Array.isArray(review.menuItems)) {
            review.menuItems.forEach((item) => {
                if (item?.menuItem) {
                    menuItemIds.push(item.menuItem);
                }
            });
        }
    }

    // Check for dealId regardless of reviewType - ORDER reviews can reference deals
    if (review.dealId) {
        dealIds.push(review.dealId);
    }

    const tasks: Promise<unknown>[] = [];
    const uniqueMenuItemIds = getUniqueIds(menuItemIds);
    const uniqueDealIds = getUniqueIds(dealIds);

    if (uniqueMenuItemIds.length > 0) {
        tasks.push(
            Promise.all(uniqueMenuItemIds.map((menuItemId) => MenuItemModel.calcAverageRatings(menuItemId)))
        );
    }

    if (uniqueDealIds.length > 0) {
        tasks.push(
            Promise.all(uniqueDealIds.map((dealId) => DealRepository.recalculateRatingCache(dealId.toString())))
        );
    }

    await Promise.all(tasks);
};

// ─── Post-save: recalculate ratings on affected entities ─────────────────────
reviewSchema.post<IReview>('save', async function () {
    await recalcCachesForReview(this);
});

// ─── Post-delete: recalculate ratings on affected entities ────────────────────
reviewSchema.post(
    /^findOneAnd/,
    async (doc: IReview | null) => {
        await recalcCachesForReview(doc);
    },
);

const ReviewModel = mongoose.model<IReview>('Review', reviewSchema);
export default ReviewModel;
