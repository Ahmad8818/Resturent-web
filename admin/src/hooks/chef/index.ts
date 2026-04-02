import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chefService } from '../../services/chefService';
import { IChef } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const CHEF_QUERY_KEY = ['chefs'];

export const useChefsQuery = () => {
  return useQuery<IChef[]>({
    queryKey: CHEF_QUERY_KEY,
    queryFn: () => chefService.getAllChefs(),
  });
};

export const useCreateChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await chefService.createChef(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create chef';
      toast.error(message);
    },
  });
};

export const useUpdateChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await chefService.updateChef(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update chef';
      toast.error(message);
    },
  });
};

export const useDeleteChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return chefService.deleteChef(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete chef';
      toast.error(message);
    },
  });
};
