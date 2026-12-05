import asyncHandler from '../../utils/asyncHandler';
import { requireRequestScope } from '../../utils/authorizationScope';
import { settingsService } from './settings.service';
import { ApiResponse } from '../../utils/ApiResponse';

export const getSettings = asyncHandler(async (req, res) => {
    res.json(new ApiResponse('Settings retrieved successfully', await settingsService.getSettings(requireRequestScope(req))));
});

export const updateSettings = asyncHandler(async (req, res) => {
    const data = await settingsService.updateSettings(req.body, requireRequestScope(req));
    res.json(new ApiResponse('Settings updated successfully', data));
});
