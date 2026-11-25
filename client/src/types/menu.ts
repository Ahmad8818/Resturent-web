export interface IMenuImage {
  url: string;
  public_id: string;
}

export interface IMenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string | { _id: string; name: string; image?: IMenuImage };
  image: IMenuImage;
  ingredients: string[];
  isVegetarian: boolean;
  averageRating: number;
  ratingsQuantity: number;
  stock?: number;
  isAvailable: boolean;
  maxAvailable?: number;
  featured: boolean;
  isDeal: boolean;
  dealId?: string;
  dealMeta?: {
    startDate?: string;
    endDate?: string;
  };
  dealPrice?: number;
  preparationTime?: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ICategory {
  _id: string;
  name: string;
  description: string;
  image: IMenuImage;
  createdAt: string;
  updatedAt: string;
}

export interface MenuFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  isAvailable?: boolean;
  isVegetarian?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}
