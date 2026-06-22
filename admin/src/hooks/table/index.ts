// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { tableService } from '../../services/tableService';
// import { ITable } from '../../types';
// import { useAuth } from '../useAuth';
// import toast from 'react-hot-toast';

// export const TABLE_QUERY_KEY = ['tables'];

// // export const useTablesWithStatus = (date: string) => {
// //   return useQuery<ITable[]>({
// //     queryKey: [...TABLE_QUERY_KEY, 'status', date],
// //     queryFn: () => tableService.getTablesWithStatus(date),
// //     refetchInterval: 3 * 60 * 1000,
// //   });
// // };

// export const useCreateTable = () => {
//   const queryClient = useQueryClient();
//   const { user } = useAuth();

//   return useMutation({
//     mutationFn: async (data: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>) => {
//       const response = await tableService.createTable(data);
//       return response.data;
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
//       toast.success('Table created successfully');
//     },
//     onError: (error: Error | any) => {
//       const message = error?.response?.data?.message || error.message || 'Failed to create table';
//       toast.error(message);
//     },
//   });
// };

// export const useSeedTables = () => {
//   const queryClient = useQueryClient();
//   const { user } = useAuth();

//   return useMutation({
//     // mutationFn: async () => {
//     //   return tableService.seedTables();
//     // },
//     //note: test code
//     mutationFn: async (branchId: string) => {
//   return tableService.seedTables(branchId);
// },
//     onSuccess: (message) => {
//       queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
//       toast.success(message || 'Tables seeded successfully');
//     },
//     onError: (error: Error | any) => {
//       const message = error?.response?.data?.message || error.message || 'Seeding failed';
//       toast.error(message);
//     },
//   });
// };

// export const useTablesWithStatus = (date: string) => {
//   return useQuery<ITable[]>({
//     queryKey: [...TABLE_QUERY_KEY, 'status', date],
//     queryFn: () => tableService.getTablesWithStatus(date),

//     refetchInterval: 5000,
//     staleTime: 0,
//     refetchOnWindowFocus: true,
//   });
// };


import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tableService } from '../../services/tableService';
import { ITable } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useBranch } from '../../context/BranchContext';
import toast from 'react-hot-toast';
import { useMemo } from 'react';

export const TABLE_QUERY_KEY = ['tables'];

const resolveBranchId = (value: unknown): string => {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object' && value !== null) {
    const obj = value as { _id?: unknown; id?: unknown };
    if (typeof obj._id === 'string') return obj._id.trim();
    if (typeof obj.id === 'string') return obj.id.trim();
  }
  return String(value).trim();
};

const isAllValue = (value?: string) =>
  !!value && value.toLowerCase() === 'all';

const useEffectiveUserScope = () => {
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();

  const storedUser = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('currentUser');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const effectiveUser = user ?? storedUser;
  const role = String(effectiveUser?.role || '').toLowerCase();

  const userBranchId = resolveBranchId(effectiveUser?.branchId);
  const selectedContextBranchId = resolveBranchId(selectedBranchId);

  return {
    effectiveUser,
    role,
    userBranchId,
    selectedContextBranchId,
  };
};

export const useCreateTable = () => {
  const queryClient = useQueryClient();
  const { role, userBranchId, selectedContextBranchId } = useEffectiveUserScope();

  return useMutation({
    mutationFn: async (
      data: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'> & { branchId?: string },
    ) => {
      const branchIdToUse =
        role === 'admin'
          ? (data.branchId || (isAllValue(selectedContextBranchId) ? '' : selectedContextBranchId))
          : (userBranchId || (isAllValue(selectedContextBranchId) ? '' : selectedContextBranchId));

      if (!branchIdToUse) {
        throw new Error('Please choose branch first');
      }

      return tableService.createTable({
        ...data,
        branchId: branchIdToUse,
      } as Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
      toast.success('Table created successfully');
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to create table';
      toast.error(message);
    },
  });
};

export const useSeedTables = () => {
  const queryClient = useQueryClient();
  const { role, userBranchId, selectedContextBranchId } = useEffectiveUserScope();

  return useMutation({
    mutationFn: async (branchId?: string) => {
      const branchIdToUse =
        role === 'admin'
          ? (branchId || (isAllValue(selectedContextBranchId) ? '' : selectedContextBranchId))
          : (userBranchId || (isAllValue(selectedContextBranchId) ? '' : selectedContextBranchId));

      if (!branchIdToUse) {
        throw new Error('Please choose branch first');
      }

      return tableService.seedTables(branchIdToUse);
    },
    onSuccess: async (message) => {
      await queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
      toast.success(message || 'Tables seeded successfully');
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Seeding failed';
      toast.error(message);
    },
  });
};

export const useTablesWithStatus = (date: string, branchId?: string) => {
  const { role, userBranchId, selectedContextBranchId } = useEffectiveUserScope();

  const requestedBranchId = resolveBranchId(branchId);

  const scopeBranchId =
    role === 'admin'
      ? (!isAllValue(requestedBranchId)
          ? requestedBranchId || (!isAllValue(selectedContextBranchId) ? selectedContextBranchId : '')
          : '')
      : (userBranchId || (!isAllValue(requestedBranchId) ? requestedBranchId : ''));

  // return useQuery<ITable[]>({
  //   queryKey: [...TABLE_QUERY_KEY, 'status', date, role, scopeBranchId || 'all'],
  //   queryFn: () => tableService.getTablesWithStatus(date, scopeBranchId || undefined),
  //   refetchInterval: 5000,
  //   staleTime: 0,
  //   refetchOnWindowFocus: true,
  //   enabled: Boolean(date) && (role === 'admin' ? true : Boolean(scopeBranchId)),
  // });

  return useQuery<ITable[]>({
  queryKey: [...TABLE_QUERY_KEY, 'status', date, role, scopeBranchId || 'all'],
  queryFn: () => tableService.getTablesWithStatus(date, scopeBranchId || undefined),

  // refresh every 30 seconds
  refetchInterval: 30000,

  // keep data fresh for 10 seconds
  staleTime: 10000,

  // don't call API every time user clicks browser
  refetchOnWindowFocus: false,

  enabled: Boolean(date) && (role === 'admin' ? true : Boolean(scopeBranchId)),
});
};