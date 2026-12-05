export interface ApiResponse<T> {
  status: 'success' | 'fail' | 'error';
  message?: string;
  data: T;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  results: number;
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
    totalResults: number;
  };
}

export interface ApiError {
  status: string;
  message: string;
  error?: unknown;
}
