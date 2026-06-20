// import { Request, Response } from 'express';
// import asyncHandler from '../../utils/asyncHandler';
// import { ApiResponse } from '../../utils/ApiResponse';
// import { InventoryService } from './inventory.service';
// import InventoryItemModel from './inventory.model';

// export const addInventoryItem = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
//     const item = await InventoryService.addInventoryItem({
//         ...req.body,
//         branchId
//     });

//     res.status(201).json(new ApiResponse('Inventory item created successfully', item));
// });

// export const restockItem = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
//     const item = await InventoryService.restockItem(
//         req.params.id as string,
//         branchId as string,
//         req.body.addedQuantity,
//         req.body.inputUnit
//     );

//     res.status(200).json(new ApiResponse('Stock updated successfully', item));
// });

// export const getInventoryItems = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
//     const items = await InventoryItemModel.find({ branchId, isActive: true })
//         .sort({ name: 1 });

//     res.status(200).json(new ApiResponse('Inventory items retrieved', items));
// });

// export const getLowStockItems = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
//     const items = await InventoryService.getLowStockItems(branchId as string);

//     res.status(200).json(new ApiResponse('Low stock items retrieved', items));
// });

// export const deductItem = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
//     const userId = req.user?._id.toString();
    
//     const item = await InventoryService.deductItem(
//         req.params.id as string,
//         branchId as string,
//         req.body.deductedQuantity,
//         req.body.inputUnit,
//         userId as string
//     );

//     res.status(200).json(new ApiResponse('Stock deducted successfully', item));
// });

// export const updateInventoryItem = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
//     const item = await InventoryService.updateInventoryItem(
//         req.params.id as string,
//         branchId as string,
//         req.body
//     );

//     res.status(200).json(new ApiResponse('Inventory item updated successfully', item));
// });

// export const deleteInventoryItem = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
//     await InventoryService.deleteInventoryItem(
//         req.params.id as string,
//         branchId as string
//     );

//     res.status(204).json(new ApiResponse('Inventory item deleted successfully', null));
// });

// export const restockItemBatch = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
//     const userId = req.user?._id.toString();

//     const item = await InventoryService.restockItemBatch({
//         ...req.body,
//         branchId: branchId as string,
//         userId: userId as string
//     });

//     res.status(200).json(new ApiResponse('Inventory batch restocked successfully', item));
// });

// export const reportWastage = asyncHandler(async (req: Request, res: Response) => {
//     const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
//     const userId = req.user?._id.toString();

//     const item = await InventoryService.reportWastage({
//         ...req.body,
//         branchId: branchId as string,
//         userId: userId as string
//     });

//     res.status(200).json(new ApiResponse('Wastage reported successfully', item));
// });

// note:test code 

import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { ApiResponse } from '../../utils/ApiResponse';
import { InventoryService } from './inventory.service';
import InventoryItemModel from './inventory.model';

export const addInventoryItem = asyncHandler(async (req: Request, res: Response) => {
  // Get restaurantId from user or fallback to header
  let restaurantId = req.user?.restaurantId?.toString();
  if (!restaurantId) {
    const restaurantIdFromHeader = (req.headers['x-restaurant-id'] as string) || '';
    if (restaurantIdFromHeader) {
      restaurantId = restaurantIdFromHeader;
    }
  }
  
  // Get branchId from header first, then user fallback
  const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
  const branchId = branchIdFromHeader || req.user?.branchId?.toString() || process.env.DEFAULT_BRANCH_ID;

  const item = await InventoryService.addInventoryItem({
    ...req.body,
    restaurantId: restaurantId as string,
    branchId: branchId as string,
  });

  res.status(201).json(new ApiResponse('Inventory item created successfully', item));
});

export const restockItem = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;

  const item = await InventoryService.restockItem(
    req.params.id as string,
    branchId as string,
    req.body.addedQuantity,
    req.body.inputUnit,
  );

  res.status(200).json(new ApiResponse('Stock updated successfully', item));
});

export const getInventoryItems = asyncHandler(async (req: Request, res: Response) => {
  const { enforceBranchScope } = await import('../../utils/security');
  const branchIdFromHeader = (req.headers['x-branch-id'] as string) || '';
  
  const filter = enforceBranchScope({}, req.user, branchIdFromHeader);
  filter.isActive = true;
  
  const items = await InventoryItemModel.find(filter).sort({ name: 1 });

  res.status(200).json(new ApiResponse('Inventory items retrieved', items));
});
// note: test code 

// export const getInventoryItems = asyncHandler(async (req: Request, res: Response) => {
//   const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;

//   const items = await InventoryItemModel.find({
//     branchId,
//     isActive: true,
//   }).sort({ name: 1 });

//   items.forEach((item) => {
//     item.stockBatches = item.stockBatches.filter(
//       (batch) =>
//         !batch.isDeleted &&
//         batch.status === 'ACTIVE' &&
//         batch.remainingQty > 0
//     );
//   });

//   res.status(200).json(
//     new ApiResponse('Inventory items retrieved', items)
//   );
// });
export const getLowStockItems = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;

  const items = await InventoryService.getLowStockItems(branchId as string);
  res.status(200).json(new ApiResponse('Low stock items retrieved', items));
});

export const deductItem = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
  const userId = req.user?._id.toString();

  const item = await InventoryService.deductItem(
    req.params.id as string,
    branchId as string,
    req.body.deductedQuantity,
    req.body.inputUnit,
    userId as string,
  );

  res.status(200).json(new ApiResponse('Stock deducted successfully', item));
});

export const updateInventoryItem = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;

  const item = await InventoryService.updateInventoryItem(
    req.params.id as string,
    branchId as string,
    req.body,
  );

  res.status(200).json(new ApiResponse('Inventory item updated successfully', item));
});

export const deleteInventoryItem = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;

  await InventoryService.deleteInventoryItem(
    req.params.id as string,
    branchId as string,
  );

  res.status(200).json(new ApiResponse('Inventory item deleted successfully', null));
});

export const restockItemBatch = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
  const userId = req.user?._id.toString();

  const item = await InventoryService.restockItemBatch({
    ...req.body,
    branchId: branchId as string,
    userId: userId as string,
  });

  res.status(200).json(new ApiResponse('Inventory batch restocked successfully', item));
});

export const reportWastage = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
  const userId = req.user?._id.toString();

  const item = await InventoryService.reportWastage({
    ...req.body,
    branchId: branchId as string,
    userId: userId as string,
  });

  res.status(200).json(new ApiResponse('Wastage reported successfully', item));
});

export const expireBatch = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
  const userId = req.user?._id.toString();

  const item = await InventoryService.manuallyExpireBatch(
    req.params.batchId as string,
    branchId as string,
    userId as string,
  );

  res.status(200).json(new ApiResponse('Batch expired successfully', item));
});

export const deleteBatch = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;

  const item = await InventoryService.softDeleteBatch(
    req.params.batchId as string,
    branchId as string,
  );

  res.status(200).json(new ApiResponse('Batch deleted successfully', item));
});

export const getExpiringItems = asyncHandler(async (req: Request, res: Response) => {
  const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
  const days = Number(req.query.days || 7);

  const items = await InventoryService.getExpiringItems(branchId as string, days);
  res.status(200).json(new ApiResponse('Expiring items retrieved successfully', items));
});
