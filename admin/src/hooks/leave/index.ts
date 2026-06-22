// frontend/src/hooks/leave.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useBranch } from '../../context/BranchContext';
import {
  leaveService,
  LeaveFilters,
  LeaveListResponse,
  LeaveRequest,
  CreateLeaveInput,
  ReviewLeaveInput,
} from '../../services/leaveService';

const LEAVE_KEY = 'leaves';

export const useLeaveList = (filters?: LeaveFilters) => {
  const { selectedBranchId } = useBranch();
  const branchReady = !!selectedBranchId && selectedBranchId !== 'all';

  return useQuery<LeaveListResponse>({
    queryKey: [
      LEAVE_KEY,
      selectedBranchId,
      filters?.staffProfileId,
      filters?.status,
      filters?.search,
      filters?.startDate,
      filters?.endDate,
      filters?.page,
      filters?.limit,
      filters?.sortBy,
      filters?.sortOrder,
    ],
    queryFn: () => leaveService.getAll({ ...(filters || {}) }),
    enabled: branchReady,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
};

export const useCreateLeave = () => {
  const queryClient = useQueryClient();

  return useMutation<LeaveRequest, unknown, CreateLeaveInput>({
    mutationFn: (input) => leaveService.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
      toast.success('Leave request submitted');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to submit leave');
    },
  });
};

export const useApproveLeave = () => {
  const queryClient = useQueryClient();

  return useMutation<LeaveRequest, unknown, { id: string; input?: ReviewLeaveInput }>({
    mutationFn: ({ id, input }) => leaveService.approve(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
      toast.success('Leave approved');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to approve leave');
    },
  });
};

export const useRejectLeave = () => {
  const queryClient = useQueryClient();

  return useMutation<LeaveRequest, unknown, { id: string; input: ReviewLeaveInput }>({
    mutationFn: ({ id, input }) => leaveService.reject(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
      toast.success('Leave rejected');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to reject leave');
    },
  });
};

export const useCancelLeave = () => {
  const queryClient = useQueryClient();

  return useMutation<LeaveRequest, unknown, string>({
    mutationFn: (id) => leaveService.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
      toast.success('Leave cancelled');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to cancel leave');
    },
  });
};