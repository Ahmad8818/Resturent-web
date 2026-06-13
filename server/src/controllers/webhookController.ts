import { Request, Response } from 'express';
import mongoose from 'mongoose';
import stripe from '../config/stripe';
import OrderModel from '../modules/order/order.model';
import asyncHandler from '../utils/asyncHandler';
import { StockService } from '../modules/stock/stock.service';
import { OrderOrchestrator } from '../modules/order/order.orchestrator';
import { runTransactionWithRetry } from '../utils/transaction';

export const handleStripeWebhook = asyncHandler(async (req: Request, res: Response) => {
    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
        console.error('[Webhook] CRITICAL: STRIPE_WEBHOOK_SECRET is missing');
        return res.status(400).send('Webhook configuration missing');
    }

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
        console.error(`[Webhook] ERROR: Signature Verification Failed: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log(`[Webhook] Received event: ${event.type}`);

    try {
        switch (event.type) {
            case 'checkout.session.completed': {
                const sessionPayload = event.data.object as any;

                // 1. RE-FETCH SESSION FROM STRIPE (Security: Source of Truth)
                const session = await stripe.checkout.sessions.retrieve(sessionPayload.id, {
                    expand: ['payment_intent']
                });

                const {
                    orderCode,
                    branchId,
                    serializedItems,
                    userId,
                    orderType,
                    tableNumber,
                    customerName,
                    email,
                    phone,
                    street,
                    city,
                    state,
                    zipCode,
                    specialInstructions
                } = session.metadata || {};
                if (!orderCode || !branchId || !serializedItems) {
                    console.error('[Webhook] ERROR: Missing metadata (orderCode, branchId, serializedItems)');
                    return res.status(200).json({ received: true });
                }

                // Security/Idempotency check: does this orderCode already exist?
                const existingOrder = await OrderModel.findOne({ orderCode });
                if (existingOrder) {
                    console.log(`[Webhook] INFO: Order with code ${orderCode} already exists. Skipping.`);
                    return res.status(200).json({ received: true });
                }

                // Validate payment status
                if (session.payment_status !== 'paid') {
                    console.warn(`[Webhook] WARNING: Session for ${orderCode} is not paid. Status: ${session.payment_status}`);
                    return res.status(200).json({ received: true });
                }

                // 2. Parse serialized items back to structured objects:
                // format: menuItemId:quantity:spiceLevel:addonsJoinedWithPipe
                const itemsArray = serializedItems.split(',').map((serializedItem: string) => {
                    const [menuItemId, quantityStr, spiceLevel, addonsJoined] = serializedItem.split(':');
                    const quantity = parseInt(quantityStr, 10) || 1;
                    const addons = addonsJoined ? addonsJoined.split('|') : [];
                    return {
                        menuItemId,
                        quantity,
                        spiceLevel: spiceLevel || 'Normal',
                        addons
                    };
                });

                // Fetch menu items to lock actual price and name
                const { MenuRepository } = await import('../modules/product/product.repository');
                const menuItems = await MenuRepository.findByIds(itemsArray.map(i => i.menuItemId));
                const validatedItems = itemsArray.map(item => {
                    const mi = menuItems.find(m => m._id.toString() === item.menuItemId);
                    if (!mi) {
                        throw new Error(`Menu item ${item.menuItemId} not found during webhook order validation.`);
                    }
                    return {
                        menuItem: mi._id,
                        name: mi.name,
                        image: mi.image?.url ?? '',
                        quantity: item.quantity,
                        price: mi.price,
                        spiceLevel: item.spiceLevel,
                        addons: item.addons,
                    };
                });

                const { calculateOrderTotals } = await import('../domain/order/order.calculator');
                const totals = calculateOrderTotals(validatedItems, orderType as any);

                // 3. ATOMIC creation and stock reservation/deduction inside database transaction
                let order: any = null;
                try {
                    await runTransactionWithRetry(async (dbSession) => {
                        // Create the order in DB
                        const guestUserId = userId && mongoose.isValidObjectId(userId) ? userId : undefined;
                        const [newOrder] = await OrderModel.create(
                            [
                                {
                                    user: guestUserId,
                                    branchId: new mongoose.Types.ObjectId(branchId),
                                    orderCode,
                                    items: validatedItems,
                                    orderType: orderType,
                                    tableNumber: tableNumber || undefined,
                                    customerName: customerName || undefined,
                                    email: email || undefined,
                                    phone: phone || undefined,
                                    deliveryAddress: {
                                        street: street || undefined,
                                        city: city || undefined,
                                        state: state || undefined,
                                        zipCode: zipCode || undefined,
                                    },
                                    paymentMethod: 'STRIPE',
                                    subTotal: totals.subTotal,
                                    tax: totals.tax,
                                    deliveryFee: totals.deliveryFee,
                                    totalAmount: totals.totalAmount,
                                    paymentStatus: 'pending',
                                    orderStatus: 'CREATED',
                                    statusHistory: [{ status: 'CREATED', time: new Date() }],
                                    specialInstructions: specialInstructions || undefined,
                                    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
                                    waiterFlow: {
                                        createdBy: guestUserId,
                                    }
                                }
                            ],
                            { session: dbSession }
                        );

                        order = newOrder;

                        // Reserve stock atomically inside reservation collections
                        const reservationTTL = parseInt(process.env.STOCK_RESERVATION_TTL_MINUTES || '10', 10);
                        // Reserve stock needs to decrement availableQuantity and increment reservedQuantity.
                        // Since StockService.reserveStock doesn't use the db session internally, we execute it.
                        // However, we want to perform this atomically. Let's call StockService.reserveStock.
                        // Since it executes findOneAndUpdate, we must be careful: if we are in a transaction,
                        // mongoose findOneAndUpdate can run inside the session. Let's make sure it is correct.
                        // To keep it clean and robust, we invoke StockService.reserveStock.
                        await StockService.reserveStock(order, dbSession, reservationTTL);

                        // Then confirm the stock immediately
                        await OrderOrchestrator.handlePaymentSuccess(order, dbSession, {
                            stripePaymentIntentId: typeof session.payment_intent === 'string'
                                ? session.payment_intent
                                : (session.payment_intent as any)?.id,
                            stripeCheckoutSessionId: session.id
                        });
                    });

                    // Emit Socket.io event for new order created
                    try {
                        const socketEvents = (await import('../websocket/socketEvents')).default;
                        socketEvents.broadcastOrderCreated(branchId, order);
                    } catch (sockErr) {
                        console.error('[Webhook] Socket broadcast error:', sockErr);
                    }

                    console.log(`[Webhook] SUCCESS: Order ${orderCode} created and stock finalized.`);
                } catch (stockError: any) {
                    console.error(`[Webhook] CRITICAL: Stock confirmation / creation failed for ${orderCode} AFTER payment:`, stockError.message);

                    // AUTO-REFUND Logic
                    if (session.payment_intent) {
                        const piId = typeof session.payment_intent === 'string'
                            ? session.payment_intent
                            : (session.payment_intent as any).id;

                        await stripe.refunds.create({
                            payment_intent: piId,
                            reason: 'requested_by_customer',
                            metadata: { reason: 'Insufficient Ingredients or Reservation Expired', orderCode: orderCode || '' }
                        });
                        console.log(`[Webhook] REFUND TRIGGERED for ${orderCode} due to stock confirmation error.`);
                    }

                    // Cancel Order in database if it was created
                    if (order && order._id) {
                        try {
                            await runTransactionWithRetry(async (cancelSession) => {
                                const freshOrder = await OrderModel.findById(order._id).session(cancelSession);
                                if (freshOrder) {
                                    freshOrder.paymentStatus = 'failed';
                                    await OrderOrchestrator.handleOrderCancelled(freshOrder, cancelSession);
                                }
                            });
                        } catch (err: any) {
                            console.error('[Webhook] Failed to cancel order during refund rollback:', err.message);
                        }
                    }
                }
                break;
            }

            case 'checkout.session.expired': {
                const sessionPayload = event.data.object as any;
                const session = await stripe.checkout.sessions.retrieve(sessionPayload.id);
                const { orderCode } = session.metadata || {};
                console.log(`[Webhook] INFO: Stripe Session expired for orderCode ${orderCode || 'N/A'}. No order was created.`);
                break;
            }

            case 'payment_intent.payment_failed': {
                const intent = event.data.object as any;
                const orderCode = intent.metadata?.orderCode;
                console.log(`[Webhook] INFO: Payment failed for Stripe Intent for orderCode ${orderCode || 'N/A'}. No order was created.`);
                break;
            }

            default:
                console.log(`[Webhook] Unhandled event type: ${event.type}`);
        }
    } catch (err: any) {
        console.error(`[Webhook] UNHANDLED ERROR processing event ${event.type}:`, err.message);
        return res.status(500).send('Internal Server Error');
    }

    res.json({ received: true });
});
