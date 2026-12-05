import { createHash, randomUUID } from 'node:crypto';
import OrderModel from './order.model';
import Settings from '../settings/settings.model';
import Idempotency from '../../models/Idempotency';
import Table from '../../models/Table';
import Booking from '../../models/TableBooking';
export const digest = (input: string | Buffer) => createHash('sha256').update(input).digest('hex');
import { AuthorizationScope, workforceBranchFilter } from '../../utils/authorizationScope';
import mongoose from 'mongoose';
import AppError from '../../utils/AppError';
import { PaymentStrategy } from '../../services/payment/paymentStrategy';
import { StockService } from '../stock/stock.service';
import LoyaltyService from '../loyalty/loyalty.service';
import { OrderOrchestrator } from './order.orchestrator';
import AuditLogModel from '../../models/AuditLog';
import { isValidObjectId } from '../../utils/mongoose';
import { canRoleTransition } from '../../middleware/rbac.middleware';
import { runTransactionWithRetry } from '../../utils/transaction';

// Repositories
import { OrderRepository } from './order.repository';
import { MenuRepository } from '../product/product.repository';
import { UserRepository } from '../../repositories/user.repository';
import { ChefService } from '../../services/kitchenService';
import BranchModel from '../../models/Branch';

// Domain
import { calculateOrderTotals, priceWithRate } from '../../domain/order/order.calculator';
import { currencyRateSchema } from '../settings/settings.schema';
import { canTransition } from '../../domain/order/order.state-machine';
import { generateUniqueOrderId } from '../../utils/orderIdGenerator';

// Types
import type { IOrder } from './order.model';
import type { OrderStatus } from '../../domain/order/order.state-machine';
import { IUser } from '../../models/User';
import { DealPricingService } from '../deal/dealPricing.service';
import { DealService } from '../deal/deal.service';

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface CreateOrderInput {
    restaurantId?: string;
    requestKey?: string;
    guestTokenHash?: string;
    expectedTotal?: number;
    expectedCurrency?: string;
    userObject?: IUser; // Full user object if authenticated
    userId?: string; // Legacy support or guest
    orderCode?: string;
    branchId: string;
    items: Array<{
        menuItemId: string;
        quantity: number;
        spiceLevel?: string;
        addons?: string[];
        isDeal?: boolean;
        dealId?: string;
    }>;
    deliveryAddress: {
        street?: string;
        city?: string;
        state?: string;
        zipCode?: string;
    };
    paymentMethod: 'COD' | 'STRIPE' | 'BANK';
    orderType: 'online' | 'dinein' | 'takeaway';
    tableNumber?: string;
    customerName?: string;
    email?: string;
    phone?: string;
    specialInstructions?: string;
    receiptBuffer?: Buffer;
}

export interface UpdateOrderStatusInput {
    orderId: string;
    scope: AuthorizationScope;
    userObject: IUser;
    newStatus: OrderStatus;
}

export interface VerifyBankTransferInput {
    restaurantId: string;
    orderId: string;
    branchId: string;
    isApproved: boolean;
}

export interface GetUserOrdersInput {
    userId: string;
    page: number;
    limit: number;
    branchId?: string;
}

export interface GetAllOrdersInput {
    page: number;
    limit: number;
    search: string;
}

// ─── OrderService ─────────────────────────────────────────────────────────────

export default class OrderService {

    // ── Private helpers ────────────────────────────────────────────────────────

    /**
     * Cancels an order and rolls back inventory inside a dedicated transaction.
     * Extracted to avoid repeating the session-management boilerplate.
     */
    private static async _cancelWithRollback(
        order: IOrder,
        patchFn: (o: IOrder) => void,
    ): Promise<void> {
        const session = await mongoose.startSession();
        session.startTransaction();
        try {
            await StockService.restoreStockForOrder(order, session);
            patchFn(order);
            await OrderRepository.save(order);
            await session.commitTransaction();
        } catch (err) {
            await session.abortTransaction();
            throw err;
        } finally {
            session.endSession();
        }
    }

