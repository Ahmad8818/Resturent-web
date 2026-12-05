import { createHash } from 'node:crypto';
import { ClientSession, PipelineStage, Types } from 'mongoose';
import { z } from 'zod';
import Refund, { IRefund, ManualRefundEvidence } from './refund.model';
import User from '../../models/User';
import Order, { type IOrder } from '../order/order.model';
import stripe from '../../config/stripe';
import { AuthorizationScope, workforceBranchFilter } from '../../utils/authorizationScope';
import { runTransactionWithRetry } from '../../utils/transaction';
import AppError from '../../utils/AppError';
import { sendEmail } from '../../utils/email';

export const refundInput = z.object({
    orderId: z.string().regex(/^[a-f\d]{24}$/i),
    reason: z.enum(['payment_failed','order_cancelled','item_unavailable','customer_request','other']),
    description: z.string().trim().min(1).max(1000),
    amount: z.number().positive().finite().multipleOf(0.01).optional(),
    currency: z.enum(['PKR','USD','EUR']).optional(),
    bankDetails: z.object({ accountNumber:z.string().max(100).optional(), accountHolder:z.string().max(100).optional(),
        bankName:z.string().max(100).optional() }).optional(),
});
const missing = () => new AppError('Refund not found.', 404);
const minor = (value: number) => Math.round(value * 100);
const MAX_RECEIPT_BYTES = 1024 * 1024;
export const settlementInput = z.discriminatedUnion('kind', [
    z.object({kind: z.literal('cash_receipt'), receipt: z.string().min(1).max(4 * Math.ceil(MAX_RECEIPT_BYTES / 3))}).strict(),
    z.object({kind: z.literal('bank_reference'), reference: z.string().trim().min(1).max(120).regex(/^[^\p{C}]+$/u)}).strict(),
]);
type SettlementInput = z.infer<typeof settlementInput>;

function readProof(input: SettlementInput) {
    if (input.kind === 'bank_reference') return { bankReference: input.reference, identity: input.reference.toUpperCase() };
    const receipt = Buffer.from(input.receipt, 'base64');
    if (receipt.length > MAX_RECEIPT_BYTES || receipt.toString('base64') !== input.receipt)
        throw new AppError('Invalid receipt encoding or size.', 400);
    const png = receipt.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a','hex')) &&
        receipt.subarray(-12).equals(Buffer.from('0000000049454e44ae426082','hex'));
    const jpeg = receipt.length > 4 && receipt.readUInt16BE(0) === 0xffd8 && receipt.readUInt16BE(receipt.length - 2) === 0xffd9;
    if (!png && !jpeg) throw new AppError('Attach a PNG or JPEG cash receipt.', 400);
    return { receipt, receiptType: png ? 'image/png' : 'image/jpeg', identity: createHash('sha256').update(receipt).digest('hex') };
}
function parent(scope: AuthorizationScope) {
    return { restaurantId: scope.restaurantId, ...workforceBranchFilter(scope) };
}

export default class RefundService {
    // Serialize requests against the paid order. Include legacy and uncertain claims in the balance.
    private static async balance(orderId: Types.ObjectId, session: ClientSession) {
        const records = await Refund.find({ orderId, status: { $ne: 'rejected' } }).select('amount').session(session).lean();
        return records.reduce((sum, row) => sum + minor(row.amount), 0);
    }

    static async create(scope: AuthorizationScope, input: z.infer<typeof refundInput>, key?: string) {
        const fingerprint = createHash('sha256').update(JSON.stringify(input)).digest('hex');
        return runTransactionWithRetry(async session => {
            const order = await Order.findOneAndUpdate({ _id: input.orderId, ...parent(scope), isPaid:true, paymentStatus:'paid' },
                { $inc:{ __v:1 } }, { new:true, session }).orFail(() => new AppError('Paid order not found.',404));
            const requestKey = key ? createHash('sha256').update(JSON.stringify([scope.userId,key])).digest('hex') : undefined;
            if (requestKey) {
                const original = await Refund.findOne({ orderId:order._id, branchId:order.branchId, requestKey }).session(session);
                if (original) {
                    if (original.requestFingerprint !== fingerprint) throw new AppError('Refund request key already used.',409);
                    return original._id;
                }
            }
            const used = await this.balance(order._id,session);
            const pricing = order.customerPricing ?? order;
            if ((input.currency && input.currency !== pricing.currency) ||
                (order.customerPricing && pricing.currency !== 'PKR' && input.amount !== undefined && !input.currency))
                throw new AppError('Confirm the currency of the paid order for this refund.',409);
            const amount = input.amount ?? pricing.totalAmount;
            if (used + minor(amount) > minor(pricing.totalAmount) || amount <= 0)
                throw new AppError('Refund exceeds the available paid balance.',409);
            const [refund] = await Refund.create([{ ...input, amount, branchId:order.branchId, userId:order.user,
                currency:pricing.currency || 'PKR', paymentMethod:order.paymentMethod, requestKey, requestFingerprint:fingerprint }],{session});
            return refund._id;
        });
    }

