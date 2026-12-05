import { Types } from 'mongoose';
import asyncHandler from '../utils/asyncHandler';
import { ChefService } from '../services/kitchenService';
import { ApiResponse } from '../utils/ApiResponse';
import AppError from '../utils/AppError';
import { requireRequestScope } from '../utils/authorizationScope';

function id(value: unknown) {
    if (typeof value !== 'string' || !Types.ObjectId.isValid(value)) throw new AppError('Invalid identifier.',400);
    return value;
}
export const assignChef = asyncHandler(async (req,res) => {
    const selected = req.body?.chefId;
    const order = await ChefService.assignChef(id(req.params.orderId),requireRequestScope(req),selected == null ? undefined : id(selected));
    res.json(new ApiResponse('Chef assigned successfully',order));
});

const transition = (action:Parameters<typeof ChefService.act>[2], message:string) => asyncHandler(async(req,res) => {
    const order = await ChefService.act(id(req.params.orderId),requireRequestScope(req),action);
    res.json(new ApiResponse(message,order));
});
export const acceptOrder = transition('accept','Order accepted successfully');
export const startPreparing = transition('prepare','Preparation started');
export const markReady = transition('ready','Order marked as ready');
export const rejectOrder = transition('reject','Order rejected by chef');
