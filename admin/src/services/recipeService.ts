import api from '../config/api';
import { IRecipe, ApiResponse, IRecipeIngredient } from '../types';

const RECIPES_API = '/recipes';

export const recipeService = {
  getRecipe: async (productId: string): Promise<IRecipe | null> => {
    try {
      const response = await api.get<ApiResponse<IRecipe>>(`${RECIPES_API}/${productId}`);
      return response.data.data;
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        return null;
      }
      throw error;
    }
  },

  upsertRecipe: async (productId: string, ingredients: IRecipeIngredient[]): Promise<IRecipe> => {
    const response = await api.patch<ApiResponse<IRecipe>>(`${RECIPES_API}/${productId}`, {
      ingredients,
    });
    return response.data.data;
  },

  deleteRecipe: async (productId: string): Promise<void> => {
    await api.delete(`${RECIPES_API}/${productId}`);
  },
};
export default recipeService;
