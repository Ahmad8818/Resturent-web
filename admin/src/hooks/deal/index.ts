import { useQuery , useMutation, useQueryClient} from '@tanstack/react-query';
import { dealApiService } from '../../services/deal.api';
import { DealQueryFilters } from '../../types/deal.types';
import toast from 'react-hot-toast';

export const DEALS_QUERY_KEY = 'deals';

export const useDeals = (filters?: DealQueryFilters) => {
  return useQuery({
    queryKey: [DEALS_QUERY_KEY, filters],
    queryFn: () => dealApiService.getDeals(filters),
    staleTime: 2 * 60 * 1000 // 2 minutes
  });
};


// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import { dealApiService } from '../services/deal.api';
// import { DEALS_QUERY_KEY } from './useDeals';
// import toast from 'react-hot-toast';

export const useCreateDeal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => dealApiService.createDeal(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEALS_QUERY_KEY] });
      toast.success('Deal created successfully!');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Failed to create deal';
      toast.error(message);
    }
  });
};



// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import { dealApiService } from '../services/deal.api';
// import { DEALS_QUERY_KEY } from './useDeals';
// import toast from 'react-hot-toast';

export const useUpdateDeal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) => dealApiService.updateDeal({ id, data }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [DEALS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEALS_QUERY_KEY, data._id] });
      toast.success('Deal updated successfully!');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Failed to update deal';
      toast.error(message);
    }
  });
};



// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { dealApiService } from '../services/deal.api';
// import { DEALS_QUERY_KEY } from './useDeals';
// import toast from 'react-hot-toast';

export const useDealAnalytics = (id?: string) => {
  return useQuery({
    queryKey: [DEALS_QUERY_KEY, 'analytics', id],
    queryFn: () => dealApiService.getDealAnalytics(id),
    staleTime: 5 * 60 * 1000 // 5 minutes
  });
};

export const useUpdateDealStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'INACTIVE' }) =>
      dealApiService.updateDealStatus({ id, status }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [DEALS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEALS_QUERY_KEY, data._id] });
      toast.success(`Deal status updated to ${data.status} successfully`);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Failed to update deal status';
      toast.error(message);
    }
  });
};



// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import { dealApiService } from '../services/deal.api';
// import { DEALS_QUERY_KEY } from './useDeals';
// import toast from 'react-hot-toast';

export const useDeleteDeal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => dealApiService.deleteDeal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEALS_QUERY_KEY] });
      toast.success('Deal deleted successfully!');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Failed to delete deal';
      toast.error(message);
    }
  });
};
