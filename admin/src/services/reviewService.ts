import api from '../config/api';
import { ApiResponse, IReview } from '../types';

const REVIEW_API = '/reviews';

export const reviewService = {
  // Get reviews for a menu item
  getMenuItemReviews: async (menuId: string): Promise<IReview[]> => {
    const response = await api.get<ApiResponse<{ reviews: IReview[] }>>(`${REVIEW_API}/menu-item/${menuId}`);
    return response.data.data.reviews || [];
  },

  // Create review
  createReview: async (reviewData: Omit<IReview, '_id' | 'user' | 'menuItem' | 'createdAt' | 'updatedAt'> & { menuItem: string }): Promise<ApiResponse<IReview>> => {
    const response = await api.post<ApiResponse<IReview>>(REVIEW_API, reviewData);
    return response.data;
  },

  // Update review (admin moderation)
  updateReview: async (id: string, reviewData: { review: string; rating: number }): Promise<ApiResponse<IReview>> => {
    const response = await api.patch<ApiResponse<IReview>>(`${REVIEW_API}/${id}`, reviewData);
    return response.data;
  },

  // Delete review (admin moderation)
  deleteReview: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${REVIEW_API}/${id}`);
    return response.data;
  },

  // Get all reviews (for admin moderation)
  getAllReviews: async (signal: AbortSignal, branchId: string, restaurantId: string): Promise<IReview[]> => {
    const response = await api.get<ApiResponse<{ reviews: IReview[] }>>(REVIEW_API, { signal, params: { branchId, restaurantId } });
    return response.data.data.reviews || [];
  },
};
