import { Router } from 'express';
import { getSettings, updateSettings } from './settings.controller';
import authMiddleware from '../../middleware/auth.middleware';
import tenantMiddleware from '../../middleware/tenant.middleware';
import checkPermission from '../../middleware/permission.middleware';
import validate from '../../middleware/validate';
import { updateSettingsSchema } from './settings.schema';

const router = Router();

router.use(authMiddleware);
router.use(tenantMiddleware);

router.get('/', getSettings);
router.patch('/', checkPermission('settings.update'), validate(updateSettingsSchema), updateSettings);

export default router;
