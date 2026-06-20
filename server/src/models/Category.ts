import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICategory extends Document {
    _id: Types.ObjectId;
    restaurantId: Types.ObjectId;
    branchId: Types.ObjectId;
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
        name: {
            type: String,
            required: [true, 'Category name is required'],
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

// Indexes for efficient querying
categorySchema.index({ restaurantId: 1 });
categorySchema.index({ restaurantId: 1, branchId: 1 });
categorySchema.index({ restaurantId: 1, branchId: 1, name: 1 });
categorySchema.index({ restaurantId: 1, branchId: 1, isActive: 1 });

const CategoryModel = mongoose.model<ICategory>('Category', categorySchema, 'resturentcats');
export default CategoryModel;
