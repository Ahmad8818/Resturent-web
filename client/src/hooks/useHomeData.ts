import { useQuery } from '@tanstack/react-query';
import { branchService } from '@/services/booking.service';
import { useFeaturedMenu, useCategories } from './useMenu';

export const useHomeData = () => {
  const categories = useCategories();
  const featured = useFeaturedMenu();

  const branches = useQuery({
    queryKey: ['home', 'branches'],
    queryFn: () => branchService.getAllBranches(),
    staleTime: 10 * 60 * 1000,
  });

  return { categories, featured, branches };
};

export default useHomeData;
