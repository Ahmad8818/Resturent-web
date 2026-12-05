import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import { authenticatedSession, AuthorizationScope, buildAuthorizationScope } from '../utils/authorizationScope';

class SocketManager {
    private io: Server;

    constructor(httpServer: HTTPServer) {
        this.io = new Server(httpServer, {
            cors: {
                origin: [
                    process.env.CLIENT_URL || process.env.FRONTEND_URL || 'http://localhost:5173',
                    process.env.ADMIN_URL || 'http://localhost:5174',
                ],
                credentials: true,
            },
            pingInterval: 25000,
            pingTimeout: 60000,
            transports: ['websocket', 'polling'],
        });

        this.setupMiddleware();
        this.setupEventHandlers();
    }

    private async identity(socket: Socket) {
        const { token, branchId, restaurantId } = socket.handshake.auth;
        if (typeof token !== 'string') throw new Error('Authentication required');
        const { user, tokenPayload } = await authenticatedSession(token);
        if (typeof tokenPayload.exp !== 'number') throw new Error('Session expiry required');
        const scope = await buildAuthorizationScope({ query: {}, cookies: {}, body: { branchId, restaurantId }, headers: {} }, user, true);
        const branches = scope.mode === 'customer' ? [] : scope.selectedBranchId ? [scope.selectedBranchId] : scope.allowedBranchIds;
        const rooms = new Set(['user_' + scope.userId]);
        if (scope.restaurantId) rooms.add('tenant_' + scope.restaurantId);
        for (const branch of branches) {
            rooms.add('branch_' + branch);
            if (scope.role === 'kitchen' || scope.role === 'chef') rooms.add('kitchen_' + branch);
            if (scope.role === 'delivery' || scope.role === 'waiter') rooms.add(scope.role + '_' + branch);
            if (scope.role === 'admin' || scope.role === 'manager') rooms.add('admin_' + branch);
        }
        return { scope, rooms, expires: tokenPayload.exp * 1000 };
    }

    private setupMiddleware() {
        this.io.use(async (socket, next) => {
            try {
                const { scope, rooms, expires } = await this.identity(socket);
                socket.data.scope = scope;
                socket.data.rooms = [...rooms];
                socket.data.expires = expires;
                next();
            } catch { next(new Error('Session or branch unavailable')); }
        });
    }

    private setupEventHandlers() {
        this.io.on('connection', socket => {
            const scope: AuthorizationScope = socket.data.scope;
            void socket.join(socket.data.rooms);
            const expiry = setTimeout(() => socket.disconnect(true), Math.max(0, socket.data.expires - Date.now()));
            expiry.unref();
            socket.once('disconnect', () => clearTimeout(expiry));
            socket.emit('connected', { message: 'Connected to order management system', userId: scope.userId,
                userRole: scope.role, restaurantId: scope.restaurantId, branchId: scope.selectedBranchId, timestamp: new Date() });
            socket.on('ping', () => socket.emit('pong'));
        });
    }

    // Recheck each recipient immediately before delivery. A reassignment or logout can occur after handshake.
    private async send(room: string, event: string, payload: unknown, additionalRoom?: string) {
        const candidates = this.io.sockets.adapter.rooms.get(room);
        if (!candidates) return;
        await Promise.all([...candidates].map(async id => {
            const socket = this.io.sockets.sockets.get(id);
            if (!socket) return;
            try {
                const { rooms, scope, expires } = await this.identity(socket);
                const original: AuthorizationScope = socket.data.scope;
                if (expires <= Date.now() || !rooms.has(room) || original.role !== scope.role
                    || original.restaurantId !== scope.restaurantId || original.selectedBranchId !== scope.selectedBranchId) {
                    socket.disconnect(true);
                    return;
                }
                if (socket.connected && (!additionalRoom || rooms.has(additionalRoom))) socket.emit(event, payload);
            } catch { socket.disconnect(true); }
        }));
    }

    async notifyUser(userId: string, event: string, payload: unknown, branchId?: string) {
        return this.send('user_' + userId, event, payload, branchId ? 'branch_' + branchId : undefined);
    }

    /**
     * ═══════════════════════════════════════════════════════════════════
     * ORDER NOTIFICATIONS
     * ═══════════════════════════════════════════════════════════════════
     */

