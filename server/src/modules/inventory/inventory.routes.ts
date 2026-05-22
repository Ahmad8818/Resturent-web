import { Router } from 'express';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import validateReq, { ValidationSource } from '../../middleware/validateReq';
import { addInventorySchema, restockInventorySchema, deductInventorySchema, inventoryIdParamSchema, updateInventorySchema } from './inventory.validation';
import * as inventoryController from './inventory.controller';

const router = Router();

// Only admin and manager can access inventory
router.use(protect);
router.use(restrictTo('admin', 'manager'));

router.route('/')
    .get(inventoryController.getInventoryItems)
    .post(validateReq(addInventorySchema), inventoryController.addInventoryItem);

router.get('/low-stock', inventoryController.getLowStockItems);

router.patch('/:id/restock', validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(restockInventorySchema), inventoryController.restockItem);
router.patch('/:id/deduct', validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(deductInventorySchema), inventoryController.deductItem);

router.route('/:id')
    .patch(validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(updateInventorySchema), inventoryController.updateInventoryItem)
    .delete(validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), inventoryController.deleteInventoryItem);

export default router;

