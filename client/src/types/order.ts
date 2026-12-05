export type OrderType = 'dine-in' | 'delivery';

export type PaymentMethod = 'cod' | 'stripe' | 'bank_transfer';

export type OrderStatus = 'CREATED' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED';

export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface CartItem {
    id: string;
    productId?: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    maxAvailable?: number;
    isDeal?: boolean;
    dealId?: string;
    dealType?: string;
    dealName?: string;
    originalPrice?: number;
    discountedPrice?: number;
    appliedDiscount?: number;
    savings?: number;
    metadata?: Record<string, unknown>;
}

export interface OrderItemPayload {
    menuItemId: string;
    quantity: number;
}

export interface CreateOrderPayload {
    orderCode: string;
    items: OrderItemPayload[];
    deliveryAddress: string;
    paymentMethod: string;
    specialInstructions?: string;
    restaurantId?: string;
}

export interface DineInDetails {
    tableNumber: string;
    numberOfGuests: number;
    couponCode?: string;
}

export interface DeliveryDetails {
    receiverName: string;
    phoneNumber: string;
    fullAddress: string;
    city: string;
    postalCode: string;
    instructions?: string;
    coordinates?: {
        lat: number;
        lng: number;
    };
}

export interface OrderPayload {
    orderId: string;
    userId?: string;
    type: OrderType;
    items: CartItem[];
    pricing: {
        subtotal: number;
        tax: number;
        deliveryFee: number;
        discount: number;
        total: number;
    };
    details: DineInDetails | DeliveryDetails;
    payment: {
        method: PaymentMethod;
        status: PaymentStatus;
        transactionId?: string;
    };
    status: OrderStatus;
    timestamp: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: {
        url: string;
        public_id: string;
    };
}

export interface PricingBreakdown {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
}


export interface CustomerReceipt {
    currency?: string;
    _id: string;
    orderCode: string;
    branchId: string;
    orderStatus: OrderStatus;
    orderType: 'dinein' | 'online' | 'takeaway';
    isPaid: boolean;
    paymentStatus: string;
    createdAt: string;
    updatedAt: string;
    subTotal: number;
    tax: number;
    deliveryFee: number;
    totalAmount: number;
    tableNumber?: string;
    items: Array<{ menuItem?: string; dealId?: string; name: string; price: number; quantity: number }>;
}

export interface OrderStatusResponse {
    success: boolean;
    data: { orderId: string; orderStatus: OrderStatus; isPaid: boolean; paymentStatus: string; updatedAt: string };
}
