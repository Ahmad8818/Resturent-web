import { ClientSession, Types } from 'mongoose';
import User from '../models/User';
import Order, { IOrder } from '../modules/order/order.model';
import AppError from '../utils/AppError';
import { AuthorizationScope, workforceBranchFilter } from '../utils/authorizationScope';
import { runTransactionWithRetry } from '../utils/transaction';

type Action = 'accept' | 'prepare' | 'ready' | 'reject';
const kitchen = { role:{ $in:['chef','kitchen'] }, status:'Active' };
const scopeFor = (order:IOrder) => ({ restaurantId:order.restaurantId, branchId:order.branchId });

export class ChefService {
    private static async claim(order:IOrder, session:ClientSession, id?:string) {
        return User.findOneAndUpdate({ ...scopeFor(order), ...kitchen, ...(id && {_id:id}),
            onDuty:true, isAvailable:true, $expr:{ $lt:['$activeOrdersCount','$maxCapacity'] } },
            [{ $set:{ activeOrdersCount:{$add:['$activeOrdersCount',1]} } },
                { $set:{ isAvailable:{$lt:['$activeOrdersCount','$maxCapacity']} } }],
            { session,new:true,sort:{activeOrdersCount:1,_id:1} }).orFail(() => new AppError('No eligible chef with capacity.',409));
    }

    static async release(order:IOrder, session:ClientSession) {
        const assignment = order.chefAssignment;
        if (!assignment?.chefId || !(assignment.capacityHeld ?? Boolean(assignment.acceptedAt && !assignment.rejected))) return;
        // A corrupt historical assignment cannot mutate a foreign employee.
        await User.updateOne({ _id:assignment.chefId,...scopeFor(order),role:kitchen.role, activeOrdersCount:{$gt:0} },
            [{ $set:{activeOrdersCount:{$subtract:['$activeOrdersCount',1]}} },
             { $set:{isAvailable:{$lt:['$activeOrdersCount','$maxCapacity']}} }], {session});
        assignment.capacityHeld = false;
    }

    static async assignChef(orderId:string, scope:AuthorizationScope, chefId?:string) {
        return runTransactionWithRetry(async session => {
            const order = await Order.findOne({ _id:orderId, restaurantId:scope.restaurantId,...workforceBranchFilter(scope) })
                .session(session).orFail(() => new AppError('Order not found.',404));
            if (!['CREATED','CONFIRMED','PREPARING'].includes(order.orderStatus)) throw new AppError('Order is no longer assignable.',409);
            const old = order.chefAssignment;
            if (old?.chefId && !old.rejected && (!chefId || old.chefId.equals(chefId)) &&
                await User.exists({_id:old.chefId,...scopeFor(order),...kitchen,onDuty:true}).session(session)) return order;
            await this.release(order,session);
            const chef = await this.claim(order,session,chefId);
            order.chefAssignment = {chefId:chef._id,assignedAt:new Date(),capacityHeld:true};
            if (!order.assignedTo || old?.chefId?.equals(order.assignedTo)) order.assignedTo = chef._id;
            order.statusHistory.push({status:order.orderStatus,time:new Date(),updatedBy:new Types.ObjectId(scope.userId)});
            return order.save({session});
        });
    }

    static async act(orderId:string, scope:AuthorizationScope, action:Action) {
        return runTransactionWithRetry(async session => {
            const order = await Order.findOne({ _id:orderId,restaurantId:scope.restaurantId,...workforceBranchFilter(scope),
                'chefAssignment.chefId':scope.userId,'chefAssignment.rejected':{$ne:true} }).session(session)
                .orFail(() => new AppError('Assigned order not found.',404));
            const assignment = order.chefAssignment!;
            const now = new Date();
            if (action === 'accept') {
                if (!['CONFIRMED','PREPARING'].includes(order.orderStatus)) throw new AppError('Order is not ready for acceptance.',409);
                if (assignment.acceptedAt) return order;
                if (!assignment.capacityHeld) await this.claim(order,session,scope.userId);
                assignment.capacityHeld = true;
                assignment.acceptedAt = now;
            } else if (action === 'prepare') {
                if (!assignment.acceptedAt || !['CONFIRMED','PREPARING'].includes(order.orderStatus)) throw new AppError('Accepted order required.',409);
                if (assignment.startedPreparingAt) return order;
                assignment.startedPreparingAt = now;
                order.orderStatus = 'PREPARING';
            } else if (action === 'ready') {
                if (assignment.readyAt && order.orderStatus === 'READY') return order;
                if (order.orderStatus !== 'PREPARING' || !assignment.acceptedAt) throw new AppError('Accepted preparing order required.',409);
                assignment.readyAt = now;
                order.orderStatus = 'READY';
                await this.release(order,session);
            } else {
                if (!['CREATED','CONFIRMED','PREPARING'].includes(order.orderStatus)) throw new AppError('Order cannot be rejected.',409);
                await this.release(order,session);
                assignment.rejected = true;
                if (order.assignedTo?.equals(assignment.chefId)) order.assignedTo = undefined;
            }
            order.statusHistory.push({status:action === 'reject' ? 'REJECTED_BY_CHEF' : order.orderStatus,time:now,updatedBy:assignment.chefId});
            return order.save({session});
        });
    }
}
