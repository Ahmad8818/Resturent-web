import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInventoryItem extends Document {
    name: string;
    sku: string;
    unit: 'g' | 'ml' | 'piece';
    quantity: number;
    reservedQuantity: number;
    availableQuantity: number;
    minThreshold: number;
    costPerUnit: number;
    branchId: Types.ObjectId;
    isActive: boolean;
    lastRestockedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const inventoryItemSchema = new Schema<IInventoryItem>(
    {
        name: {
            type: String,
            required: [true, 'Ingredient name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        sku: {
            type: String,
            required: [true, 'SKU is required'],
            unique: true,
            trim: true,
        },
        unit: {
            type: String,
            enum: ['g', 'ml', 'piece'],
            required: [true, 'Base unit is required'],
        },
        quantity: {
            type: Number,
            required: true,
            default: 0,
            min: [0, 'Quantity cannot be negative'],
        },
        reservedQuantity: {
            type: Number,
            required: true,
            default: 0,
            min: [0, 'Reserved quantity cannot be negative'],
        },
        availableQuantity: {
            type: Number,
            required: true,
            default: 0,
        },
        minThreshold: {
            type: Number,
            required: true,
            default: 10,
        },
        costPerUnit: {
            type: Number,
            required: true,
            default: 0,
            min: [0, 'Cost cannot be negative'],
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: [true, 'Branch reference is required'],
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        lastRestockedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

// Indexes
inventoryItemSchema.index({ branchId: 1, name: 1 });
inventoryItemSchema.index({ sku: 1 }, { unique: true });

// Pre-save hook to ensure availableQuantity matches
inventoryItemSchema.pre('save', function (next) {
    if (this.isModified('quantity') || this.isModified('reservedQuantity')) {
        this.availableQuantity = this.quantity - this.reservedQuantity;
    }
    next();
});

const InventoryItemModel = mongoose.model<IInventoryItem>('InventoryItem', inventoryItemSchema);
export default InventoryItemModel;
