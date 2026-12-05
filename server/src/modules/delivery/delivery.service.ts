import { randomInt } from 'node:crypto';
import { ClientSession, PipelineStage, Types } from 'mongoose';
import { z } from 'zod';
import Tracking from './delivery.model';
import Order from '../order/order.model';
import Branch from '../../models/Branch';
import User from '../../models/User';
import AppError from '../../utils/AppError';
import socketEvents from '../../websocket/socketEvents';
import { AuthorizationScope, workforceBranchFilter } from '../../utils/authorizationScope';
import { runTransactionWithRetry } from '../../utils/transaction';
import { sendEmail } from '../../utils/email';

const identifier = z.string().regex(/^[a-f\d]{24}$/i);
const point = z.object({latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180)});
export const trackingInput = z.object({orderId:identifier, driverId:identifier, pickupLocation:point,
    deliveryLocation:point.extend({address:z.string().trim().min(1).max(1000)})});
export const actionInput = z.discriminatedUnion('action',[
    point.extend({action:z.literal('location'),accuracy:z.number().nonnegative().optional()}),
    z.object({action:z.literal('pickup')}),
    z.object({action:z.literal('failed'),reason:z.string().trim().min(1).max(1000)}),
    z.object({action:z.literal('verify'),otp:z.string().regex(/^\d{6}$/),customerName:z.string().trim().min(1).max(100)}),
    z.object({action:z.literal('rate'),rating:z.number().int().min(1).max(5),feedback:z.string().max(1000).optional()}),
]);
const active = ['assigned','picked_up','in_transit','arrived'];
const missing = () => new AppError('Delivery not found.',404);
const asId = (value:string) => new Types.ObjectId(value);

export default class DeliveryService {
    static async create(scope:AuthorizationScope,input:z.infer<typeof trackingInput>) {
        const {order,tracking} = await runTransactionWithRetry(async session => {
            const order = await Order.findOne({_id:input.orderId,restaurantId:scope.restaurantId,...workforceBranchFilter(scope),
                orderType:'online',orderStatus:{$nin:['CANCELLED','COMPLETED','DELIVERED']}}).session(session).orFail(missing);
            const ownership = {restaurantId:order.restaurantId,branchId:order.branchId};
            const driver = await User.exists({_id:input.driverId,...ownership,role:'delivery',status:'Active'}).session(session);
            if (!driver) throw new AppError('Eligible driver not found.',404);
            if (await Tracking.exists({orderId:order._id}).session(session)) throw new AppError('Delivery already assigned.',409);
            const tracking = new Tracking({...input,orderId:order._id,branchId:order.branchId,customerUserId:order.user,
                otp:String(randomInt(100000,1000000)),status:'assigned'});
            const from = input.pickupLocation, to = input.deliveryLocation;
            tracking.estimatedDistance = tracking.calculateDistance(from.latitude,from.longitude,to.latitude,to.longitude);
            tracking.estimatedDuration = Math.ceil(tracking.estimatedDistance*2.5);
            tracking.estimatedArrival = new Date(Date.now()+60000*tracking.estimatedDuration);
            order.assignedTo = driver._id;
            await order.save({session});
            await tracking.save({session});
            return {order,tracking};
        });
        socketEvents.notifyDeliveryAssignment(String(order.branchId),input.driverId,{_id:order._id,orderCode:order.orderCode,
            customerName:order.customerName,phone:order.phone,deliveryAddress:order.deliveryAddress,
            estimatedDeliveryTime:tracking.estimatedDuration,totalAmount:(order.customerPricing ?? order).totalAmount,
            currency:(order.customerPricing ?? order).currency});
        const buyer = order.user && await User.findOne({_id:order.user,status:'Active',verify_email:true}).select('email').lean();
        if (buyer?.email) {
            try { await sendEmail({to:buyer.email,subject:'Delivery verification code',html:'<p>Your delivery code is '+tracking.otp+'.</p>'}); }
            catch { console.warn('[Delivery] Verification message undelivered',String(tracking._id)); }
        }
        return this.detail(scope,String(tracking._id));
    }

    private static pipeline(scope:AuthorizationScope, id?:string, onlyActive=false): PipelineStage[] {
        const customer = scope.role === 'user';
        if (!customer && !['admin','manager','delivery'].includes(scope.role)) throw new AppError('Delivery access denied.',403);
        const actor = asId(scope.userId);
        const audience = customer ? {customerUserId:actor} : {
            branchId:{$in:workforceBranchFilter(scope).branchId.$in.map(asId)},...(scope.role==='delivery' && {driverId:actor})};
        return [
            {$match:{...audience,...(id && {_id:asId(id)}),...(onlyActive && {status:{$in:active}})}},
            {$lookup:{from:Order.collection.name,localField:'orderId',foreignField:'_id',let:{branch:'$branchId',buyer:'$customerUserId'},
                pipeline:[{$match:{...(customer ? {user:actor} : {restaurantId:asId(scope.restaurantId!)}),
                    $expr:{$and:[{$eq:['$branchId','$$branch']},{$eq:[{$ifNull:['$user',null]},{$ifNull:['$$buyer',null]}]}]}}},
                    {$project:{orderCode:1,totalAmount:{$ifNull:['$customerPricing.totalAmount','$totalAmount']},
                        currency:{$ifNull:['$customerPricing.currency','$currency']},restaurantId:1,branchId:1}}],
                as:'orderId'}},{$unwind:'$orderId'},
            {$lookup:{from:Branch.collection.name,localField:'branchId',foreignField:'_id',let:{tenant:'$orderId.restaurantId'},
                pipeline:[{$match:{$expr:{$eq:['$restaurantId','$$tenant']}}},{$project:{_id:1}}],as:'owningBranch'}},
            {$match:{'owningBranch.0':{$exists:true}}},
            {$project:{_id:1,'orderId._id':1,'orderId.orderCode':1,'orderId.totalAmount':1,'orderId.currency':1,branchId:1,status:1,currentLocation:1,
                estimatedArrival:1,estimatedDuration:1,estimatedDistance:1,pickedUpAt:1,deliveredAt:1,assignedAt:1,onTime:1,
                actualDuration:1,actualDistance:1,rating:1,feedback:1,deliveryLocation:1,pickupLocation:1,deliveryAttempts:1,deliveryFailureReason:1,
                ...(!customer && {driverId:1,locations:1})}},
        ];
    }

