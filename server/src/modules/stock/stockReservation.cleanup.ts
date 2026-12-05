import Order from '../order/order.model';
import Reservation from './stockReservation.model';
import Branch from '../../models/Branch';
import { OrderOrchestrator } from '../order/order.orchestrator';
import { runTransactionWithRetry } from '../../utils/transaction';

export async function cleanupBranch(restaurantId: string, branchId: string): Promise<number> {
    if (!await Branch.exists({ _id: branchId, restaurantId })) return 0;
    const scope = { restaurantId, branchId };
    const now = new Date();
    const expired = await Reservation.distinct('orderId', { branchId, status: 'RESERVED', expiresAt: { $lte: now } });
    const pending = { ...scope, paymentStatus: 'pending', isPaid: { $ne: true },
        orderStatus: { $in: ['CREATED','CONFIRMED','PREPARING','READY','OUT_FOR_DELIVERY'] } };
    const candidates = await Order.find({ ...pending, $or: [
        { _id: { $in: expired } }, { paymentMethod: { $in: ['BANK','STRIPE'] }, expiresAt: { $lte: now } },
    ] }).select('_id').lean();
    let count = 0;
    for (const candidate of candidates) {
        const cancelled = await runTransactionWithRetry(async session => {
            const order = await Order.findOne({ ...pending, _id: candidate._id }).session(session);
            if (!order) return false;
            const reservation = await Reservation.findOne({ orderId: order._id, branchId }).session(session);
            const expiredHold = reservation?.status === 'RESERVED' && reservation.expiresAt <= now;
            const expiredPayment = order.paymentMethod !== 'COD' && order.expiresAt && order.expiresAt <= now;
            if (!expiredHold && !expiredPayment) return false;
            order.paymentStatus = 'failed';
            await OrderOrchestrator.handleOrderCancelled(order, session);
            return true;
        });
        if (cancelled) count++;
    }
    return count;
}

// Only the internal scheduler enumerates restaurants. HTTP callers supply verified branch membership.
export async function runReservationCleanup() {
    let cancelled = 0;
    let failedBranches = 0;
    for await (const branch of Branch.find().select('restaurantId').lean().cursor()) {
        try { cancelled += await cleanupBranch(String(branch.restaurantId), String(branch._id)); }
        catch {
            failedBranches++;
            console.error('[ReservationCleanup] Branch cleanup deferred', String(branch._id));
        }
    }
    return { cancelled, failedBranches };
}
export const runSystemRecovery = runReservationCleanup;
export const startReservationCleanupJob = () => {
    let active = false;
    const run = async () => {
        if (active) return;
        active = true;
        try { await runReservationCleanup(); }
        catch { console.error('[ReservationCleanup] Cleanup scan failed'); }
        finally { active = false; }
    };
    void run();
    setInterval(run, Number(process.env.STOCK_CLEANUP_INTERVAL_MS) || 30000).unref();
};
export default startReservationCleanupJob;
