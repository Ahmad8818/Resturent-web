import { Request } from 'express';
import { z } from 'zod';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { ApiResponse } from '../../utils/ApiResponse';
import { requireRequestScope } from '../../utils/authorizationScope';
import DeliveryService, { actionInput,trackingInput } from './delivery.service';

function id(req:Request) {
    const parsed=z.string().regex(/^[a-f\d]{24}$/i).safeParse(req.params.deliveryId);
    if (!parsed.success) throw new AppError('Invalid delivery identifier.',400);
    return parsed.data;
}
export const createDeliveryTracking = asyncHandler(async(req,res) => {
    const input=trackingInput.safeParse(req.body);
    if (!input.success) throw new AppError('Invalid tracking details.',400);
    res.status(201).json(new ApiResponse('Delivery tracking created',await DeliveryService.create(requireRequestScope(req),input.data)));
});
export const getDeliveryTracking = asyncHandler(async(req,res) => {
    res.json(new ApiResponse('Delivery tracking fetched',await DeliveryService.detail(requireRequestScope(req),id(req))));
});
const change = (action:z.infer<typeof actionInput>['action'],message:string) => asyncHandler(async(req,res) => {
    const parsed=actionInput.safeParse({...req.body,action});
    if (!parsed.success) throw new AppError('Invalid delivery update.',400);
    res.json(new ApiResponse(message,await DeliveryService.act(requireRequestScope(req),id(req),parsed.data)));
});
export const updateDriverLocation=change('location','Location updated');
export const markPickedUp=change('pickup','Order marked as picked up');
export const markDeliveryFailed=change('failed','Delivery marked as failed');
export const verifyDeliveryOTP=change('verify','Delivery confirmed');
export const rateDelivery=change('rate','Delivery rated successfully');
export const getMyActiveDeliveries=asyncHandler(async(req,res) => {
    const result=await DeliveryService.list(requireRequestScope(req),1,100,true);
    res.json(new ApiResponse('Active deliveries fetched',result.deliveries));
});
export const getDeliveryHistory=asyncHandler(async(req,res) => {
    const scope=requireRequestScope(req);
    if (scope.role!=='user') throw new AppError('Customer account required.',403);
    const paging=z.object({page:z.coerce.number().int().min(1).max(1000000).default(1),limit:z.coerce.number().int().min(1).max(100).default(10)}).safeParse(req.query);
    if (!paging.success) throw new AppError('Invalid delivery pagination.',400);
    res.json(new ApiResponse('Delivery history fetched',await DeliveryService.list(scope,paging.data.page,paging.data.limit)));
});
export const getDeliveryStats=asyncHandler(async(req,res) => {
    const stats=await DeliveryService.stats(requireRequestScope(req));
    res.json(new ApiResponse('Delivery statistics',{...stats,
        successRate:stats.totalDeliveries?(100*stats.completedDeliveries/stats.totalDeliveries).toFixed(2):0,
        onTimeRate:stats.completedDeliveries?(100*stats.onTimeDeliveries/stats.completedDeliveries).toFixed(2):0}));
});
