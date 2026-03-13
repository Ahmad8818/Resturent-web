import { Router } from 'express';
import { 
    getAllUsers, 
    getUser, 
    updateUserStatus, 
    searchUsers 
} from '../controllers/userController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

const router = Router();

// Only admin can access user management
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', getAllUsers);
router.get('/search', searchUsers);
router.get('/:id', getUser);
router.patch('/:id/status', updateUserStatus);

export default router;