    private static async buildValidatedOrderItems(
        items: Array<{ menuItemId: string; quantity: number; spiceLevel?: string; addons?: string[]; isDeal?: boolean; dealId?: string }>,
        branchId: string
    ) {
        const branch = await BranchModel.findById(branchId).select('restaurantId');
        if (!branch) throw new AppError('Branch not found.', 404);

        const expandedItems = await DealPricingService.expandDealItems(
            items.map(item => ({
                menuItemId: item.isDeal ? (item.dealId || item.menuItemId) : item.menuItemId,
                quantity: item.quantity,
                isDeal: !!item.isDeal,
                price: undefined,
            })),
            branchId
        );

        const productIds = expandedItems
            .filter(item => !item.isDeal)
            .map(item => item.menuItemId);
        const menuItems = productIds.length > 0
            ? await MenuRepository.findAvailableByIdsAndBranch(productIds, branchId, branch.restaurantId)
            : [];
        const menuItemMap = new Map(menuItems.map(item => [item._id.toString(), item]));

        const validatedItems = expandedItems.map(expandedItem => {
            if (expandedItem.isDeal) {
                return {
                    menuItem: new mongoose.Types.ObjectId(expandedItem.menuItemId),
                    name: expandedItem.name,
                    image: expandedItem.image || '',
                    quantity: expandedItem.quantity,
                    price: expandedItem.price,
                    spiceLevel: 'Normal',
                    addons: [],
                    isDeal: true,
                    dealUnitCost: expandedItem.dealUnitCost,
                    dealId: expandedItem.dealId ? new mongoose.Types.ObjectId(expandedItem.dealId) : undefined,
                };
            }

            const product = menuItemMap.get(expandedItem.menuItemId);
            if (!product) {
                throw new AppError('This product is currently out of stock or unavailable at the selected branch.', 409, 'OUT_OF_STOCK');
            }
            if (product.maxAvailable < expandedItem.quantity) {
                throw new AppError('There is not enough stock to fulfill this quantity.', 409, 'OUT_OF_STOCK');
            }

            return {
                menuItem: product._id,
                name: expandedItem.name,
                image: expandedItem.image || product.image?.url || '',
                quantity: expandedItem.quantity,
                price: expandedItem.price || product.price,
                spiceLevel: 'Normal',
                addons: [],
            };
        });

        return validatedItems;
    }

    static async validateCartItems(
        items: Array<{ menuItemId: string; quantity: number; isDeal?: boolean; dealId?: string }>,
        branchId: string
    ): Promise<void> {
        const validatedItems = await this.buildValidatedOrderItems(items, branchId);
        await StockService.validateStockAvailability(validatedItems, branchId);
    }

    static async quote(items: CreateOrderInput['items'], branchId: string, orderType: CreateOrderInput['orderType'], session?: mongoose.ClientSession) {
        const branch = await BranchModel.findOne({ _id: branchId, isActive: true }).select('restaurantId name').session(session ?? null).lean();
        if (!branch) throw new AppError('Branch unavailable.', 404);
        const settings = await Settings.findOne({ restaurantId: branch.restaurantId }).select('taxRate currency checkoutRates').session(session ?? null).lean();
        const currency = (settings?.currency ?? 'PKR').toUpperCase();
        const saved = settings?.checkoutRates?.find(r => r.currency === currency);
        if (currency !== 'PKR' && !saved) throw new AppError('Checkout currency needs administrator pricing terms.', 409);
        const taxRate = settings?.taxRate ?? 0;
        const lines = await this.buildValidatedOrderItems(items, branchId);
        if (saved) {
            const { effectiveAt, ...rate } = saved;
            const terms = currencyRateSchema.safeParse(rate);
            if (!terms.success || !(effectiveAt instanceof Date) || !Number.isFinite(effectiveAt.getTime()))
                throw new AppError('Checkout pricing terms require administrator review.', 409);
            const { snapshot, base, baseUnitPrices } = priceWithRate(lines, orderType, taxRate, { ...terms.data, effectiveAt });
            const { subTotal, tax, deliveryFee, totalAmount } = snapshot;
            return { branch, lines: lines.map((line, i) => ({ ...line, price: baseUnitPrices[i] })),
                amounts: {subTotal, tax, deliveryFee, totalAmount}, base, snapshot, currency, taxRate };
        }
        const amounts = calculateOrderTotals(lines, orderType, taxRate);
        return { branch, lines, amounts, base: amounts, snapshot: undefined, currency, taxRate };
    }

