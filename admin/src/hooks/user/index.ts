import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../../services/customerService';
import { UserData as ICustomer, ApiResponse } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const USER_QUERY_KEY = ['users'];

export const useUsersQuery = (params?: Record<string, string | number>) => {
  return useQuery<ApiResponse<{ users: ICustomer[]; total: number }>>({
    queryKey: [...USER_QUERY_KEY, params],
    queryFn: () => customerService.getAllCustomers(params),
  });
};

export const useUpdateUserStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'Active' | 'Inactive' | 'Suspended' }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await customerService.updateCustomerStatus(id, status);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User status updated');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update status';
      toast.error(message);
    },
  });
};

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: 'user' | 'admin' }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await customerService.updateUserRole(id, role);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User role updated');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update role';
      toast.error(message);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return customerService.deleteUser(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete user';
      toast.error(message);
    },
  });
};
