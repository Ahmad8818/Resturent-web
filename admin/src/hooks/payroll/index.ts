// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import { useBranch } from '../../context/BranchContext';
// import {
//   payrollService,
//   CreateSalaryProfileInput,
//   RequestAdvanceInput,
//   ReviewAdvanceInput,
//   AddDueInput,
//   GeneratePayrollInput,
// } from '../../services/payrollService';
// import toast from 'react-hot-toast';

// const PAYROLL_KEY = 'payroll';
// const STAFF_KEY = 'staff';

// // ── Mutations ────────────────────────────────────────────────────────────────
// // Payroll module is primarily mutation-driven (create profile, request/review advance,
// // add due, generate payroll). Query hooks can be added when GET list endpoints are available.

// /** Create / update a salary profile */
// export const useCreateSalaryProfile = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (input: CreateSalaryProfileInput) => payrollService.createSalaryProfile(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Salary profile saved');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to save salary profile');
//     },
//   });
// };

// /** Request a salary advance */
// export const useRequestAdvance = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (input: RequestAdvanceInput) => payrollService.requestAdvance(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
//       toast.success('Advance request submitted');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to submit advance request');
//     },
//   });
// };

// /** Review (approve / reject) an advance request */
// export const useReviewAdvance = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({ id, input }: { id: string; input: ReviewAdvanceInput }) =>
//       payrollService.reviewAdvance(id, input),
//     onSuccess: (_data, variables) => {
//       queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
//       const action = variables.input.status === 'approved' ? 'approved' : 'rejected';
//       toast.success(`Advance request ${action}`);
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to review advance request');
//     },
//   });
// };

// /** Add a due (deduction / bonus / penalty) against a staff member */
// export const useAddStaffDue = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (input: AddDueInput) => payrollService.addDue(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
//       toast.success('Staff due recorded');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to add staff due');
//     },
//   });
// };

// /** Generate monthly payroll */
// export const useGeneratePayroll = () => {
//   const queryClient = useQueryClient();
//   const { selectedBranchId } = useBranch();

//   return useMutation({
//     mutationFn: (input: GeneratePayrollInput) =>
//       payrollService.generatePayroll({
//         ...input,
//         branchId: selectedBranchId !== 'all' ? selectedBranchId : undefined,
//       }),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [PAYROLL_KEY] });
//       toast.success('Payroll generated successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to generate payroll');
//     },
//   });
// };


import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useBranch } from '../../context/BranchContext';
import {
  payrollService,
  CreateSalaryProfileInput,
  RequestAdvanceInput,
  ReviewAdvanceInput,
  AddDueInput,
  GeneratePayrollInput,
} from '../../services/payrollService';

const PAYROLL_KEY = 'payroll';
const STAFF_KEY = 'staff';

export const usePayrollSummary = (period: string, enabled = true) =>
  useQuery({
    queryKey: [PAYROLL_KEY, 'summary', period],
    queryFn: () => payrollService.getPayrollSummary(period),
    enabled: enabled && !!period,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

export const usePayrollPayments = (params?: {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) =>
  useQuery({
    queryKey: [PAYROLL_KEY, 'payments', params],
    queryFn: () => payrollService.listPayments(params),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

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
        variables.input.status === 'approved'
          ? 'Advance request approved'
          : 'Advance request rejected',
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
  const { selectedBranchId } = useBranch() as any;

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