    static async read(scope: AuthorizationScope, options: { own?:boolean; id?:string; status?:string; page:number; limit:number; includeEvidenceKey?:boolean }) {
        const match = options.own ? { userId:new Types.ObjectId(scope.userId) } :
            { branchId:{ $in:workforceBranchFilter(scope).branchId.$in.map(id=>new Types.ObjectId(id)) } };
        const stages: PipelineStage[] = [
            { $match:{ ...match,...(options.id && { _id:new Types.ObjectId(options.id) }),...(options.status && {status:options.status}) } },
            { $lookup:{ from:Order.collection.name, localField:'orderId',foreignField:'_id',let:{ branch:'$branchId', customer:'$userId' },
                pipeline:[{ $match:{ ...(options.own ? {user:new Types.ObjectId(scope.userId)} : {restaurantId:new Types.ObjectId(scope.restaurantId)}),
                    $expr:{ $and:[{$eq:['$branchId','$$branch']},{$eq:[{$ifNull:['$user',null]},{$ifNull:['$$customer',null]}]}] } } },
                    { $project:{ _id:1,orderCode:1,totalAmount:{ $ifNull:['$customerPricing.totalAmount','$totalAmount'] },customerName:1 } }],as:'orderId' } },
            { $unwind:'$orderId' },
            { $project:{ orderId:1,amount:1,currency:1,reason:1,description:1,status:1,paymentMethod:1,requestedAt:1,
                processedAt:1,failureReason:1,approvedAt:1,
                ...(!options.own && scope.role === 'admin' && {approvedBy:1, hasManualEvidence:{$ne:[{$ifNull:['$manualEvidenceId',null]},null]},
                    ...(options.includeEvidenceKey && {manualEvidenceId:1,branchId:1})}) } },
            { $sort:{requestedAt:-1,_id:-1} },
            { $facet:{ records:[{$skip:(options.page-1)*options.limit},{$limit:options.limit}], count:[{$count:'total'}] } },
        ];
        const [result] = await Refund.aggregate(stages);
        return { records:result.records, total:Number(result.count[0]?.total ?? 0) };
    }

    static async decide(scope: AuthorizationScope, id: string, rejection?: string) {
        const decision = await runTransactionWithRetry(async session => {
            const refund = await Refund.findOne({ _id:id,...workforceBranchFilter(scope) }).session(session).orFail(missing);
            const order = await Order.findOneAndUpdate({ ...parent(scope), _id:refund.orderId, branchId:refund.branchId,
                user:refund.userId ?? null }, { $inc:{__v:1} }, { new:true, session }).orFail(missing);
            if (rejection && refund.status !== 'pending') throw new AppError('Refund already reviewed.',409);
            if (!rejection && refund.status === 'processed') return {refund,order,changed:false};
            // Restaurant.owner is the sole administrator for this tenant.
            if (!rejection && refund.status === 'pending' && refund.paymentMethod !== 'STRIPE' && scope.role === 'admin')
                throw new AppError('A scoped manager must approve first so the tenant administrator can independently attest the payout.',409);
            if (!rejection) await this.checkPayable(order, refund, session);
            const changed = refund.status === 'pending';
            if (changed) {
                refund.status = rejection ? 'rejected' : 'approved';
                refund.approvedBy = new Types.ObjectId(scope.userId);
                refund.approvedAt = new Date();
                refund.failureReason = rejection;
                if (!rejection) refund.operationKey = 'refund:' + refund._id;
                await refund.save({session});
            } else if (refund.status !== 'approved' || !refund.operationKey) {
                throw new AppError('Prior refund decision requires reconciliation.',409);
            }
            return {refund,order,changed};
        });
        const {refund,order,changed} = decision;
        if (rejection && changed) await this.notify(order.user, refund, 'rejected');
        if (refund.status !== 'approved' || refund.paymentMethod !== 'STRIPE') return;
        if (!order.stripePaymentIntentId || !refund.operationKey) throw new AppError('Payment evidence required.',409);
        if (!refund.stripeRefundId && Date.now() - Number(refund.approvedAt) >= 23*3600000)
            throw new AppError('Provider operation must be reconciled before retry.',409);
        const params = { payment_intent:order.stripePaymentIntentId,amount:minor(refund.amount), metadata:{ refundId:String(refund._id) } };
        // Stripe can accept a request even if the response is lost. Keep the approved claim on uncertainty.
        const result = refund.stripeRefundId ? await stripe.refunds.retrieve(refund.stripeRefundId) :
            await stripe.refunds.create(params,{idempotencyKey:refund.operationKey});
        if (result.amount !== params.amount || result.currency.toUpperCase() !== refund.currency ||
            result.payment_intent !== params.payment_intent || result.metadata?.refundId !== String(refund._id))
            throw new AppError('Provider refund evidence differs from the local claim.',409);
        const succeeded = result.status === 'succeeded';
        const failed = result.status === 'failed' || result.status === 'canceled';
        const settled = await Refund.updateOne({_id:refund._id,orderId:order._id,branchId:order.branchId,status:'approved',
            operationKey:refund.operationKey}, { $set:{ stripeRefundId:result.id,
                ...(succeeded && {status:'processed',processedAt:new Date()}), ...(failed && {status:'failed',failureReason:'Provider reported failure'}) } });
        if (succeeded && settled.modifiedCount) await this.notify(order.user,refund,'processed');
    }

