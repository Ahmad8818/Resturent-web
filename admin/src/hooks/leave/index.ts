// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { useBranch } from '../../context/BranchContext';
// import {
//   leaveService,
//   LeaveFilters,
//   LeaveRequest,
//   CreateLeaveInput,
//   ReviewLeaveInput,
// } from '../../services/leaveService';
// import toast from 'react-hot-toast';

// const LEAVE_KEY = 'leaves';

// // ── Queries ──────────────────────────────────────────────────────────────────

// /** List leave requests — re-fetches when branch or filters change */
// export const useLeaveList = (filters?: LeaveFilters) => {
//   const { selectedBranchId } = useBranch();

//   return useQuery<LeaveRequest[]>({
//     queryKey: [LEAVE_KEY, selectedBranchId, filters],
//     queryFn: () => leaveService.getAll(filters),
//     enabled: !!selectedBranchId,
//   });
// };

// // ── Mutations ────────────────────────────────────────────────────────────────

// /** Create a new leave request */
// export const useCreateLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (input: CreateLeaveInput) => leaveService.create(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave request submitted');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to submit leave request');
//     },
//   });
// };

// /** Review (approve / reject) a leave request */
// export const useReviewLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({ id, input }: { id: string; input: ReviewLeaveInput }) => leaveService.review(id, input),
//     onSuccess: (_data, variables) => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       const action = variables.input.status === 'approved' ? 'approved' : 'rejected';
//       toast.success(`Leave request ${action}`);
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to review leave request');
//     },
//   });
// };

// import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
// import toast from 'react-hot-toast';
// import { useBranch } from '../../context/BranchContext';
// import {
//   leaveService,
//   LeaveFilters,
//   LeaveListResponse,
//   LeaveRequest,
//   CreateLeaveInput,
//   ReviewLeaveInput,
// } from '../../services/leaveService';

// const LEAVE_KEY = 'leaves';

// export const useLeaveList = (filters?: LeaveFilters) => {
//   const { selectedBranchId } = useBranch();
//   const branchReady = !!selectedBranchId && selectedBranchId !== 'all';

//   return useQuery<LeaveListResponse>({
//     queryKey: [
//       LEAVE_KEY,
//       selectedBranchId,
//       filters?.staffProfileId,
//       filters?.status,
//       filters?.startDate,
//       filters?.endDate,
//       filters?.page,
//       filters?.limit,
//       filters?.sortBy,
//       filters?.sortOrder,
//     ],
//     queryFn: () => leaveService.getAll({ ...(filters || {}) }),
//     enabled: branchReady,
//     staleTime: 30_000,
//     refetchOnWindowFocus: false,
//   });
// };

// export const useCreateLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, CreateLeaveInput>({
//     mutationFn: (input) => leaveService.create(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave request submitted');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to submit leave');
//     },
//   });
// };

// export const useApproveLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, { id: string; input?: ReviewLeaveInput }>({
//     mutationFn: ({ id, input }) => leaveService.approve(id, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave approved');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to approve leave');
//     },
//   });
// };

// export const useRejectLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, { id: string; input: ReviewLeaveInput }>({
//     mutationFn: ({ id, input }) => leaveService.reject(id, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave rejected');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to reject leave');
//     },
//   });
// };

// export const useCancelLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, string>({
//     mutationFn: (id) => leaveService.cancel(id),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave cancelled');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to cancel leave');
//     },
//   });
// };



// import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
// import toast from 'react-hot-toast';
// import { useBranch } from '../../context/BranchContext';
// import {
//   leaveService,
//   LeaveFilters,
//   LeaveListResponse,
//   LeaveRequest,
//   CreateLeaveInput,
//   ReviewLeaveInput,
// } from '../../services/leaveService';

// const LEAVE_KEY = 'leaves';

// export const useLeaveList = (
//  filters?:LeaveFilters
// )=>{


//  const {selectedBranchId}=useBranch();


//  const branchReady =
//  !!selectedBranchId &&
//  selectedBranchId !== 'all';



//  return useQuery<LeaveListResponse>({

//  queryKey:[
//   LEAVE_KEY,
//   selectedBranchId,
//   filters?.staffProfileId,
//   filters?.status,
//   filters?.page,
//   filters?.limit
//  ],


//  queryFn:()=>


//  leaveService.getAll({

//   ...(filters || {})

//  }),


//  enabled:branchReady,


//  staleTime:30000,


//  refetchOnWindowFocus:false


//  });


// };
// export const useCreateLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, CreateLeaveInput>({
//     mutationFn: (input) => leaveService.create(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave request submitted');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to submit leave');
//     },
//   });
// };

// export const useApproveLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, { id: string; input?: ReviewLeaveInput }>({
//     mutationFn: ({ id, input }) => leaveService.approve(id, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave approved');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to approve leave');
//     },
//   });
// };

// export const useRejectLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, { id: string; input: ReviewLeaveInput }>({
//     mutationFn: ({ id, input }) => leaveService.reject(id, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave rejected');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to reject leave');
//     },
//   });
// };

// export const useCancelLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, string>({
//     mutationFn: (id) => leaveService.cancel(id),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave cancelled');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to cancel leave');
//     },
//   });
// };


// import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
// import toast from 'react-hot-toast';
// import { useBranch } from '../../context/BranchContext';
// import {
//   leaveService,
//   LeaveFilters,
//   LeaveListResponse,
//   LeaveRequest,
//   CreateLeaveInput,
//   ReviewLeaveInput,
// } from '../../services/leaveService';

// const LEAVE_KEY = 'leaves';

// export const useLeaveList = (filters?: LeaveFilters) => {
//   const { selectedBranchId } = useBranch();
//   const branchReady = !!selectedBranchId && selectedBranchId !== 'all';

//   return useQuery<LeaveListResponse>({
//     queryKey: [
//       LEAVE_KEY,
//       selectedBranchId,
//       filters?.staffProfileId,
//       filters?.status,
//       filters?.startDate,
//       filters?.endDate,
//       filters?.page,
//       filters?.limit,
//     ],
//     queryFn: () => leaveService.getAll({ ...(filters || {}) }),
//     enabled: branchReady,
//     staleTime: 0,
//     refetchOnMount: true,
//     refetchOnWindowFocus: true,
//   });
// };

// export const useCreateLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, CreateLeaveInput>({
//     mutationFn: (input) => leaveService.create(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave request submitted');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to submit leave');
//     },
//   });
// };

// export const useApproveLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, { id: string; input?: ReviewLeaveInput }>({
//     mutationFn: ({ id, input }) => leaveService.approve(id, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave approved');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to approve leave');
//     },
//   });
// };

// export const useRejectLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, { id: string; input: ReviewLeaveInput }>({
//     mutationFn: ({ id, input }) => leaveService.reject(id, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave rejected');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to reject leave');
//     },
//   });
// };

// export const useCancelLeave = () => {
//   const queryClient = useQueryClient();

//   return useMutation<LeaveRequest, unknown, string>({
//     mutationFn: (id) => leaveService.cancel(id),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [LEAVE_KEY] });
//       toast.success('Leave cancelled');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to cancel leave');
//     },
//   });
// };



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