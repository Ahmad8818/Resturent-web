import { Document, Types } from 'mongoose';

export type DealType = 'COMBO' | 'PERCENTAGE' | 'FIXED' | 'BUY_GET' | 'COUPON';
export type DealStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED';

export interface IDealItem {
    productId: Types.ObjectId;
    quantity: number;
    isFree: boolean;
}

export interface IDeal extends Document {
    _id: Types.ObjectId;
    name: string;
    description: string;
    restaurantId: Types.ObjectId;
    branchIds: Types.ObjectId[];
    type: DealType;
    status: DealStatus;
    items: IDealItem[];
    couponCode?: string;
    discountValue?: number; // percentage or fixed amount
    buyQty?: number;
    getQty?: number;
    sellingPrice: number;
    costPrice: number;
    profitAmount: number;
    profitPercentage: number;
    image?: {
        url: string;
        public_id: string;
    };
    startDate?: Date;
    endDate?: Date;
    startTime?: string; // HH:MM
    endTime?: string; // HH:MM
    daysOfWeek?: number[]; // 0-6 (0 = Sunday)
    isDeleted: boolean;
    totalUsed: number;
    totalOrders: number;
    totalRevenue: number;
    totalCost: number;
    totalProfit: number;
    averageRating: number;
    ratingsQuantity: number;
    createdBy: Types.ObjectId;
    updatedBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateDealInput {
    name: string;
    description: string;
    restaurantId: string;
    branchIds: string[];
    type: DealType;
    status?: DealStatus;
    items?: Array<{
        productId: string;
        quantity: number;
        isFree?: boolean;
    }>;
    couponCode?: string;
    discountValue?: number;
    buyQty?: number;
    getQty?: number;
    sellingPrice: number;
    startDate?: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
    daysOfWeek?: number[];
}

export interface UpdateDealInput extends Partial<CreateDealInput> {}

export interface DealQueryFilters {
    branchId?: string;
    status?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: number;
    limit?: number;
}
