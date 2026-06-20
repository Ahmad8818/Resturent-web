import { useQuery } from '@tanstack/react-query';
import { useBranch } from '../../context/BranchContext';
import inventoryService from '../../services/inventoryService';
import { IInventoryItem } from '../../types';

const INVENTORY_QUERY_KEY = ['inventory'];

export const useInventory = () => {
  const { selectedBranchId } = useBranch();
  
  return useQuery<IInventoryItem[]>({
    queryKey: [...INVENTORY_QUERY_KEY, selectedBranchId],
    queryFn: async () => {
      const params: Record<string, string | number | undefined> = {};
      if (selectedBranchId && selectedBranchId !== 'all') {
        params.branchId = selectedBranchId;
      }
      return inventoryService.getInventoryItems(params);
    },
    staleTime: 10 * 60 * 1000,
  });
};
