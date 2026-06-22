import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useBranch } from '../../context/BranchContext';
import { shiftService, Shift, ShiftFilters, CreateShiftInput, AssignShiftInput } from '../../services/shiftService';

const SHIFT_KEY = 'shifts';

export const useShiftList = (filters?: ShiftFilters, branchId?: string) => {
  const { selectedBranchId } = useBranch();
  const effectiveBranchId = branchId || (selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined);

  return useQuery({
    queryKey: [SHIFT_KEY, effectiveBranchId, filters],
    queryFn: () => shiftService.getAll({ ...filters, branchId: effectiveBranchId }),
    enabled: !!effectiveBranchId,
    staleTime: 30_000,
  });
};

export const useCreateShift = (branchId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateShiftInput) => shiftService.create(input, branchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SHIFT_KEY] });
      toast.success('Shift created successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create shift');
    },
  });
};

export const useAssignStaffToShift = (branchId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AssignShiftInput) => shiftService.assignStaff(input, branchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SHIFT_KEY] });
      toast.success('Staff assigned to shift');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to assign staff');
    },
  });
};