import api from '../config/api';
import { IRestaurant, CreateRestaurantInput, UpdateRestaurantInput, RestaurantResponse, RestaurantsResponse } from '../types/restaurant';

export const restaurantService = {
  // Get all restaurants
  getAllRestaurants: async () => {
    const { data } = await api.get<RestaurantsResponse>('/restaurants');
    return data.data;
  },

  // Get single restaurant by ID
  getRestaurantById: async (id: string) => {
    const { data } = await api.get<RestaurantResponse>(`/restaurants/${id}`, { params: { restaurantId: id, branchId: 'all' } });
    return data.data;
  },

  // Create new restaurant
  createRestaurant: async (input: CreateRestaurantInput | FormData) => {
    const { data } = await api.post<RestaurantResponse>('/restaurants', input);
    return data.data;
  },

  // Update restaurant
  updateRestaurant: async (id: string, input: UpdateRestaurantInput | FormData) => {
    const { data } = await api.patch<RestaurantResponse>(`/restaurants/${id}`, input, { params: { restaurantId: id, branchId: 'all' } });
    return data.data;
  },

  // Delete restaurant
  deleteRestaurant: async (id: string) => {
    const { data } = await api.delete<RestaurantResponse>(`/restaurants/${id}`, { params: { restaurantId: id, branchId: 'all' } });
    return data.data;
  },
};
