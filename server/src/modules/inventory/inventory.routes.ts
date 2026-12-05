// import { Router } from 'express';
// import protect from '../../middleware/protect';
// import restrictTo from '../../middleware/restrictTo';
// import validateReq, { ValidationSource } from '../../middleware/validateReq';
// import { addInventorySchema, restockInventorySchema, deductInventorySchema, inventoryIdParamSchema, updateInventorySchema, restockBatchSchema, wastageSchema } from './inventory.validation';
// import * as inventoryController from './inventory.controller';

// const router = Router();

// // Only admin and manager can access inventory
// router.use(protect);
// router.use(restrictTo('admin', 'manager'));

// router.route('/')
//     .get(inventoryController.getInventoryItems)
//     .post(validateReq(addInventorySchema), inventoryController.addInventoryItem);

// router.get('/low-stock', inventoryController.getLowStockItems);

// // FIFO Restock and Wastage APIs
// router.post('/restock', validateReq(restockBatchSchema), inventoryController.restockItemBatch);
// router.post('/wastage', validateReq(wastageSchema), inventoryController.reportWastage);

// router.patch('/:id/restock', validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(restockInventorySchema), inventoryController.restockItem);
// router.patch('/:id/deduct', validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(deductInventorySchema), inventoryController.deductItem);

// router.route('/:id')
//     .patch(validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(updateInventorySchema), inventoryController.updateInventoryItem)
//     .delete(validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), inventoryController.deleteInventoryItem);

// export default router;

// note: test code
import { Router } from 'express';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import validateReq, { ValidationSource } from '../../middleware/validateReq';
import {
  addInventorySchema,
  restockInventorySchema,
  deductInventorySchema,
  inventoryIdParamSchema,
  updateInventorySchema,
  restockBatchSchema,
  wastageSchema,
  batchParamSchema,
  expiringItemsQuerySchema,
} from './inventory.validation';
import * as inventoryController from './inventory.controller';
import { requireConcreteBranchMiddleware } from '../../utils/authorizationScope';

const router = Router();

router.use(protect);
router.use(restrictTo('admin', 'manager'));

router.route('/')
  .get(inventoryController.getInventoryItems)
  .post(requireConcreteBranchMiddleware, validateReq(addInventorySchema), inventoryController.addInventoryItem);

router.get('/low-stock', inventoryController.getLowStockItems);
router.get('/expiring', validateReq(expiringItemsQuerySchema, ValidationSource.QUERY), inventoryController.getExpiringItems);

router.post('/restock', requireConcreteBranchMiddleware, validateReq(restockBatchSchema), inventoryController.restockItemBatch);
router.post('/wastage', requireConcreteBranchMiddleware, validateReq(wastageSchema), inventoryController.reportWastage);

router.patch('/:id/restock', requireConcreteBranchMiddleware, validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(restockInventorySchema), inventoryController.restockItem);
router.patch('/:id/deduct', requireConcreteBranchMiddleware, validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(deductInventorySchema), inventoryController.deductItem);

router.patch('/batch/:batchId/expire', requireConcreteBranchMiddleware, validateReq(batchParamSchema, ValidationSource.PARAMS), inventoryController.expireBatch);
router.patch('/batch/:batchId/delete', requireConcreteBranchMiddleware, validateReq(batchParamSchema, ValidationSource.PARAMS), inventoryController.deleteBatch);

router.route('/:id')
  .patch(requireConcreteBranchMiddleware, validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), validateReq(updateInventorySchema), inventoryController.updateInventoryItem)
  .delete(requireConcreteBranchMiddleware, validateReq(inventoryIdParamSchema, ValidationSource.PARAMS), inventoryController.deleteInventoryItem);

export default router;
