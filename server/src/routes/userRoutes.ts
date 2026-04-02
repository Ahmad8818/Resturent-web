import { Router } from 'express';
import {
    getAllUsers,
    getUser,
    updateUserStatus,
    searchUsers
} from '../controllers/userController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';
import validate, { ValidationSource } from '../middleware/validate';
import { idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Only admin can access user management
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', getAllUsers);
router.get('/search', searchUsers);
router.get('/:id', validate(idParamSchema, ValidationSource.PARAMS), getUser);
router.patch('/:id/status', validate(idParamSchema, ValidationSource.PARAMS), updateUserStatus);

export default router;