    static async createBulletproofOrder(input: CreateOrderInput) {
        if (input.paymentMethod === 'BANK') throw new AppError('Bank transfer is unavailable for new orders. Choose cash or card.', 400);
        const scope = { restaurantId: input.restaurantId, branchId: input.branchId };
        const userId = input.userObject?._id.toString() ?? input.userId;
        const key = 'checkout:v2:' + digest(JSON.stringify([scope.restaurantId, scope.branchId, userId ?? input.guestTokenHash, input.requestKey ?? randomUUID()]));
        const fingerprint = digest(JSON.stringify([input.items, input.orderType, input.paymentMethod, input.tableNumber,
            input.customerName, input.phone, input.email, input.deliveryAddress, input.specialInstructions,
            input.expectedTotal, input.receiptBuffer && digest(input.receiptBuffer)]));
        const lookup = { key, ...scope };
        const orderId = new mongoose.Types.ObjectId();
        const claim = async () => runTransactionWithRetry(async session => {
            const attempt = await Idempotency.findOneAndUpdate(lookup, { $setOnInsert: {
                ...lookup, fingerprint, orderId, state: 'claimed',
            } }, { upsert: true, new: true, session });
            if (attempt.fingerprint !== fingerprint) throw new AppError('Checkout key already used with different details.', 409);
            if (!attempt.orderId?.equals(orderId) || await OrderModel.exists({ _id: orderId, ...scope }).session(session)) return attempt;
            const quote = await this.quote(input.items, input.branchId, input.orderType, session);
            if (String(quote.branch.restaurantId) !== input.restaurantId) throw new AppError('Storefront changed.', 409);
            if ((input.expectedCurrency ?? 'PKR') !== quote.currency)
                throw new AppError('Checkout currency changed. Refresh the quote.', 409);
            if ((quote.currency !== 'PKR' || input.expectedTotal !== undefined) && input.expectedTotal !== quote.amounts.totalAmount)
                throw new AppError('Checkout price changed. Refresh the quote.', 409);
            await this.seatTable(input, session);
            const orderCode = await generateUniqueOrderId(quote.branch.name, input.branchId);
            const order = await OrderRepository.create({ _id: orderId, restaurantId: input.restaurantId!, branchId: input.branchId,
                orderCode, user: userId, items: quote.lines, orderType: input.orderType, tableNumber: input.tableNumber,
                customerName: input.customerName, email: input.email, phone: input.phone, deliveryAddress: input.deliveryAddress,
                paymentMethod: input.paymentMethod, ...quote.base, currency: 'PKR', customerPricing: quote.snapshot, taxRate: quote.taxRate,
                guestTokenHash: userId ? undefined : input.guestTokenHash, specialInstructions: input.specialInstructions,
                expiresAt: new Date(Date.now() + (input.paymentMethod === 'STRIPE' ? 60 : 30) * 60 * 1000), statusHistory: [{ status:'CREATED', time:new Date() }],
                waiterFlow: { createdBy: input.userObject?._id } }, session);
            if (input.userObject && input.userObject.role !== 'user') order.createdBy = input.userObject._id;
            if (userId) await UserRepository.pushOrderHistory(userId, order._id, session);
            await OrderOrchestrator.handleOrderCreation(order, session);
            return attempt;
        });
        if (!input.restaurantId || !input.branchId || (!userId && !input.guestTokenHash)) throw new AppError('Checkout ownership required.', 400);
        let attempt;
        try { attempt = await claim(); }
        catch (err) {
            // A concurrent upsert can report duplicate key after the winning transaction commits.
            if (!(err instanceof mongoose.mongo.MongoServerError) || err.code !== 11000 || !await Idempotency.exists(lookup)) throw err;
            attempt = await claim();
        }
        const order = await OrderModel.findOne({ _id: attempt.orderId, ...scope });
        if (!order) throw new AppError('Checkout requires reconciliation.', 409);
        // An existing attempt reuses its saved order without requesting a new quote.
        if ((input.expectedCurrency ?? 'PKR') !== (order.customerPricing?.currency ?? order.currency ?? 'PKR'))
            throw new AppError('Checkout currency differs from the saved order.', 409);
        if (order.orderStatus === 'CANCELLED' || (order.paymentMethod === 'STRIPE' && !order.isPaid && order.expiresAt && order.expiresAt <= new Date()))
            throw new AppError('Checkout expired.', 409);
        if (attempt.state === 'completed' || order.isPaid) {
            const url = attempt.responsePayload?.checkoutUrl;
            return { order, checkoutUrl: !order.isPaid && typeof url === 'string' ? url : undefined, replay: true };
        }
        const result = await PaymentStrategy.processPayment(order, { receiptBuffer: input.receiptBuffer });
        if (result.providerSessionId) {
            await OrderModel.updateOne({ _id: order._id, ...scope, $or: [{stripeCheckoutSessionId:null},{stripeCheckoutSessionId:result.providerSessionId}] },
                { $set: { stripeCheckoutSessionId: result.providerSessionId } }).orFail();
        }
        const first = await Idempotency.updateOne({ ...lookup, state: 'claimed' }, { $set: { state:'completed',
            providerSessionId: result.providerSessionId, responsePayload: { checkoutUrl: result.checkoutUrl } } });
        return { order, checkoutUrl: result.checkoutUrl, replay: !first.modifiedCount };
    }

