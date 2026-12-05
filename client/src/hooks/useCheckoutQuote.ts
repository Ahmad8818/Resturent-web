import { useQuery } from '@tanstack/react-query';
import { useBranch } from './useBranch';
import { useCart } from './useCart';
import { useOrderTypeStore } from '@/stores/useOrderTypeStore';
import { orderService } from '@/services/order.service';
import { toCartAvailabilityItems } from '@/utils/cartAvailability';

export function useCheckoutQuote(enabled = true) {
  const { selectedBranch } = useBranch();
  const selectedBranchId = selectedBranch?._id;
  const { items } = useCart();
  const { orderType } = useOrderTypeStore();
  const lines = toCartAvailabilityItems(items);
  return useQuery({
    queryKey: ['checkout-quote', selectedBranchId, orderType, lines],
    enabled: Boolean(enabled && selectedBranchId && items.length && orderType && orderType !== 'booking'),
    queryFn: () => orderService.quote({ items: lines, branchId: selectedBranchId!,
      orderType: orderType === 'online' || orderType === 'takeaway' ? orderType : 'dinein' }),
    retry: false,
  });
}