    private static async checkPayable(order: IOrder, refund: IRefund, session: ClientSession) {
        const pricing = order.customerPricing ?? order;
        if (!order.isPaid || order.paymentStatus !== 'paid' || order.paymentMethod !== refund.paymentMethod ||
            (pricing.currency ?? 'PKR') !== refund.currency || !Number.isFinite(refund.amount) || refund.amount <= 0 ||
            await this.balance(order._id,session) > minor(pricing.totalAmount))
            throw new AppError('Refund balance requires reconciliation.',409);
    }

    static async settleManual(scope: AuthorizationScope, id: string, input: SettlementInput) {
        if (scope.role !== 'admin') throw new AppError('Tenant administrator required.', 403);
        const {identity, ...proof} = readProof(input);
        const evidenceId = createHash('sha256').update(JSON.stringify([scope.restaurantId, input.kind, identity])).digest('hex');
        const result = await runTransactionWithRetry(async session => {
            const refund = await Refund.findOne({_id:id, ...workforceBranchFilter(scope)})
                .select('+manualEvidenceId').session(session).orFail(missing);
            const order = await Order.findOneAndUpdate({...parent(scope), _id:refund.orderId, branchId:refund.branchId,
                user:refund.userId ?? null}, {$inc:{__v:1}}, {new:true, session}).orFail(missing);
            if (refund.approvedBy?.equals(scope.userId)) throw new AppError('An administrator other than the approver must attest payment.',403);
            const method = input.kind === 'bank_reference' ? 'BANK' : 'COD';
            if (refund.paymentMethod !== method || order.paymentMethod !== method) throw new AppError('Evidence must match the manual payment method.',409);
            if (refund.status === 'processed' && refund.manualEvidenceId === evidenceId) {
                const same = await ManualRefundEvidence.exists({_id:evidenceId, refundId:refund._id, orderId:order._id,
                    restaurantId:scope.restaurantId, branchId:refund.branchId, attestedBy:scope.userId}).session(session);
                if (same) return;
            }
            if (refund.status !== 'approved' || !refund.approvedBy || !refund.approvedAt || refund.operationKey !== 'refund:' + refund._id)
                throw new AppError('An attributable, approved manual refund is required.',409);
            await this.checkPayable(order, refund, session);
            const now = new Date();
            try {
                await ManualRefundEvidence.create([{_id:evidenceId, refundId:refund._id, orderId:order._id,
                    restaurantId:scope.restaurantId, branchId:refund.branchId, attestedBy:scope.userId,
                    attestedAt:now, kind:input.kind, ...proof}], {session});
            } catch (error) {
                if (error instanceof Error && 'code' in error && error.code === 11000)
                    throw new AppError('This payment evidence is already attached to a refund.',409);
                throw error;
            }
            refund.manualEvidenceId = evidenceId;
            refund.processedAt = now;
            refund.status = 'processed';
            await refund.save({session});
            return {customer:order.user, refund};
        });
        if (result) await this.notify(result.customer,result.refund,'processed');
    }

    static async manualEvidence(scope: AuthorizationScope, id: string) {
        if (scope.role !== 'admin') throw new AppError('Tenant administrator required.',403);
        const row = (await this.read(scope,{id,page:1,limit:1,includeEvidenceKey:true})).records[0];
        if (!row?.hasManualEvidence || row.status !== 'processed') throw missing();
        const evidence = await ManualRefundEvidence.findOne({_id:row.manualEvidenceId, refundId:id,
            orderId:row.orderId._id, restaurantId:scope.restaurantId, branchId:row.branchId}).select('+receipt').orFail(missing);
        return {kind:evidence.kind, attestedAt:evidence.attestedAt, attestedBy:evidence.attestedBy,
            bankReference:evidence.bankReference, receiptType:evidence.receiptType, receipt:evidence.receipt?.toString('base64')};
    }

    private static async notify(customer: Types.ObjectId | undefined, refund: IRefund, outcome: string) {
        if (!customer) return;
        try {
            const buyer = await User.findOne({_id:customer,status:'Active',verify_email:true}).select('email').lean();
            if (!buyer?.email) return;
            await sendEmail({ to:buyer.email, subject:'Refund ' + outcome, html:'<p>Your refund of ' + refund.currency + ' ' + refund.amount + ' was ' + outcome + '.</p>' });
        } catch { console.warn('[Refund] Customer notification failed', String(refund._id)); }
    }
}
