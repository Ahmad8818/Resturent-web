import api from '../config/api';

export interface IReviewDetail {
  _id: string;
  name: string;
  avatar?: string;
}

export interface IMenuItem {
  _id: string;
  name: string;
  image?: string;
}

export interface IReview {
  _id?: string;
  review: string;
  rating: number;
  user: IReviewDetail;
  menuItem: IMenuItem;
  createdAt?: string;
  updatedAt?: string;
}

const REVIEW_API = '/reviews';

export const reviewService = {
  // Get reviews for a menu item
  getMenuItemReviews: async (menuId: string) => {
    const response = await api.get<any>(`${REVIEW_API}/menu/${menuId}`);
    return response.data.data.reviews || [];
  },

  // Create review
  createReview: async (reviewData: Omit<IReview, '_id' | 'user' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post<any>(REVIEW_API, reviewData);
    return response.data.data;
  },

  // Update review (own review only)
  updateReview: async (id: string, reviewData: { review: string; rating: number }) => {
    const response = await api.patch<any>(`${REVIEW_API}/${id}`, reviewData);
    return response.data.data;
  },

  // Delete review (own review or admin)
  deleteReview: async (id: string) => {
    await api.delete(`${REVIEW_API}/${id}`);
  },

  // Get all reviews (for admin moderation)
  getAllReviews: async () => {
    const response = await api.get<any>(REVIEW_API);
    return response.data.data.reviews || [];
  },
};