    /**
     * Broadcast new order to kitchen staff
     */
    broadcastNewOrder(branchId: string, orderData: any) {
        void this.send(`kitchen_${branchId}`, 'order:new', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            items: orderData.items,
            priority: orderData.priority,
            orderType: orderData.orderType,
            specialInstructions: orderData.specialInstructions,
            createdAt: new Date(),
        });

        // Also notify admin/manager
        void this.send(`admin_${branchId}`, 'order:created', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            orderType: orderData.orderType,
            totalAmount: (orderData.customerPricing ?? orderData).totalAmount,
            currency: (orderData.customerPricing ?? orderData).currency,
            status: orderData.orderStatus,
        });
    }

    /**
     * Broadcast order status change to relevant parties
     */
    broadcastOrderStatusChange(
        orderId: string,
        branchId: string,
        userId: string | undefined,
        status: string,
        statusChangeData: any
    ) {
        const eventData = {
            orderId,
            status,
            timestamp: new Date(),
            ...statusChangeData,
        };

        // Send to customer
        if (userId) {
            void this.send(`user_${userId}`, 'order:status_changed', eventData);
        }

        // Send to kitchen
        if (['PREPARING', 'READY'].includes(status)) {
            void this.send(`kitchen_${branchId}`, 'order:status_changed', eventData);
        }

        // Send to waiter (dine-in orders)
        if (['READY', 'SERVED'].includes(status)) {
            void this.send(`waiter_${branchId}`, 'order:status_changed', eventData);
        }

        // Send to delivery driver
        if (['OUT_FOR_DELIVERY', 'DELIVERED'].includes(status)) {
            void this.send(`delivery_${branchId}`, 'order:status_changed', eventData);
        }

        // Send to admin/manager
        void this.send(`admin_${branchId}`, 'order:status_changed', eventData);
    }

    /**
     * Notify customer of order ready for pickup (takeaway/online)
     */
    notifyOrderReady(orderId: string, userId: string, orderCode: string) {
        void this.send(`user_${userId}`, 'order:ready_for_pickup', {
            orderId,
            orderCode,
            message: `Your order ${orderCode} is ready for pickup!`,
            timestamp: new Date(),
        });
    }

    /**
     * ═══════════════════════════════════════════════════════════════════
     * KITCHEN NOTIFICATIONS
     * ═══════════════════════════════════════════════════════════════════
     */

    /**
     * Notify kitchen of new chef assignment
     */
    notifyChefAssignment(branchId: string, chefId: string, orderData: any) {
        void this.send(`user_${chefId}`, 'chef:order_assigned', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            items: orderData.items,
            priority: orderData.priority,
            specialInstructions: orderData.specialInstructions,
            timestamp: new Date(),
        }, 'kitchen_' + branchId);

        // Also notify kitchen display
        void this.send(`kitchen_${branchId}`, 'kitchen:order_assigned', {
            orderId: orderData._id,
            chefId,
            timestamp: new Date(),
        });
    }

    /**
     * Notify kitchen staff of urgent order
     */
    alertUrgentOrder(branchId: string, orderCode: string, itemCount: number) {
        void this.send(`kitchen_${branchId}`, 'kitchen:urgent_alert', {
            orderCode,
            itemCount,
            message: `⚠️ URGENT ORDER: ${orderCode} (${itemCount} items)`,
            timestamp: new Date(),
        });
    }

    /**
     * ═══════════════════════════════════════════════════════════════════
     * DELIVERY NOTIFICATIONS
     * ═══════════════════════════════════════════════════════════════════
     */

    /**
     * Notify delivery driver of new assignment
     */
    notifyDeliveryAssignment(branchId: string, driverId: string, orderData: any) {
        void this.send(`user_${driverId}`, 'delivery:order_assigned', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            customerName: orderData.customerName,
            customerPhone: orderData.phone,
            deliveryAddress: orderData.deliveryAddress,
            estimatedDeliveryTime: 30, // minutes
            totalAmount: orderData.totalAmount,
            currency: orderData.currency,
            timestamp: new Date(),
        }, 'delivery_' + branchId);
    }

    /**
     * Broadcast driver location to customer (real-time tracking)
     */
    broadcastDriverLocation(userId: string, location: { lat: number; lng: number; eta: number }) {
        void this.send(`user_${userId}`, 'delivery:driver_location', {
            location,
            timestamp: new Date(),
        });
    }

    /**
     * ═══════════════════════════════════════════════════════════════════
     * ADMIN NOTIFICATIONS
     * ═══════════════════════════════════════════════════════════════════
     */

    /**
     * Notify admin/manager of payment received
     */
    notifyPaymentReceived(branchId: string, orderData: any) {
        void this.send(`admin_${branchId}`, 'admin:payment_received', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            amount: (orderData.customerPricing ?? orderData).totalAmount,
            currency: (orderData.customerPricing ?? orderData).currency,
            method: orderData.paymentMethod,
            status: orderData.paymentStatus,
            timestamp: new Date(),
        });
    }

    /**
     * Notify admin of low inventory
     */
    notifyLowInventory(branchId: string, inventoryData: any) {
        void this.send(`admin_${branchId}`, 'admin:low_inventory_alert', {
            itemName: inventoryData.name,
            currentQuantity: inventoryData.quantity,
            minThreshold: inventoryData.minThreshold,
            message: `⚠️ Low stock: ${inventoryData.name} (${inventoryData.quantity}/${inventoryData.minThreshold})`,
            timestamp: new Date(),
        });
    }

    /**
     * Notify admin of failed payment
     */
    notifyPaymentFailed(branchId: string, orderData: any, reason: string) {
        void this.send(`admin_${branchId}`, 'admin:payment_failed', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            amount: (orderData.customerPricing ?? orderData).totalAmount,
            currency: (orderData.customerPricing ?? orderData).currency,
            method: orderData.paymentMethod,
            reason,
            message: `❌ Payment failed for order ${orderData.orderCode}: ${reason}`,
            timestamp: new Date(),
        });
    }

    /**
     * ═══════════════════════════════════════════════════════════════════
     * UTILITY METHODS
     * ═══════════════════════════════════════════════════════════════════
     */

    /**
     * Get count of connected users
     */
    getConnectedUsersCount(): number {
        return this.io.sockets.sockets.size;
    }

    /**
     * Get count of users in a branch
     */
    getBranchUsersCount(branchId: string): number {
        return this.io.sockets.adapter.rooms.get('branch_' + branchId)?.size || 0;
    }

    /**
     * Check if user is online
     */
    isUserOnline(userId: string): boolean {
        return this.io.sockets.adapter.rooms.has('user_' + userId);
    }

    /**
     * Get Socket.io instance (for custom operations)
     */
    getIO(): Server {
        return this.io;
    }

    /**
     * ═══════════════════════════════════════════════════════════════════
     * REPORT & ANALYTICS NOTIFICATIONS
     * ═══════════════════════════════════════════════════════════════════
     */

    /**
     * Push a real-time fraud alert to admin dashboards
     */
    broadcastFraudAlert(branchId: string, alertData: any) {
        void this.send(`admin_${branchId}`, 'report:fraud_alert', {
            type: 'FRAUD_ALERT',
            severity: alertData.severity || 'HIGH',
            message: alertData.message,
            details: alertData.details,
            timestamp: new Date(),
        });
    }

    /**
     * Push real-time inventory alert to admin dashboards
     */
    broadcastInventoryAlert(branchId: string, alertData: any) {
        void this.send(`admin_${branchId}`, 'report:inventory_alert', {
            type: 'INVENTORY_ALERT',
            itemName: alertData.itemName,
            currentStock: alertData.currentStock,
            minThreshold: alertData.minThreshold,
            message: alertData.message,
            timestamp: new Date(),
        });
    }

    /**
     * Push a daily sales snapshot to all admin dashboards (end of day)
     */
    broadcastDailySalesSnapshot(branchId: string, snapshotData: any) {
        void this.send(`admin_${branchId}`, 'report:daily_snapshot', {
            type: 'DAILY_SALES_SNAPSHOT',
            totalRevenue: snapshotData.totalRevenue,
            totalOrders: snapshotData.totalOrders,
            topProduct: snapshotData.topProduct,
            timestamp: new Date(),
        });
    }

    /**
     * Push a report generation notification (email sent confirmation)
     */
    notifyReportGenerated(branchId: string, reportType: string, recipientCount: number) {
        void this.send(`admin_${branchId}`, 'report:generated', {
            type: 'REPORT_GENERATED',
            reportType,
            recipientCount,
            message: reportType + ' report has been emailed to ' + recipientCount + ' recipients',
            timestamp: new Date(),
        });
    }
}

export default SocketManager;
