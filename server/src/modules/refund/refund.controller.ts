import { Request } from 'express';
import { z } from 'zod';
import RefundService, { refundInput, settlementInput } from './refund.service';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { requireRequestScope } from '../../utils/authorizationScope';

function refundId(req: Request) {
    const result = z.string().regex(/^[a-f\d]{24}$/i).safeParse(req.params.refundId);
    if (!result.success) throw new AppError('Invalid refund identifier.',400);
    return result.data;
}
const paging = z.object({ page:z.coerce.number().int().min(1).max(1000000).default(1),
    limit:z.coerce.number().int().min(1).max(100).default(50),
    status:z.enum(['pending','approved','rejected','failed','processed','']).optional() });
async function detail(req: Request, id:string) {
    const result = await RefundService.read(requireRequestScope(req), {id,page:1,limit:1});
    if (!result.total) throw new AppError('Refund not found.',404);
    return result.records[0];
}
export const createRefundRequest = asyncHandler(async(req,res) => {
    const input = refundInput.safeParse(req.body);
    if (!input.success) throw new AppError('Invalid refund request.',400);
    const key = req.get('idempotency-key');
    if (key && key.length > 200) throw new AppError('Refund key too long.',400);
    const id = await RefundService.create(requireRequestScope(req),input.data,key);
    res.status(201).json({ status:'success',data:await detail(req,String(id)) });
});
const list = (own=false, pending=false) => asyncHandler(async(req,res) => {
    const query = paging.safeParse(req.query);
    if (!query.success) throw new AppError('Invalid refund filters.',400);
    const {page,limit,status} = query.data;
    const result = await RefundService.read(requireRequestScope(req),{own,page,limit,status:pending?'pending':status});
    res.json({status:'success',data:result.records,count:result.total,pagination:{page,limit,total:result.total,pages:Math.ceil(result.total/limit)}});
});
export const getRefunds = list();
export const getPendingRefunds = list(false,true);
export const getMyRefunds = list(true);
export const getRefund = asyncHandler(async(req,res) => {
    res.json({status:'success',data:await detail(req,refundId(req))});
});
const review = (reject:boolean) => asyncHandler(async(req,res) => {
    const id = refundId(req);
    const reason = reject ? z.string().trim().min(1).max(1000).safeParse(req.body?.reason) : undefined;
    if (reason && !reason.success) throw new AppError('Rejection reason required.',400);
    await RefundService.decide(requireRequestScope(req),id,reason?.data);
    res.json({status:'success',data:await detail(req,id)});
});
export const approveRefund = review(false);
export const rejectRefund = review(true);
export const settleManual = asyncHandler(async (req,res) => {
    const proof = settlementInput.safeParse(req.body);
    if (!proof.success) throw new AppError('Provide a cash receipt image or a bank transaction reference.',400);
    const id = refundId(req);
    await RefundService.settleManual(requireRequestScope(req),id,proof.data);
    res.json({status:'success',data:await detail(req,id)});
});
export const getManualEvidence = asyncHandler(async (req,res) => {
    res.set('Cache-Control','private, no-store');
    res.json({status:'success',data:await RefundService.manualEvidence(requireRequestScope(req),refundId(req))});
});
