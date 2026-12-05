import type { CustomerReceipt, OrderStatusResponse } from '@/types/order';
import api from '@/config/api';

export interface OrderPayload {
  items: Array<{
    menuItemId: string;
    quantity: number;
    isDeal?: boolean;
    dealId?: string;
  }>;
  deliveryAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  paymentMethod: 'STRIPE' | 'COD' | 'BANK';
  orderType: 'online' | 'dinein' | 'takeaway';
  expectedTotal: number;
  expectedCurrency: string;
  branchId: string;
  tableNumber?: string;
  specialInstructions?: string;
  customerName?: string;
  email?: string;
  phone?: string;
}

export interface OrderResponse {
  success: boolean;
  message: string;
  data: {
    checkoutUrl?: string; // Present for Stripe
    orderCode: string;
    order: { orderCode: string; currency?: string; subTotal: number; tax: number; deliveryFee: number; totalAmount: number;
      items: { name: string; price: number; quantity: number }[] };
  };
}

function guestCredential(attempt: string) {
  const key = 'checkout-guest:' + attempt;
  const token = sessionStorage.getItem(key) ?? Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
  sessionStorage.setItem(key, token);
  return token;
}

export interface CheckoutQuote {
  unitPrices: Record<string, number>;
  currency: string;
  subTotal: number;
  tax: number;
  taxRate: number;
  deliveryFee: number;
  totalAmount: number;
}
class OrderService {
  async quote(payload: Pick<OrderPayload, 'branchId' | 'items' | 'orderType'>) {
    const response = await api.post<{ data: CheckoutQuote }>('/public/orders/quote', payload);
    return response.data.data;
  }

  /**
   * Place a new order via the PUBLIC customer endpoint.
   * Supports guest checkout — no authentication required.
   * If paymentMethod is STRIPE, backend returns { checkoutUrl }.
   */
  async placeOrder(payload: OrderPayload, principal: string): Promise<OrderResponse> {
    // Preserve pending attempt keys issued before the PKR checkout carried an explicit currency.
    const { expectedCurrency, ...details } = payload;
    const identity = expectedCurrency === 'PKR' ? [principal, details] : [principal, details, expectedCurrency];
    const fingerprint = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(identity)));
    const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    const slot = 'checkout-attempt:' + hex(new Uint8Array(fingerprint));
    const attempt = sessionStorage.getItem(slot) ?? hex(crypto.getRandomValues(new Uint8Array(32)));
    sessionStorage.setItem(slot, attempt);
    const headers = { 'idempotency-key': attempt, ...(principal === 'guest' && { 'x-guest-token': guestCredential(attempt) }) };
    const response = await api.post<OrderResponse>('/public/orders', payload, { headers });
    if (principal === 'guest') sessionStorage.setItem('guest-receipt:' + response.data.data.orderCode, guestCredential(attempt));
    sessionStorage.removeItem(slot);
    sessionStorage.removeItem('checkout-guest:' + attempt);
    return response.data;
  }

  /**
   * Get authenticated user's order history.
   * Requires auth token — returns empty if not logged in.
   */
  async getMyOrders(params?: {limit?: number; branchId?: string}) {
    const response = await api.get<{ success: boolean; data: CustomerReceipt[] | {
      orders: CustomerReceipt[]; total: number; totalPages: number; currentPage: number
    } }>('/orders/my-orders', {params});
    return response.data;
  }

  async getOrderByCode(orderCode: string) {
    const response = await api.get<{success: boolean; data: CustomerReceipt}>(`/api/orders/${orderCode}`);
    return response.data;
  }

  /**
   * Poll the live status of any order by its code/ID.
   * PUBLIC — guests can track their orders without logging in.
   */
  async getOrderStatus(orderCode: string, signal?: AbortSignal) {
    const response = await api.get<OrderStatusResponse>(`/orders/${orderCode}/status`, {signal});
    return response.data;
  }
}

export const orderService = new OrderService();
