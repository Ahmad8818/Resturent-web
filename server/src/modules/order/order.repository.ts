import { ClientSession, FilterQuery, Types } from 'mongoose';
import { receiptPrices, type CheckoutPricing } from '../../domain/order/order.calculator';
import { AuthorizationScope, workforceBranchFilter } from '../../utils/authorizationScope';
import User from '../../models/User';
import OrderModel from './order.model';
import type { IOrder, OrderStatus } from './order.model';

// ─── Lean types ───────────────────────────────────────────────────────────────
// Re-export so callers never import from the model directly.
export type { IOrder };

// ─── Input shapes accepted by the repository ─────────────────────────────────
export interface CreateOrderData {
    _id?: Types.ObjectId;
    guestTokenHash?: string;
    currency?: string;
    customerPricing?: CheckoutPricing;
    taxRate?: number;
    user?: string;
    restaurantId: string;
    branchId: string;
    orderCode: string;
    items: IOrder['items'];
    orderType: IOrder['orderType'];
    tableNumber?: string;
    customerName?: string;
    email?: string;
    phone?: string;
    deliveryAddress: IOrder['deliveryAddress'];
    paymentMethod: IOrder['paymentMethod'];
    subTotal: number;
    tax: number;
    deliveryFee: number;
    totalAmount: number;
    specialInstructions?: string;
    expiresAt: Date;
    paymentStatus?: IOrder['paymentStatus'];
    statusHistory?: IOrder['statusHistory'];
    waiterFlow?: IOrder['waiterFlow'];
}

export interface PaginatedResult<T> {
    items: T[];
    total: number;
    totalPages: number;
    currentPage: number;
}

// ─── OrderRepository ──────────────────────────────────────────────────────────

export class OrderRepository {
    static workforceAccess(scope: AuthorizationScope): FilterQuery<IOrder> {
        const branches = workforceBranchFilter(scope).branchId.$in.map(id => new Types.ObjectId(id));
        const actor = new Types.ObjectId(scope.userId);
        const ownership = { restaurantId: new Types.ObjectId(scope.restaurantId), branchId: { $in: branches } };
        if (scope.role === 'chef' || scope.role === 'kitchen') return { ...ownership, 'chefAssignment.chefId':actor, 'chefAssignment.rejected':{$ne:true} };
        if (scope.role === 'waiter') return { ...ownership, createdBy:actor };
        if (scope.role === 'delivery') return { ...ownership, assignedTo:actor };
        return ['admin','manager'].includes(scope.role) ? ownership : { ...ownership,user:actor };
    }


    /** Persist a new order document inside an optional session. */
    static async create(
        data: CreateOrderData,
        session?: ClientSession,
    ): Promise<IOrder> {
        const [order] = await OrderModel.create(
            [
                {
                    _id: data._id, guestTokenHash: data.guestTokenHash, currency: data.currency, customerPricing: data.customerPricing, taxRate: data.taxRate,
                    user: data.user ?? undefined,
                    restaurantId: data.restaurantId,
                    branchId: data.branchId,
                    orderCode: data.orderCode,
                    items: data.items,
                    orderType: data.orderType,
                    tableNumber: data.tableNumber,
                    customerName: data.customerName,
                    email: data.email,
                    phone: data.phone,
                    deliveryAddress: data.deliveryAddress,
                    paymentMethod: data.paymentMethod,
                    subTotal: data.subTotal,
                    tax: data.tax,
                    deliveryFee: data.deliveryFee,
                    totalAmount: data.totalAmount,
                    paymentStatus: 'pending',
                    orderStatus: 'CREATED',
                    statusHistory: data.statusHistory ?? [],
                    specialInstructions: data.specialInstructions,
                    expiresAt: data.expiresAt,
                    waiterFlow: data.waiterFlow,
                },
            ],
            { session: session ?? undefined },
        );
        return order;
    }

    /** Find a single order by its Mongoose _id, scoped to a branch. */
    static async findByIdAndBranch(
        orderId: string,
        branchId: string,
        session?: ClientSession,
    ): Promise<IOrder | null> {
        const q = OrderModel.findOne({ _id: orderId, branchId: branchId });
        if (session) q.session(session);
        return q.exec();
    }

    /** Find one order by arbitrary filter. */
    static async findOne(
        filter: FilterQuery<IOrder>,
        session?: ClientSession,
    ): Promise<IOrder | null> {
        const q = OrderModel.findOne(filter);
        if (session) q.session(session);
        return q.exec();
    }

    static readonly receiptFields = '_id orderCode orderStatus orderType branchId tableNumber createdAt updatedAt paymentStatus paymentMethod isPaid currency taxRate subTotal tax deliveryFee totalAmount items.menuItem items.dealId items.isDeal items.name items.image items.price items.quantity items.spiceLevel items.addons';

    static async readReceipt(identifier: string, access: FilterQuery<IOrder>, statusOnly = false) {
        const target = Types.ObjectId.isValid(identifier) ? { $or: [{ _id: identifier }, { orderCode: identifier }] } : { orderCode: identifier };
        const order = await OrderModel.findOne({ $and: [access, target] }).select(statusOnly
            ? '_id orderCode orderStatus paymentStatus isPaid updatedAt' : this.receiptFields + ' customerPricing').lean();
        return order && receiptPrices(order);
    }

