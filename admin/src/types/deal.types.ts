export type DealType = 'COMBO' | 'PERCENTAGE' | 'FIXED' | 'BUY_GET' | 'COUPON';
export type DealStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED';

export interface IDealItem {
  productId: {
    _id: string;
    name: string;
    price: number;
    costPrice?: number;
    image?: {
      url: string;
      public_id: string;
    };
  } | string;
  quantity: number;
  isFree: boolean;
}

export interface IDeal {
  _id: string;
  name: string;
  description: string;
  restaurantId: string;
  branchIds: string[];
  type: DealType;
  status: DealStatus;
  items: IDealItem[];
  couponCode?: string;
  discountValue?: number;
  buyQty?: number;
  getQty?: number;
  sellingPrice: number;
  costPrice?: number;
  profitAmount?: number;
  profitPercentage?: number;
  image?: {
    url: string;
    public_id: string;
  };
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: number[];
  isDeleted: boolean;
  totalUsed: number;
  totalOrders: number;
  totalRevenue: number;
  totalCost?: number | null;
  totalProfit?: number | null;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDealInput {
  name: string;
  description: string;
  restaurantId?: string;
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
