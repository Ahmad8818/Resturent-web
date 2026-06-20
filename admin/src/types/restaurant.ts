// Restaurant management types

export interface IRestaurant {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  location?: string;
  logo?: {
    url: string;
    public_id: string;
  };
  owner: string;
  subscription: {
    plan: 'free' | 'basic' | 'pro' | 'enterprise';
    status: 'active' | 'expired' | 'cancelled';
    expiresAt?: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRestaurantInput {
  name: string;
  slug?: string;
  description?: string;
  location?: string;
  logo?: {
    url: string;
    public_id: string;
  };
}

export interface UpdateRestaurantInput {
  name?: string;
  slug?: string;
  description?: string;
  location?: string;
  logo?: {
    url: string;
    public_id: string;
  };
  isActive?: boolean;
}

export interface RestaurantResponse {
  success: boolean;
  data: IRestaurant;
  message?: string;
}

export interface RestaurantsResponse {
  success: boolean;
  data: IRestaurant[];
  message?: string;
}
