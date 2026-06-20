import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '../../services/categoryService';
import { ICategory } from '../../types';
import { useAuth } from '../useAuth';
import { useBranch } from '../../context/BranchContext';
import toast from 'react-hot-toast';

export const CATEGORY_QUERY_KEY = ['categories'];

export const useCategories = () => {
  const { selectedBranchId } = useBranch();
  
  return useQuery<ICategory[]>({
    queryKey: [...CATEGORY_QUERY_KEY, selectedBranchId],
    queryFn: () => {
      const params: Record<string, string | number | undefined> = {};
      if (selectedBranchId && selectedBranchId !== 'all') {
        params.branchId = selectedBranchId;
      }
      return categoryService.getAllCategories(params);
    },
    staleTime: 10 * 60 * 1000,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await categoryService.createCategory(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create category';
      toast.error(message);
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await categoryService.updateCategory(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update category';
      toast.error(message);
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return categoryService.deleteCategory(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete category';
      toast.error(message);
    },
  });
};
