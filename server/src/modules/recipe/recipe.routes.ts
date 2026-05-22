import { Router } from 'express';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import validateReq, { ValidationSource } from '../../middleware/validateReq';
import { upsertRecipeSchema, getRecipeSchema, updateRecipeSchema } from './recipe.validation';
import * as recipeController from './recipe.controller';

const router = Router();

// Only admin and manager can access recipes
router.use(protect);
router.use(restrictTo('admin', 'manager'));

router.post('/', validateReq(upsertRecipeSchema), recipeController.upsertRecipe);

router.route('/:productId')
    .get(validateReq(getRecipeSchema, ValidationSource.PARAMS), recipeController.getRecipe)
    .patch(validateReq(getRecipeSchema, ValidationSource.PARAMS), validateReq(updateRecipeSchema), recipeController.updateRecipe)
    .delete(validateReq(getRecipeSchema, ValidationSource.PARAMS), recipeController.deleteRecipe);

export default router;

