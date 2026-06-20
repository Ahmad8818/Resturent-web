import { Request, Response, NextFunction } from 'express';
import { settingsService } from './settings.service';
import { ApiResponse } from '../../utils/ApiResponse';
import AuditLogModel from '../../models/AuditLog';

export const getSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const tenant = {
            restaurantId: req.restaurantId,
            branchId: req.branchId,
            userId: req.user?._id.toString(),
        };

        const settings = await settingsService.getSettings(tenant);

        res.status(200).json(
            new ApiResponse('Settings retrieved successfully', settings)
        );
    } catch (error) {
        next(error);
    }
};

export const updateSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const tenant = {
            restaurantId: req.restaurantId,
            branchId: req.branchId,
            userId: req.user?._id.toString(),
        };

        const oldSettings = await settingsService.getSettings(tenant);
        const updated = await settingsService.updateSettings(req.body, tenant);

        // Audit Log Entry
        await AuditLogModel.create({
            user: req.user?._id,
            action: 'UPDATE_SETTINGS',
            module: 'SETTINGS',
            oldData: oldSettings.toObject(),
            newData: updated.toObject(),
            timestamp: new Date()
        });

        res.status(200).json(
            new ApiResponse('Settings updated successfully', updated)
        );
    } catch (error) {
        next(error);
    }
};
