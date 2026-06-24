import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useBranch } from '../../context/BranchContext';
import {
  payrollService,
  CreateSalaryProfileInput,
  UpdateSalaryProfileInput,
  RequestAdvanceInput,
  ReviewAdvanceInput,
  AddDueInput,
  GeneratePayrollInput,
  PayrollListParams,
} from '../../services/payrollService';

const PAYROLL_KEY = 'payroll';
const STAFF_KEY = 'staff';

const branchKey = (branchId?: string) => (branchId && branchId !== 'all' ? branchId : 'all');

// export const usePayrollSummary = (period: string, enabled = true) => {
//   const { selectedBranchId } = useBranch() as any;
//   const branchId = selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined;

//   return useQuery({
//     queryKey: [PAYROLL_KEY, 'summary', period, branchKey(selectedBranchId)],
//     queryFn: () => payrollService.getPayrollSummary(period, branchId),
//     enabled: enabled && !!period && !!branchId,
//     staleTime: 30_000,
//     refetchOnWindowFocus: false,
//   });
// };

// fix usePayrollDues typo and make summary queries branch-safe

export const usePayrollSummary = (period: string, enabled = true) => {
  const { selectedBranchId } = useBranch() as any;
  const normalizedBranchId = selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined;

  return useQuery({
    queryKey: [PAYROLL_KEY, 'summary', period, branchKey(selectedBranchId)],
    queryFn: () => payrollService.getPayrollSummary(period, normalizedBranchId),
    enabled: enabled && !!period && !!normalizedBranchId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
};

export const usePayrollDues = (params?: PayrollListParams) => {
  const { selectedBranchId } = useBranch() as any;
  const normalizedBranchId = selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined;

  return useQuery({
    queryKey: [PAYROLL_KEY, 'dues', branchKey(selectedBranchId), JSON.stringify(params || {})],
    queryFn: () =>
      payrollService.listDues({
        ...params,
        branchId: normalizedBranchId,
      }),
    enabled: !!normalizedBranchId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
};

export const usePayrollPayments = (params?: PayrollListParams) => {
  const { selectedBranchId } = useBranch() as any;
  const branchId = selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined;

  return useQuery({
    queryKey: [PAYROLL_KEY, 'payments', branchKey(selectedBranchId), JSON.stringify(params || {})],
    queryFn: () =>
      payrollService.listPayments({
        ...params,
        branchId,
      }),
    enabled: !!branchId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
};

export const usePayrollSalaryProfiles = (params?: PayrollListParams) => {
  const { selectedBranchId } = useBranch() as any;
  const branchId = selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined;

  return useQuery({
    queryKey: [PAYROLL_KEY, 'salary-profiles', branchKey(selectedBranchId), JSON.stringify(params || {})],
    queryFn: () =>
      payrollService.listSalaryProfiles({
        ...params,
        branchId,
      }),
    enabled: !!branchId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
};

export const usePayrollSalaryProfile = (staffProfileId?: string, enabled = true) => {
  const { selectedBranchId } = useBranch() as any;
  const branchId = selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined;

  return useQuery({
    queryKey: [PAYROLL_KEY, 'salary-profile', branchKey(selectedBranchId), staffProfileId || 'none'],
    queryFn: () => payrollService.getSalaryProfileByStaff(staffProfileId!, branchId),
    enabled: enabled && !!branchId && !!staffProfileId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
};

export const usePayrollAdvances = (params?: PayrollListParams) => {
  const { selectedBranchId } = useBranch() as any;
  const branchId = selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined;

  return useQuery({
    queryKey: [PAYROLL_KEY, 'advances', branchKey(selectedBranchId), JSON.stringify(params || {})],
    queryFn: () =>
      payrollService.listAdvances({
        ...params,
        branchId,
      }),
    enabled: !!branchId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
};

// export const usePayrollDues = (params?: PayrollListParams) => {
//   const { selectedBranchId } = useBranch() as any;
//   const branchId = selectedBranchId && selectedBranchId !== 'all' ? selectedBranchId : undefined;

//   return useQuery({
//     queryKey: [PAYROLL_KEY, 'dues', branchKey(selectedBranchId), JSON.stringify(params || {})],
//     queryFn: () =>
//       payrollService.listDues({
//         ...params,
//         branchId,
//       }),
//     enabled: !!branchId,
//     staleTime: 30_000,
//     refetchOnWindowFocus: false,
//   });
// };

export const useCreateSalaryProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateSalaryProfileInput) => payrollService.createSalaryProfile(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
      queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
      toast.success('Salary profile saved');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to save salary profile');
    },
  });
};

export const useUpdateSalaryProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateSalaryProfileInput }) =>
      payrollService.updateSalaryProfile(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
      queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
      toast.success('Salary profile updated');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update salary profile');
    },
  });
};

export const useRequestAdvance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RequestAdvanceInput) => payrollService.requestAdvance(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
      toast.success('Advance request submitted');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to submit advance request');
    },
  });
};

export const useReviewAdvance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReviewAdvanceInput }) =>
      payrollService.reviewAdvance(id, input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
      toast.success(
        variables.input.status === 'approved' ? 'Advance request approved' : 'Advance request rejected',
      );
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to review advance request');
    },
  });
};

export const useAddStaffDue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddDueInput) => payrollService.addDue(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
      toast.success('Staff due recorded');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to add staff due');
    },
  });
};

export const useGeneratePayroll = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: GeneratePayrollInput) =>
      payrollService.generatePayroll({
        ...input,
        staffProfileId: input.staffProfileId || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
      toast.success('Payroll generated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to generate payroll');
    },
  });
};

export const useMarkPayrollPaid = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, referenceNumber }: { id: string; referenceNumber?: string }) =>
      payrollService.markPaid(id, referenceNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
      toast.success('Payment marked as paid');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to mark payment as paid');
    },
  });
};