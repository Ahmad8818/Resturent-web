import api from '@/config/api';

export interface IPendingReviewOrder {
  currency?: string;
  _id: string;
  orderCode: string;
  totalAmount: number;
  createdAt: string;
  reviewStatus: 'pending' | 'reviewed' | 'dismissed';
  branchId?: {
    name?: string;
    location?: string;
    contact?: string;
  };
  items: Array<{ name: string; quantity: number; price: number }>;
}

export interface IPendingReviewResponse {
  order: IPendingReviewOrder | null;
}

export interface ISubmitOrderReviewPayload {
  overallRating?: number;
  review: string;
}

export const reviewService = {
  getPendingReviewOrder: async (branchId: string) => {
    const response = await api.get<{ success: boolean; message: string; data: IPendingReviewResponse }>(
      `/api/reviews/pending?branchId=${branchId}`,
    );
    return response.data.data.order;
  },

  submitOrderReview: async (orderId: string, payload: ISubmitOrderReviewPayload) => {
    const response = await api.post<{ success: boolean; message: string; data: unknown }>(
      `/api/reviews/order/${orderId}`,
      payload,
    );
    return response.data;
  },
};
