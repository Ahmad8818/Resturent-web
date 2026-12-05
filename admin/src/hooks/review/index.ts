import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewService } from '../../services/reviewService';
import { IReview } from '../../types';
import { useAuth } from '../useAuth';
import { useBranch } from '../../context/BranchContext';
import toast from 'react-hot-toast';

export const REVIEW_QUERY_KEY = ['reviews'];

export const useReviewsQuery = () => {
  const { user } = useAuth();
  const { selectedBranchId, selectedRestaurantId, isLoading } = useBranch();
  return useQuery<IReview[]>({
    queryKey: [...REVIEW_QUERY_KEY, user?._id, selectedRestaurantId, selectedBranchId],
    enabled: Boolean(user && selectedRestaurantId && !isLoading),
    queryFn: ({ signal }) => reviewService.getAllReviews(signal, selectedBranchId, selectedRestaurantId),
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return reviewService.deleteReview(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEY });
      toast.success('Review deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete review';
      toast.error(message);
    },
  });
};
