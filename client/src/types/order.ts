export type OrderType = 'dine-in' | 'delivery';

export type PaymentMethod = 'cod' | 'stripe' | 'bank_transfer';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out-for-delivery' | 'delivered' | 'cancelled';

export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface CartItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image?: string;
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
    avatar?: string;
}

export interface PricingBreakdown {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
}
