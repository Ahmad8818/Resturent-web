import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tableService } from '../../services/tableService';
import { ITable } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const TABLE_QUERY_KEY = ['tables'];

export const useTablesWithStatus = (date: string) => {
  return useQuery<ITable[]>({
    queryKey: [...TABLE_QUERY_KEY, 'status', date],
    queryFn: () => tableService.getTablesWithStatus(date),
    refetchInterval: 3 * 60 * 1000,
  });
};

export const useCreateTable = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await tableService.createTable(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
      toast.success('Table created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create table';
      toast.error(message);
    },
  });
};

export const useSeedTables = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async () => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return tableService.seedTables();
    },
    onSuccess: (message) => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
      toast.success(message || 'Tables seeded successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Seeding failed';
      toast.error(message);
    },
  });
};
