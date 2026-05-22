import mongoose from 'mongoose';
import StockReservationModel from './stockReservation.model';
import { runTransactionWithRetry } from '../../utils/transaction';

export const runReservationCleanup = async (): Promise<void> => {
    try {
        // 1. Find all expired reservations that are still in 'RESERVED' status
        const expiredReservations = await StockReservationModel.find({
            status: 'RESERVED',
            expiresAt: { $lt: new Date() }
        });

        if (expiredReservations.length === 0) return;

        console.log(`[ReservationCleanup] Found ${expiredReservations.length} expired reservations. Cleaning up...`);

        // Dynamic imports to prevent circular dependencies at runtime
        const OrderModel = (await import('../order/order.model')).default;
        const OrderOrchestrator = (await import('../order/order.orchestrator')).OrderOrchestrator;
        const StockService = (await import('./stock.service')).StockService;

        for (const reservation of expiredReservations) {
            const orderId = reservation.orderId;
            const order = await OrderModel.findById(orderId);
            
            try {
                await runTransactionWithRetry(async (session) => {
                    if (order) {
                        // Clean cancellation and stock release via OrderOrchestrator
                        await OrderOrchestrator.handleOrderCancelled(order, session);
                        console.log(`[ReservationCleanup] Auto-cancelled order ${order.orderCode} due to stock reservation timeout.`);
                    } else {
                        // Edge case: order deleted or doesn't exist, release reservation directly
                        await StockService.releaseStockForOrderId(
                            reservation.orderId,
                            reservation.branchId.toString(),
                            null,
                            session
                        );
                        console.log(`[ReservationCleanup] Released orphan reservation: ${reservation._id}`);
                    }
                });
            } catch (err: any) {
                console.error(`[ReservationCleanup] Error processing expired reservation ${reservation._id}:`, err.message);
            }
        }
    } catch (error: any) {
        console.error('[ReservationCleanup] Critical error during reservation cleanup:', error.message);
    }
};

export const runSystemRecovery = async (): Promise<void> => {
    try {
        await runReservationCleanup();
        console.log('[SystemRecovery] Stock reservation recovery check completed successfully.');
    } catch (err: any) {
        console.error('[SystemRecovery] Critical recovery error:', err.message);
    }
};

export const startReservationCleanupJob = () => {
    // Run recovery immediately
    runSystemRecovery().catch(console.error);

    // Schedule cleanup every 30 seconds
    const intervalMs = parseInt(process.env.STOCK_CLEANUP_INTERVAL_MS || '30000', 10);
    setInterval(async () => {
        await runReservationCleanup();
    }, intervalMs);

    console.log(`[ReservationCleanup] TTL and cleanup job scheduled to run every ${intervalMs / 1000}s.`);
};
export default startReservationCleanupJob;
