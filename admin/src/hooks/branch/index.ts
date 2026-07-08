import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { branchService } from '../../services/branchService';
import { IBranch, CreateBranchInput, UpdateBranchInput } from '../../types/branch';
import toast from 'react-hot-toast';

const BRANCH_QUERY_KEY = 'branches';

export const useBranchesQuery = () => {
  return useQuery({
    queryKey: [BRANCH_QUERY_KEY],
    queryFn: () => branchService.getAllBranches(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useBranchByIdQuery = (id: string | null) => {
  return useQuery({
    queryKey: [BRANCH_QUERY_KEY, id],
    queryFn: () => branchService.getBranchById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useCreateBranch = () => {
  const queryClient = useQueryClient();

  return useMutation<IBranch, Error, CreateBranchInput | FormData>({
    mutationFn: (input: CreateBranchInput | FormData) => branchService.createBranch(input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [BRANCH_QUERY_KEY] });
      toast.success('Branch created successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create branch';
      toast.error(message);
    },
  });
};

export const useUpdateBranch = () => {
  const queryClient = useQueryClient();

  return useMutation<IBranch, Error, { id: string; input: UpdateBranchInput | FormData }>({
    mutationFn: ({ id, input }: { id: string; input: UpdateBranchInput | FormData }) =>
      branchService.updateBranch(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [BRANCH_QUERY_KEY] });
      toast.success('Branch updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update branch';
      toast.error(message);
    },
  });
};

export const useDeleteBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => branchService.deleteBranch(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [BRANCH_QUERY_KEY] });
      toast.success('Branch deleted successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to delete branch';
      toast.error(message);
    },
  });
};


