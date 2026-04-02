import { apiClient } from './api';
import { IUser } from '../types/user';

export interface ProfileResponse {
  success: boolean;
  message: string;
  data: IUser;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
}

class UserService {
  async getProfile(): Promise<ProfileResponse> {
    const response = await apiClient.get<ProfileResponse>('/users/me'); // Assuming standard route
    return response.data;
  }

  async updateProfile(payload: UpdateProfilePayload): Promise<ProfileResponse> {
    const response = await apiClient.patch<ProfileResponse>('/users/me', payload); // Adjust based on your backend
    return response.data;
  }
}

export const userService = new UserService();