    /** Paginated list of orders for a specific user. */
    static async findByUser(
        userId: string,
        page: number,
        limit: number,
        branchId?: string,
    ) {
        const offset = (page - 1) * limit;
        const filter: FilterQuery<IOrder> = { user: userId };
        if (branchId && branchId !== 'all') {
            filter.branchId = branchId;
        }

        const [total, rawItems] = await Promise.all([
            OrderModel.countDocuments(filter),
            OrderModel.find(filter).select(this.receiptFields + ' customerPricing')
                .sort({ createdAt: -1 })
                .skip(offset)
                .limit(limit)
                .lean()
                .exec(),
        ]);
        const items = rawItems.map(order => receiptPrices(order));

        return { items, total, totalPages: Math.ceil(total / limit), currentPage: page };
    }

    /** Paginated + searchable list (admin). */
    static async findAll(page: number, limit: number, search: string, customFilter: FilterQuery<IOrder>) {
        const filter = search ? { ...customFilter, orderCode: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } } : customFilter;
        const [total, rows] = await Promise.all([
            OrderModel.countDocuments(filter),
            OrderModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
        ]);
        const targets = rows.flatMap(row => [
            { role:'user', _id:row.user ?? null },
            { restaurantId:row.restaurantId,branchId:row.branchId,
                _id:{ $in:[row.user,row.chefAssignment?.chefId,row.waiterFlow?.createdBy,row.waiterFlow?.servedBy,row.assignedTo].filter(Boolean) } },
        ]);
        const people = targets.length ? await User.find({$or:targets})
            .select('name email phone role restaurantId branchId onDuty activeOrdersCount maxCapacity').lean() : [];
        const byId = new Map(people.map(user => [String(user._id),user]));
        const items = rows.map(row => {
            function member(id?:Types.ObjectId) {
                const user = id && byId.get(String(id));
                return user && user.restaurantId?.equals(row.restaurantId) && user.branchId?.equals(row.branchId) ? user : undefined;
            }
            const buyer = row.user && byId.get(String(row.user));
            const account = buyer?.role === 'user' ? buyer : member(row.user);
            const chef = member(row.chefAssignment?.chefId);
            const creator = member(row.waiterFlow?.createdBy) ?? (row.user?.equals(row.waiterFlow?.createdBy) ? account : undefined);
            const server = member(row.waiterFlow?.servedBy);
            return { ...row, user:account && {_id:account._id,name:account.name,email:account.email,phone:account.phone},
                assignedTo:member(row.assignedTo)?._id,
                chefAssignment:row.chefAssignment && { ...row.chefAssignment, chefId:chef && ['chef','kitchen'].includes(chef.role)
                    ? {_id:chef._id,name:chef.name,onDuty:chef.onDuty,activeOrdersCount:chef.activeOrdersCount,maxCapacity:chef.maxCapacity} : null },
                waiterFlow:row.waiterFlow && { ...row.waiterFlow, createdBy:creator && {_id:creator._id,name:creator.name},
                    servedBy:server && {_id:server._id,name:server.name} } };
        });
        return { items,total,totalPages:Math.ceil(total/limit),currentPage:page };
    }

    /** Find expired, unpaid orders that haven't yet been cancelled. */
    static async findExpired(
        statusIn: OrderStatus[],
    ): Promise<IOrder[]> {
        const raw = await OrderModel.find({
            paymentStatus: 'pending',
            paymentMethod: { $in: ['STRIPE', 'BANK'] },
            expiresAt: { $lt: new Date() },
            orderStatus: { $in: statusIn },
        }).lean().exec();
        return raw as unknown as IOrder[];
    }

    /** Bulk-cancel matching expired orders. Returns count of cancelled docs. */
    static async bulkCancelExpired(): Promise<number> {
        const result = await OrderModel.updateMany(
            {
                paymentStatus: 'pending',
                paymentMethod: { $in: ['STRIPE', 'BANK'] },
                expiresAt: { $lt: new Date() },
                orderStatus: { $ne: 'CANCELLED' },
            },
            { $set: { orderStatus: 'CANCELLED', paymentStatus: 'failed' } },
        );
        return result.modifiedCount;
    }

    /** Save changes to an existing order document. */
    static async save(
        order: IOrder,
        session?: ClientSession,
    ): Promise<IOrder> {
        return order.save({ session });
    }

    /** Revenue aggregation for admin dashboard, scoped by branch if needed. */
    static async aggregateMonthlySales(filter: FilterQuery<IOrder> = {}) {
        return OrderModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                    },
                    totalRevenue: { $sum: '$totalAmount' },
                    totalOrders: { $sum: 1 },
                    avgOrderValue: { $avg: '$totalAmount' },
                },
            },
            { $sort: { '_id.year': -1, '_id.month': -1 } },
            { $limit: 12 },
        ]);
    }

    /** Total paid revenue, scoped by branch if needed. */
    static async aggregateTotalRevenue(filter: FilterQuery<IOrder> = {}): Promise<number> {
        const [result] = await OrderModel.aggregate([
            { $match: { ...filter, paymentStatus: 'paid' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]);
        return result?.total ?? 0;
    }
}