    private static async seatTable(input: CreateOrderInput, session: mongoose.ClientSession) {
        if (input.orderType !== 'dinein' || !input.tableNumber) return;
        const scope = { restaurantId: input.restaurantId, branchId: input.branchId };
        const table = await Table.findOneAndUpdate({ branchId:input.branchId, isActive:true, tableNumber: Number(input.tableNumber) }, { $inc:{ __v:1 } }, { session });
        if (!table) throw new AppError('Table unavailable.', 404);
        if (await OrderModel.exists({ ...scope, orderType:'dinein', tableNumber:new RegExp('^0*' + Number(input.tableNumber) + '$'),
            orderStatus:{ $in:['CREATED','CONFIRMED','PREPARING','READY','SERVED'] } }).session(session)) throw new AppError('Table has an active order.', 409);
        const now = new Date(), day = new Date(now); day.setHours(0,0,0,0);
        const end = new Date(day); end.setDate(end.getDate()+1);
        const bookings = await Booking.find({ branchId:input.branchId, table:table._id, date:{$gte:day,$lt:end}, status:{$in:['pending','confirmed','seated']} }).session(session);
        const current = bookings.find(b => {
            const start = new Date(b.date), [h,m] = b.time.split(':').map(Number); start.setHours(h,m,0,0);
            return +now >= +start-900000 && +now <= +start+((b.duration || 60)+15)*60000;
        });
        if (current) {
            const actor = input.userObject;
            const guestOwnsBooking = actor && current.user?.equals(actor._id);
            const canSeat = actor && ['admin','manager','waiter'].includes(actor.role);
            if (!guestOwnsBooking && !canSeat) throw new AppError('Table reserved. Ask floor staff to confirm seating.',409);
            if (current.status !== 'seated') { current.status='seated'; await current.save({session}); }
        }
    }

    // ── Read Operations ────────────────────────────────────────────────────────

    static async getUserOrders(input: GetUserOrdersInput) {
        const result = await OrderRepository.findByUser(
            input.userId,
            input.page,
            input.limit,
            input.branchId,
        );
        return {
            orders: result.items,
            total: result.total,
            totalPages: result.totalPages,
            currentPage: result.currentPage,
        };
    }

    static async getAllOrders(input: GetAllOrdersInput & { scope: AuthorizationScope }) {
        const { scope, page, limit, search } = input;
        const filter = OrderRepository.workforceAccess(scope);
        const result = await OrderRepository.findAll(page, limit, search, filter);
        return {
            orders: result.items,
            total: result.total,
            totalPages: result.totalPages,
            currentPage: result.currentPage,
        };
    }

    static async getOrderStats(scope: AuthorizationScope) {
        const filter = OrderRepository.workforceAccess(scope);
        const [monthlySales, totalRevenue] = await Promise.all([
            OrderRepository.aggregateMonthlySales(filter),
            OrderRepository.aggregateTotalRevenue(filter),
        ]);
        return { monthlySales, totalRevenue };
    }

    // ── State Transitions ──────────────────────────────────────────────────────

    /**
     * Advances an order's status through the strict lifecycle state machine.
     *
     * - Tenant isolation: order must belong to `branchId`.
     * - Domain enforces allowed transitions (no skipping).
     * - Cancellation triggers stock rollback.
     */
   


