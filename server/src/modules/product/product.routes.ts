import { Router } from 'express';
import {
    getAllMenuItems, getMenuItem, getFeaturedItems, getDealsItems,
    createMenuItem, updateMenuItem, deleteMenuItem,
} from './product.controller';
import extractUser from '../../middleware/extractUser';
import { attachPublicStorefront, attachCatalogManagement } from '../../middleware/publicStorefront';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import upload from '../../middleware/multer';
import validate, { ValidationSource } from '../../middleware/validate';
import { createMenuItemSchema, updateMenuItemSchema, idParamSchema } from '../../schemas/additionalSchemas';
import { requireConcreteBranchMiddleware } from '../../utils/authorizationScope';

const router = Router();

const catalog = [extractUser, attachPublicStorefront, attachCatalogManagement];

// Public routes
router.get('/', ...catalog, getAllMenuItems);
router.get('/featured', ...catalog,getFeaturedItems);
router.get('/deals', ...catalog,getDealsItems);
router.get('/:id', ...catalog,validate(idParamSchema, ValidationSource.PARAMS), getMenuItem);

// Admin and Manager routes
router.post('/', protect, restrictTo('admin', 'manager'), requireConcreteBranchMiddleware, upload.single('image'), validate(createMenuItemSchema), createMenuItem);
router.patch('/:id', protect, restrictTo('admin', 'manager'), requireConcreteBranchMiddleware, upload.single('image'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateMenuItemSchema), updateMenuItem);
router.delete('/:id', protect, restrictTo('admin', 'manager'), requireConcreteBranchMiddleware, validate(idParamSchema, ValidationSource.PARAMS), deleteMenuItem);

export default router;
