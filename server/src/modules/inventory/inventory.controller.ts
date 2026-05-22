import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { ApiResponse } from '../../utils/ApiResponse';
import { InventoryService } from './inventory.service';
import InventoryItemModel from './inventory.model';

export const addInventoryItem = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
    const item = await InventoryService.addInventoryItem({
        ...req.body,
        branchId
    });

    res.status(201).json(new ApiResponse('Inventory item created successfully', item));
});

export const restockItem = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
    const item = await InventoryService.restockItem(
        req.params.id as string,
        branchId as string,
        req.body.addedQuantity,
        req.body.inputUnit
    );

    res.status(200).json(new ApiResponse('Stock updated successfully', item));
});

export const getInventoryItems = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
    const items = await InventoryItemModel.find({ branchId, isActive: true })
        .sort({ name: 1 });

    res.status(200).json(new ApiResponse('Inventory items retrieved', items));
});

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
        userId as string
    );

    res.status(200).json(new ApiResponse('Stock deducted successfully', item));
});

export const updateInventoryItem = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
    const item = await InventoryService.updateInventoryItem(
        req.params.id as string,
        branchId as string,
        req.body
    );

    res.status(200).json(new ApiResponse('Inventory item updated successfully', item));
});

export const deleteInventoryItem = asyncHandler(async (req: Request, res: Response) => {
    const branchId = req.user?.branchId || process.env.DEFAULT_BRANCH_ID;
    
    await InventoryService.deleteInventoryItem(
        req.params.id as string,
        branchId as string
    );

    res.status(204).json(new ApiResponse('Inventory item deleted successfully', null));
});

