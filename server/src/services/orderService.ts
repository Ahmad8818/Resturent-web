import mongoose from 'mongoose';
import OrderModel from '../models/Order';
import MenuItemModel from '../models/MenuItem';
import UserModel from '../models/User';
import AppError from '../utils/AppError';
import { PaymentStrategy } from './payment/paymentStrategy';

export default class OrderService {
    /**
     * Creates an order inside an ACID Transaction.
     * SECURE: Derives restaurant from items and calculates total from DB prices.
     * SUPPORTS: Guest checkout for dine-in orders (userId optional)
     */
    static async createBulletproofOrder(payload: {
        userId?: string;  // Optional for guest dine-in orders
        orderCode: string; 
        items: Array<{ menuItemId: string; quantity: number }>;
        deliveryAddress: any;
        paymentMethod: 'COD' | 'STRIPE' | 'BANK';
        orderType: 'online' | 'dinein' | 'takeaway';
        tableNumber?: string;
        customerName?: string;
        phone?: string;
        specialInstructions?: string;
        receiptBuffer?: Buffer;
    }) {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            // 1. FETCH ALL ITEMS (LOCK PRICES & EXTRACT RESTAURANT)
            const itemIds = payload.items.map(i => i.menuItemId);
            const menuItems = await MenuItemModel.find({
                _id: { $in: itemIds },
                isAvailable: true
            }).session(session);

            if (menuItems.length !== payload.items.length) {
                throw new AppError('One or more items are unavailable or invalid.', 400);
            }

            // 2. DERIVE RESTAURANT ID & CROSS-CHECK
            const restaurantId = menuItems[0].restaurant;

            if (!restaurantId) {
                throw new AppError('Data Integrity Error: Menu item is missing a restaurant reference. Please run the migration script (src/scripts/migrateItems.ts) to fix existing data.', 500);
            }

            const isSingleRestaurant = menuItems.every(
                item => item.restaurant && item.restaurant.toString() === restaurantId.toString()
            );

            if (!isSingleRestaurant) {
                throw new AppError('Cross-restaurant orders are not allowed. Please order from one restaurant at a time.', 400);
            }

            // 3. SECURE CALCULATIONS (Trust DB, not Frontend)
            const validatedItems = payload.items.map(cartItem => {
                const menuItem = menuItems.find(m => m._id.toString() === cartItem.menuItemId)!;
                return {
                    menuItem: menuItem._id,
                    name: menuItem.name,
                    image: menuItem.image?.url || '',
                    quantity: cartItem.quantity,
                    price: menuItem.price,
                    spiceLevel: (cartItem as any).spiceLevel || 'Normal',
                    addons: (cartItem as any).addons || [],
                };
            });

            const subTotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
            const tax = parseFloat((subTotal * 0.15).toFixed(2)); // Unified 15% tax
            const deliveryFee = payload.orderType === 'online' ? 3.00 : 0.00; // Unified $3 or free logic
            const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

            // 4. CREATE ORDER RECORD
            // For guest dine-in orders, userId will be undefined/null
            const [order] = await OrderModel.create(
                [
                    {
                        user: payload.userId || undefined,  // Optional for guest checkout
                        restaurant: restaurantId,
                        orderCode: payload.orderCode,
                        items: validatedItems,
                        orderType: payload.orderType,
                        tableNumber: payload.tableNumber,
                        customerName: payload.customerName,
                        phone: payload.phone,
                        deliveryAddress: payload.deliveryAddress,
                        paymentMethod: payload.paymentMethod,
                        subTotal,
                        tax,
                        deliveryFee,
                        totalAmount,
                        paymentStatus: 'pending',
                        orderStatus: 'pending',
                        specialInstructions: payload.specialInstructions,
                        expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 min expiry
                    },
                ],
                { session }
            );

            // 5. UPDATE USER ORDER HISTORY (only if user is authenticated)
            if (payload.userId) {
                await UserModel.findByIdAndUpdate(
                    payload.userId,
                    { $push: { order_history: order._id } },
                    { session }
                );
            }

            // 6. PROCESS PAYMENT VIA STRATEGY
            const paymentResponse = await PaymentStrategy.processPayment(
                order,
                session,
                { receiptBuffer: payload.receiptBuffer }
            );

            await session.commitTransaction();
            return paymentResponse;

        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }

    /**
     * Strict State Machine for Order Transitions with Tenant Isolation
     */
    static async updateOrderStatus(orderId: string, restaurant: string, newStatus: string) {
        const validTransitions: Record<string, string[]> = {
            'pending': ['accepted', 'preparing', 'cancelled'],
            'accepted': ['preparing', 'cancelled'],
            'preparing': ['ready', 'cancelled'],
            'ready': ['out_for_delivery', 'delivered'],
            'out_for_delivery': ['delivered'],
            'delivered': [],
            'cancelled': []
        };

        const currentOrder = await OrderModel.findOne({ _id: orderId, restaurant });

        if (!currentOrder) {
            throw new AppError('Order not found or access denied for this restaurant.', 404);
        }

        const allowedNextStates = validTransitions[currentOrder.orderStatus];

        if (!allowedNextStates || !allowedNextStates.includes(newStatus)) {
            throw new AppError(
                `Invalid transition: Cannot move order from '${currentOrder.orderStatus}' to '${newStatus}'.`,
                400
            );
        }

        currentOrder.orderStatus = newStatus as any;
        await currentOrder.save();

        return currentOrder;
    }

    /**
     * Phase 4.5: Manual Bank Transfer Verification
     */
    static async verifyBankTransfer(orderId: string, restaurant: string, isApproved: boolean) {
        const order = await OrderModel.findOne({ _id: orderId, restaurant, paymentMethod: 'BANK' });

        if (!order) throw new AppError('Bank order not found.', 404);

        if (isApproved) {
            order.paymentStatus = 'paid';
            order.isPaid = true;
            order.paidAt = new Date();
        } else {
            order.paymentStatus = 'failed';
            order.orderStatus = 'cancelled';
        }

        await order.save();
        return order;
    }

    /**
     * Phase 6: Auto-cancel Expired Unpaid Orders
     */
    static async cancelExpiredOrders() {
        const result = await OrderModel.updateMany(
            {
                paymentStatus: 'pending',
                paymentMethod: { $in: ['STRIPE', 'BANK'] },
                expiresAt: { $lt: new Date() },
                orderStatus: { $ne: 'cancelled' }
            },
            {
                $set: {
                    orderStatus: 'cancelled',
                    paymentStatus: 'failed'
                }
            }
        );
        return result.modifiedCount;
    }
}
