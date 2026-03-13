import api from '../config/api';

export interface ISignatureDish {
  name: string;
  description: string;
}

export interface ISocialLinks {
  instagram?: string;
  linkedin?: string;
  twitter?: string;
}

export interface IChef {
  _id?: string;
  name: string;
  role: string;
  specialty?: string;
  experienceYears?: number;
  bio?: string;
  quote?: string;
  image?: string;
  signatureDishes?: ISignatureDish[];
  awards?: string[];
  socialLinks?: ISocialLinks;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const CHEF_API = '/chefs';

export const chefService = {
  // Get all chefs
  getAllChefs: async () => {
    const response = await api.get<any>(CHEF_API);
    return response.data.data.chefs || [];
  },

  // Get single chef
  getChef: async (id: string) => {
    const response = await api.get<any>(`${CHEF_API}/${id}`);
    return response.data.data;
  },

  // Create chef
  createChef: async (chefData: FormData) => {
    const response = await api.post<any>(CHEF_API, chefData);
    return response.data.data;
  },

  // Update chef
  updateChef: async (id: string, chefData: FormData) => {
    const response = await api.patch<any>(`${CHEF_API}/${id}`, chefData);
    return response.data.data;
  },

  // Delete chef
  deleteChef: async (id: string) => {
    await api.delete(`${CHEF_API}/${id}`);
  },
};
