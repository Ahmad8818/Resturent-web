import type { CartItem } from '@/types/order';

export const toCartAvailabilityItem = (item: CartItem, quantity = item.quantity) => ({
  menuItemId: String(item.dealId || item.productId || item.id),
  quantity,
  ...(item.dealId ? { isDeal: true, dealId: item.dealId } : {}),
});

export const toCartAvailabilityItems = (items: CartItem[]) => items.map((item) => toCartAvailabilityItem(item));
