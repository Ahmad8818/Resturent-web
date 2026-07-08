import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { restaurantService } from '../../services/restaurantService';
import { IRestaurant, CreateRestaurantInput, UpdateRestaurantInput } from '../../types/restaurant';
import toast from 'react-hot-toast';

const RESTAURANT_KEY = 'restaurants';

// ── Queries ──────────────────────────────────────────────────────────────────

/** Get all restaurants */
export const useRestaurantsQuery = () => {
  return useQuery<IRestaurant[]>({
    queryKey: [RESTAURANT_KEY],
    queryFn: () => restaurantService.getAllRestaurants(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/** Get single restaurant by ID */
export const useRestaurantDetail = (id: string | null) => {
  return useQuery<IRestaurant>({
    queryKey: [RESTAURANT_KEY, id],
    queryFn: () => restaurantService.getRestaurantById(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// ── Mutations ────────────────────────────────────────────────────────────────

/** Create a new restaurant */
export const useCreateRestaurant = () => {
  const queryClient = useQueryClient();

  return useMutation<IRestaurant, Error, CreateRestaurantInput | FormData>({
    mutationFn: (input: CreateRestaurantInput | FormData) => restaurantService.createRestaurant(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESTAURANT_KEY] });
      toast.success('Restaurant created successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Failed to create restaurant';
      toast.error(message);
    },
  });
};

/** Update an existing restaurant */
export const useUpdateRestaurant = () => {
  const queryClient = useQueryClient();

  return useMutation<IRestaurant, Error, { id: string; input: UpdateRestaurantInput | FormData }>({
    mutationFn: ({ id, input }: { id: string; input: UpdateRestaurantInput | FormData }) =>
      restaurantService.updateRestaurant(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESTAURANT_KEY] });
      toast.success('Restaurant updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Failed to update restaurant';
      toast.error(message);
    },
  });
};

/** Delete a restaurant */
export const useDeleteRestaurant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restaurantService.deleteRestaurant(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESTAURANT_KEY] });
      toast.success('Restaurant deleted successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Failed to delete restaurant';
      toast.error(message);
    },
  });
};