    static async detail(scope:AuthorizationScope,id:string) {
        const [row] = await Tracking.aggregate(this.pipeline(scope,id));
        if (!row) throw missing();
        return row;
    }

    static async list(scope:AuthorizationScope,page:number,limit:number,onlyActive=false) {
        const [result] = await Tracking.aggregate([...this.pipeline(scope,undefined,onlyActive),
            {$sort:{assignedAt:-1,_id:-1}},{$facet:{deliveries:[{$skip:(page-1)*limit},{$limit:limit}],count:[{$count:'total'}]}}]);
        const total = Number(result.count[0]?.total ?? 0);
        return {deliveries:result.deliveries,pagination:{total,page,pages:Math.ceil(total/limit),limit}};
    }

    static async act(scope:AuthorizationScope,id:string,input:z.infer<typeof actionInput>) {
        const customer = input.action === 'verify' || input.action === 'rate';
        if (scope.role !== (customer?'user':'delivery')) throw new AppError('Delivery access denied.',403);
        const {order,tracking} = await runTransactionWithRetry(async (session:ClientSession) => {
            const audience = customer ? {customerUserId:scope.userId} : {...workforceBranchFilter(scope),driverId:scope.userId};
            const tracking = await Tracking.findOne({_id:id,...audience}).select(input.action==='verify'?'+otp':'-otp').session(session).orFail(missing);
            const branch = await Branch.findOne({_id:tracking.branchId,...(!customer && {restaurantId:scope.restaurantId})}).session(session).orFail(missing);
            const order = await Order.findOne({_id:tracking.orderId,branchId:branch._id,restaurantId:branch.restaurantId,
                user:tracking.customerUserId ?? null}).session(session).orFail(missing);
            if (input.action === 'rate') {
                if (tracking.status !== 'delivered') throw new AppError('Completed delivery required.',409);
                tracking.rating=input.rating; tracking.feedback=input.feedback;
            } else {
                if (!active.includes(tracking.status) || ['CANCELLED','COMPLETED'].includes(order.orderStatus)) throw new AppError('Delivery is closed.',409);
                if (input.action === 'verify') {
                    if (!tracking.pickedUpAt) throw new AppError('Pickup required.',409);
                    if (!await tracking.verifyOTP(input.otp,input.customerName)) throw new AppError('Invalid delivery code.',400);
                    order.orderStatus='DELIVERED'; order.deliveredAt=tracking.deliveredAt;
                    order.statusHistory.push({status:'DELIVERED',time:new Date()});
                    await order.save({session});
                } else if (input.action === 'pickup') {
                    if (tracking.status !== 'assigned') throw new AppError('Delivery already collected.',409);
                    tracking.status='picked_up'; tracking.pickedUpAt=new Date();
                } else if (input.action === 'failed') {
                    tracking.status='failed'; tracking.deliveryFailureReason=input.reason;
                    tracking.deliveryAttempts++; tracking.lastAttemptAt=new Date();
                } else {
                    await tracking.updateLocation(input.latitude,input.longitude,input.accuracy);
                }
            }
            await tracking.save({session});
            return {order,tracking};
        });
        if (order.user && input.action === 'location') socketEvents.broadcastDriverLocation(String(order.user),
            {lat:input.latitude,lng:input.longitude,eta:Math.max(0,Math.round((+tracking.estimatedArrival-Date.now())/60000))});
        if (order.user && (input.action==='verify' || input.action==='pickup')) socketEvents.broadcastOrderStatusChange(
            String(order._id),String(order.branchId),String(order.user),input.action==='verify'?'DELIVERED':'OUT_FOR_DELIVERY',{orderCode:order.orderCode});
        if (input.action==='failed') socketEvents.notifyPaymentFailed(String(order.branchId),{_id:order._id,orderCode:order.orderCode},input.reason);
        return {status:tracking.status,rating:tracking.rating,feedback:tracking.feedback,deliveredAt:tracking.deliveredAt,
            pickedUpAt:tracking.pickedUpAt,verifiedBy:tracking.verifiedBy,currentLocation:tracking.currentLocation,
            eta:Math.max(0,Math.round((+tracking.estimatedArrival-Date.now())/60000)),attempts:tracking.deliveryAttempts,reason:tracking.deliveryFailureReason};
    }

    static async stats(scope:AuthorizationScope) {
        const today = new Date(); today.setHours(0,0,0,0);
        const [stats] = await Tracking.aggregate([...this.pipeline(scope),{$match:{assignedAt:{$gte:today}}},
            {$group:{_id:null,totalDeliveries:{$sum:1},completedDeliveries:{$sum:{$cond:[{$eq:['$status','delivered']},1,0]}},
                failedDeliveries:{$sum:{$cond:[{$eq:['$status','failed']},1,0]}},onTimeDeliveries:{$sum:{$cond:[{$and:[{$eq:['$status','delivered']},'$onTime']},1,0]}},
                averageDistance:{$avg:'$actualDistance'},averageDuration:{$avg:'$actualDuration'}}}]);
        return stats ?? {totalDeliveries:0,completedDeliveries:0,failedDeliveries:0,onTimeDeliveries:0};
    }
}
