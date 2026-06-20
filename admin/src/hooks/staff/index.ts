// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { useBranch } from '../../context/BranchContext';
// import {
//   staffService,
//   StaffFilters,
//   StaffMember,
//   StaffListResponse,
//   CreateStaffInput,
//   UpdateStaffInput,
//   AddDocumentInput,
// } from '../../services/staffService';
// import toast from 'react-hot-toast';

// const STAFF_KEY = 'staff';

// // ── Queries ──────────────────────────────────────────────────────────────────

// /** Paginated / filtered staff list — re-fetches when branch changes */
// export const useStaffList = (filters?: StaffFilters) => {
//   const { selectedBranchId } = useBranch();

//   return useQuery<StaffListResponse>({
//     queryKey: [STAFF_KEY, selectedBranchId, filters],
//     queryFn: () =>
//       staffService.getAll({ ...filters, branchId: selectedBranchId !== 'all' ? selectedBranchId : undefined }),
//     enabled: !!selectedBranchId,
//   });
// };

// /** Single staff member detail */
// export const useStaffDetail = (id: string | null) => {
//   const { selectedBranchId } = useBranch();

//   return useQuery<StaffMember>({
//     queryKey: [STAFF_KEY, selectedBranchId, id],
//     queryFn: () => staffService.getById(id!),
//     enabled: !!id && !!selectedBranchId,
//   });
// };

// // ── Mutations ────────────────────────────────────────────────────────────────

// /** Create a new staff member */
// export const useCreateStaff = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (input: CreateStaffInput) => staffService.create(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Staff member created successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to create staff member');
//     },
//   });
// };

// /** Update an existing staff member */
// export const useUpdateStaff = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({ id, input }: { id: string; input: UpdateStaffInput }) => staffService.update(id, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Staff member updated successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to update staff member');
//     },
//   });
// };

// /** Add a document to a staff member */
// export const useAddStaffDocument = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({ staffId, input }: { staffId: string; input: AddDocumentInput }) =>
//       staffService.addDocument(staffId, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Document added successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to add document');
//     },
//   });
// };

// /** Verify a staff document */
// export const useVerifyStaffDocument = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({ staffId, docId }: { staffId: string; docId: string }) =>
//       staffService.verifyDocument(staffId, docId),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Document verified successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to verify document');
//     },
//   });
// };


// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { useBranch } from '../../context/BranchContext';
// import toast from 'react-hot-toast';
// import {
//   staffService,
//   StaffFilters,
//   StaffMember,
//   StaffListResponse,
//   CreateStaffInput,
//   UpdateStaffInput,
//   AddDocumentInput,
//   VerifyDocumentInput,
// } from '../../services/staffService';

// const STAFF_KEY = 'staff';

// export const useStaffList = (filters?: StaffFilters) => {
//   const { selectedBranchId } = useBranch();

//   return useQuery<StaffListResponse>({
//     queryKey: [STAFF_KEY, selectedBranchId, filters],
//     queryFn: () =>
//       staffService.getAll({
//         ...filters,
//         branchId:
//           selectedBranchId && selectedBranchId !== 'all'
//             ? selectedBranchId
//             : undefined,
//       }),
//     enabled: !!selectedBranchId && selectedBranchId !== 'all',
//     staleTime: 30_000,
//   });
// };

// export const useStaffDetail = (id: string | null) => {
//   const { selectedBranchId } = useBranch();

//   return useQuery<StaffMember>({
//     queryKey: [STAFF_KEY, selectedBranchId, id],
//     queryFn: () => staffService.getById(id!),
//     enabled: !!id && !!selectedBranchId && selectedBranchId !== 'all',
//   });
// };

// export const useCreateStaff = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (input: CreateStaffInput) => staffService.create(input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Staff member created successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to create staff member');
//     },
//   });
// };

// export const useUpdateStaff = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({ id, input }: { id: string; input: UpdateStaffInput }) =>
//       staffService.update(id, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Staff member updated successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to update staff member');
//     },
//   });
// };

// export const useDeleteStaff = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (id: string) => staffService.delete(id),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Staff member deleted successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to delete staff member');
//     },
//   });
// };

// export const useAddStaffDocument = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({ staffId, input }: { staffId: string; input: AddDocumentInput }) =>
//       staffService.addDocument(staffId, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Document added successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to add document');
//     },
//   });
// };

// export const useVerifyStaffDocument = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({
//       staffId,
//       docId,
//       input,
//     }: {
//       staffId: string;
//       docId: string;
//       input: VerifyDocumentInput;
//     }) => staffService.verifyDocument(staffId, docId, input),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
//       toast.success('Document verified successfully');
//     },
//     onError: (error: any) => {
//       toast.error(error?.response?.data?.message || 'Failed to verify document');
//     },
//   });
// };


import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  staffService,
  StaffFilters,
  StaffMember,
  StaffListResponse,
  CreateStaffInput,
  UpdateStaffInput,
  AddDocumentInput,
  VerifyDocumentInput,
} from '../../services/staffService';
import { useBranch } from '../../context/BranchContext';

const STAFF_KEY = 'staff';

export const useStaffList = (filters?: StaffFilters, branchIdOverride?: string) => {
  const { selectedBranchId } = useBranch();
  const branchId = branchIdOverride || selectedBranchId;

  return useQuery<StaffListResponse>({
    queryKey: [STAFF_KEY, branchId, filters],
    queryFn: () =>
      staffService.getAll({
        ...filters,
        branchId: branchId && branchId !== 'all' ? branchId : undefined,
      }),
    enabled: !!branchId && branchId !== 'all',
    staleTime: 30_000,
  });
};

export const useStaffDetail = (id: string | null, branchIdOverride?: string) => {
  const { selectedBranchId } = useBranch();
  const branchId = branchIdOverride || selectedBranchId;

  return useQuery<StaffMember>({
    queryKey: [STAFF_KEY, branchId, id],
    queryFn: () => staffService.getById(id!),
    enabled: !!id && !!branchId && branchId !== 'all',
  });
};

export const useCreateStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateStaffInput) => staffService.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
      toast.success('Staff member created successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create staff member');
    },
  });
};

export const useUpdateStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateStaffInput }) =>
      staffService.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
      toast.success('Staff member updated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update staff member');
    },
  });
};

export const useDeleteStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => staffService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
      toast.success('Staff member deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to delete staff member');
    },
  });
};

export const useAddStaffDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ staffId, input }: { staffId: string; input: AddDocumentInput }) =>
      staffService.addDocument(staffId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
      toast.success('Document added successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to add document');
    },
  });
};

export const useVerifyStaffDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      docId,
      input,
    }: {
      staffId: string;
      docId: string;
      input: VerifyDocumentInput;
    }) => staffService.verifyDocument(staffId, docId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STAFF_KEY] });
      toast.success('Document verified successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to verify document');
    },
  });
};