    static async updateOrderStatus(input: UpdateOrderStatusInput): Promise<IOrder> {
        const { orderId, userObject, newStatus } = input;
        const filter = { ...OrderRepository.workforceAccess(input.scope), ...(isValidObjectId(orderId) ? { _id:orderId } : { orderCode:orderId }) };
        if (!canRoleTransition(userObject.role,newStatus)) throw new AppError('Role cannot perform this transition.',403);
        return runTransactionWithRetry(async session => {
            const order = await OrderRepository.findOne(filter,session);
            if (!order) throw new AppError('Order not found.',404);
            const previous = order.orderStatus;
            const allowed = canTransition(previous,newStatus,order.orderType);
            if (!allowed.allowed) throw new AppError(allowed.reason ?? 'Invalid transition.',409);
            if (newStatus !== 'CANCELLED' && order.paymentMethod !== 'COD' && !order.isPaid)
                throw new AppError('Payment confirmation required.',409);
            const at = new Date();
            if (newStatus === 'CANCELLED') {
                await OrderOrchestrator.handleOrderCancelled(order,session);
            } else {
                if (newStatus === 'CONFIRMED') {
                    await StockService.confirmStock(order,session);
                    await DealService.recordDealUsage(order,session);
                }
                if (newStatus === 'PREPARING') order.startedAt = at;
                if (newStatus === 'READY') order.readyAt = at;
                if (newStatus === 'DELIVERED' || (newStatus === 'COMPLETED' && order.orderType === 'online')) order.deliveredAt = at;
                if (['READY','SERVED','PICKED_UP','DELIVERED','COMPLETED'].includes(newStatus)) await ChefService.release(order,session);
                if (newStatus === 'COMPLETED' && !order.isPaid) {
                    order.paymentStatus = 'paid';
                    order.isPaid = true;
                    order.paidAt = at;
                    await AuditLogModel.create([{ action:'PAYMENT_SUCCESSFUL', performedBy:userObject._id,restaurantId:order.restaurantId,
                        branch:order.branchId,resourceType:'PAYMENT',resourceId:order._id,details:{paymentMethod:order.paymentMethod} }],{session});
                }
                order.orderStatus = newStatus;
                order.statusHistory.push({status:newStatus,time:at,updatedBy:userObject._id});
                await order.save({session});
                if (newStatus === 'COMPLETED' && order.user) {
                    await LoyaltyService.addPointsFromOrder({ restaurantId: String(order.restaurantId),
                        branchId: String(order.branchId), userId: String(order.user) }, String(order._id), session);
                }
            }
            await AuditLogModel.create([{ action:'ORDER_STATUS_UPDATED',performedBy:userObject._id,restaurantId:order.restaurantId,
                branch:order.branchId,resourceType:'ORDER',resourceId:order._id,details:{oldValue:previous,newValue:newStatus} }],{session});
            return order;
        });
    }
    /**
     * Approves or rejects a manual bank transfer.
     * Hardened: Deducts stock ONLY on approval.
     */
    static async verifyBankTransfer(input: VerifyBankTransferInput): Promise<IOrder> {
        const { orderId, branchId, restaurantId, isApproved } = input;
        if (!branchId || !restaurantId) throw new AppError('Select a concrete branch for bank verification.', 400);
        const idFilter = isValidObjectId(orderId) ? { _id: orderId } : { orderCode: orderId };
        return runTransactionWithRetry(async session => {
            const order = await OrderRepository.findOne({ ...idFilter, branchId, restaurantId, paymentMethod: 'BANK' }, session);
            if (!order) throw new AppError('Bank order not found.', 404);
            if (order.paymentStatus === 'paid' && isApproved || order.orderStatus === 'CANCELLED' && !isApproved) return order;
            if (order.paymentStatus !== 'pending' || order.orderStatus === 'CANCELLED') throw new AppError('Bank decision already recorded.', 409);
            if (isApproved) return OrderOrchestrator.handlePaymentSuccess(order, session);
            order.paymentStatus = 'failed';
            return OrderOrchestrator.handleOrderCancelled(order, session);
        });
    }

    static async cancelExpiredOrders(scope: AuthorizationScope): Promise<number> {
        const branches = workforceBranchFilter(scope).branchId.$in;
        const { cleanupBranch } = await import('../stock/stockReservation.cleanup');
        let count = 0;
        for (const branch of branches) count += await cleanupBranch(scope.restaurantId!, branch);
        return count;
    }

    /**
     * Marks a dine-in order as SERVED by a waiter.
     */
    static async serveOrder(orderId: string, scope: AuthorizationScope): Promise<IOrder> {
        return runTransactionWithRetry(async session => {
            const order = await OrderRepository.findOne({ _id:orderId,restaurantId:scope.restaurantId,
                ...workforceBranchFilter(scope),orderType:'dinein' },session);
            if (!order) throw new AppError('Dine-in order not found.',404);
            if (order.orderStatus !== 'READY' || order.waiterFlow?.servedBy) throw new AppError('Order is not ready for service.',409);
            const actor = new mongoose.Types.ObjectId(scope.userId);
            order.orderStatus = 'SERVED';
            order.waiterFlow = { ...order.waiterFlow,servedBy:actor,servedAt:new Date() };
            order.statusHistory.push({status:'SERVED',time:new Date(),updatedBy:actor});
            await ChefService.release(order,session);
            return order.save({session});
        });
    }
}
