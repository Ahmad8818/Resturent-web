import type { CartItem } from '@/types/order';

export const toCartAvailabilityItem = (item: CartItem, quantity = item.quantity) => {
  const menuItemId = String(item.dealId || item.productId || item.id);
  return { menuItemId, quantity, ...(item.isDeal || item.dealId ? { isDeal: true, dealId: menuItemId } : {}) };
};

export const toCartAvailabilityItems = (items: CartItem[]) => items.map((item) => toCartAvailabilityItem(item));

export function quotedUnitPrice(item: CartItem, prices?: Record<string, number>) {
  const line = toCartAvailabilityItem(item);
  return prices?.[(line.isDeal ? 'deal:' : 'product:') + line.menuItemId];
}
