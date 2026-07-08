export interface IReview {
  _id: string;
  menuItemId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  review: string;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateReview {
  menuItemId?: string;
  dealId?: string;
  rating: number;
  review: string;
}

export interface IReviewResponse {
  success: boolean;
  data: IReview;
  message: string;
}

export interface IReviewsListResponse {
  success: boolean;
  data: IReview[];
  message: string;
}
