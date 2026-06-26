import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { menuService } from '../../services/menuService';
import { IMenuItem } from '../../types';
import { useAuth } from '../useAuth';
import { useBranch } from '../../context/BranchContext';
import toast from 'react-hot-toast';

export const MENU_QUERY_KEY = ['menu'];

// export const useMenuQuery = (params?: Record<string, string>) => {
//   const { selectedBranchId } = useBranch();
  
//   return useQuery<IMenuItem[]>({
//     queryKey: [...MENU_QUERY_KEY, params, selectedBranchId],
//     queryFn: () => {
//       const queryParams: Record<string, string | number | undefined> = { ...params };
//       if (selectedBranchId && selectedBranchId !== 'all') {
//         queryParams.branchId = selectedBranchId;
//       }
//       return menuService.getAllMenuItems(queryParams);
//     },
//   });
// };

export const useMenuQuery = (
params?:Record<string,string>
)=>{

const {selectedBranchId}=useBranch();


return useQuery<IMenuItem[]>({

queryKey:[
...MENU_QUERY_KEY,
selectedBranchId
],


queryFn:()=>{


return menuService.getAllMenuItems({

...params,

branchId:
selectedBranchId !== 'all'
?
selectedBranchId
:
undefined

});


}

});


}

export const useCreateMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      const response = await menuService.createMenuItem(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create menu item';
      toast.error(message);
    },
  });
};

export const useUpdateMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData | Partial<IMenuItem> }) => {
      const response = await menuService.updateMenuItem({ id, data });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update menu item';
      toast.error(message);
    },
  });
};

export const useDeleteMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      return menuService.deleteMenuItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete menu item';
      toast.error(message);
    },
  });
};
