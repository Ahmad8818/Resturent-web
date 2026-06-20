import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStockBatch {
    _id: Types.ObjectId;
    quantity: number;
    remainingQty: number;
    costPrice: number;
    supplier?: string;
    invoiceId?: string;
    expiryDate?: Date;
    status: 'ACTIVE' | 'DEPLETED' | 'EXPIRED';
    isDeleted?: boolean;
    createdAt: Date;
}

export interface IInventoryItem extends Document {
    name: string;
    sku: string;
    unit: 'g' | 'ml' | 'piece';
    quantity: number;
    reservedQuantity: number;
    availableQuantity: number;
    minThreshold: number;
    costPerUnit: number;
    restaurantId: Types.ObjectId;
    branchId: Types.ObjectId;
    isActive: boolean;
    lastRestockedAt: Date;
    stockBatches: IStockBatch[];
    createdAt: Date;
    updatedAt: Date;
}

const stockBatchSchema = new Schema<IStockBatch>(
    {
        quantity: { type: Number, required: true },
        remainingQty: { type: Number, required: true, min: [0, 'Remaining quantity cannot be negative'] },
        costPrice: { type: Number, required: true, min: [0, 'Cost price cannot be negative'] },
        supplier: { type: String },
        invoiceId: { type: String },
        expiryDate: { type: Date },
        status: { type: String, enum: ['ACTIVE', 'DEPLETED', 'EXPIRED'], default: 'ACTIVE' },
        isDeleted: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now }
    }
);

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
        isActive: {
            type: Boolean,
            default: true,
        },
        lastRestockedAt: {
            type: Date,
            default: Date.now,
        },
        stockBatches: {
            type: [stockBatchSchema],
            default: []
        }
    },
    { 
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Indexes
inventoryItemSchema.index({ restaurantId: 1, branchId: 1, name: 1 });
inventoryItemSchema.index({ restaurantId: 1, branchId: 1 });
inventoryItemSchema.index({ sku: 1 }, { unique: true });
inventoryItemSchema.index({ 'stockBatches.createdAt': 1 });
inventoryItemSchema.index({ 'stockBatches.remainingQty': 1 });
inventoryItemSchema.index({ 'stockBatches.status': 1 });
inventoryItemSchema.index({ 'stockBatches.expiryDate': 1 });

// Virtual for totalStock
inventoryItemSchema.virtual('totalStock').get(function() {
    if (!this.stockBatches) return 0;
    return this.stockBatches.reduce((sum, batch) => sum + (batch.isDeleted || batch.status === 'EXPIRED' ? 0 : batch.remainingQty), 0);
});

// Pre-save hook to ensure availableQuantity and stockBatches match
inventoryItemSchema.pre('save', function (next) {
    // Fallback batch for backward compatibility & direct quantity inputs
    if (!this.stockBatches || this.stockBatches.length === 0) {
        this.stockBatches.push({
            _id: new mongoose.Types.ObjectId(),
            quantity: this.quantity,
            remainingQty: this.quantity,
            costPrice: this.costPerUnit || 0,
            status: this.quantity > 0 ? 'ACTIVE' : 'DEPLETED',
            isDeleted: false,
            createdAt: this.createdAt || new Date()
        });
    }

    // Always recalculate/sync quantity based on active batches to maintain source of truth
    const sum = this.stockBatches.reduce((acc, batch) => acc + (batch.isDeleted || batch.status === 'EXPIRED' ? 0 : batch.remainingQty), 0);
    this.quantity = sum;

    if (this.isModified('quantity') || this.isModified('reservedQuantity') || this.isNew) {
        this.availableQuantity = this.quantity - this.reservedQuantity;
    }
    next();
});

const InventoryItemModel = mongoose.model<IInventoryItem>('InventoryItem', inventoryItemSchema);
export default InventoryItemModel;
