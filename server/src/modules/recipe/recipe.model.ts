import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IRecipeIngredient {
    inventoryItemId: Types.ObjectId;
    quantityRequired: number; // In base units
    isOptional: boolean;
}

export interface IRecipe extends Document {
    productId: Types.ObjectId;
    restaurantId: Types.ObjectId;
    branchId: Types.ObjectId;
    ingredients: IRecipeIngredient[];
    createdAt: Date;
    updatedAt: Date;
}

const recipeIngredientSchema = new Schema<IRecipeIngredient>(
    {
        inventoryItemId: {
            type: Schema.Types.ObjectId,
            ref: 'InventoryItem',
            required: true,
        },
        quantityRequired: {
            type: Number,
            required: true,
            min: [0.01, 'Quantity must be greater than 0'],
        },
        isOptional: {
            type: Boolean,
            default: false,
        },
    },
    { _id: false }
);

const recipeSchema = new Schema<IRecipe>(
    {
        productId: {
            type: Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: [true, 'Product reference is required'],
        },
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: [true, 'Restaurant reference is required'],
            index: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: [true, 'Branch reference is required'],
        },
        ingredients: {
            type: [recipeIngredientSchema],
            required: true,
            validate: {
                validator: (ingredients: IRecipeIngredient[]) => ingredients.length > 0,
                message: 'Recipe must contain at least one ingredient',
            },
        },
    },
    { timestamps: true }
);

// Indexes
recipeSchema.index({ productId: 1, restaurantId: 1, branchId: 1 }, { unique: true });
recipeSchema.index({ restaurantId: 1, branchId: 1 });

const RecipeModel = mongoose.model<IRecipe>('Recipe', recipeSchema);
export default RecipeModel;
