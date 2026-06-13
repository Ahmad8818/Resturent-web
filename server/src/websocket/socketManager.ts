import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/generateToken';

export interface AuthenticatedSocket extends Socket {
    userId?: string;
    userRole?: string;
    branchId?: string;
}

class SocketManager {
    private io: Server;
    private connectedUsers: Map<string, AuthenticatedSocket> = new Map();
    private userSockets: Map<string, Set<string>> = new Map(); // userId -> socketIds
    private branchSockets: Map<string, Set<string>> = new Map(); // branchId -> socketIds

    constructor(httpServer: HTTPServer) {
        this.io = new Server(httpServer, {
            cors: {
                origin: [
                    process.env.CLIENT_URL || 'http://localhost:5173',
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

    /**
     * Middleware for authentication
     */
    private setupMiddleware() {
        this.io.use(async (socket: AuthenticatedSocket, next) => {
            try {
                const token = socket.handshake.auth.token;

                if (!token) {
                    return next(new Error('No authentication token provided'));
                }

                const decoded = verifyToken(token);
                if (!decoded) {
                    return next(new Error('Invalid or expired token'));
                }

                socket.userId = decoded._id;
                socket.userRole = decoded.role;
                socket.branchId = decoded.branchId;

                next();
            } catch (error: any) {
                next(new Error(`Authentication failed: ${error.message}`));
            }
        });
    }

    /**
     * Setup core event handlers
     */
    private setupEventHandlers() {
        this.io.on('connection', (socket: AuthenticatedSocket) => {
            const userId = socket.userId || socket.id;
            const branchId = socket.branchId || 'default';

            console.log(`[WS] User ${userId} connected (Role: ${socket.userRole})`);

            // Track connected users
            this.connectedUsers.set(socket.id, socket);

            // Track user sockets
            if (!this.userSockets.has(userId)) {
                this.userSockets.set(userId, new Set());
            }
            this.userSockets.get(userId)!.add(socket.id);

            // Track branch sockets
            if (!this.branchSockets.has(branchId)) {
                this.branchSockets.set(branchId, new Set());
            }
            this.branchSockets.get(branchId)!.add(socket.id);

            // Join rooms based on role
            socket.join(`user_${userId}`);
            socket.join(`branch_${branchId}`);

            if (socket.userRole === 'kitchen') {
                socket.join(`kitchen_${branchId}`);
            }
            if (socket.userRole === 'delivery') {
                socket.join(`delivery_${branchId}`);
            }
            if (socket.userRole === 'waiter') {
                socket.join(`waiter_${branchId}`);
            }
            if (['admin', 'manager'].includes(socket.userRole || '')) {
                socket.join(`admin_${branchId}`);
            }

            // Emit connection confirmation
            socket.emit('connected', {
                message: 'Connected to order management system',
                userId,
                userRole: socket.userRole,
                branchId,
                timestamp: new Date(),
            });

            // Handle disconnection
            socket.on('disconnect', () => {
                console.log(`[WS] User ${userId} disconnected`);
                this.connectedUsers.delete(socket.id);

                // Remove from user sockets
                const userSocketSet = this.userSockets.get(userId);
                if (userSocketSet) {
                    userSocketSet.delete(socket.id);
                    if (userSocketSet.size === 0) {
                        this.userSockets.delete(userId);
                    }
                }

                // Remove from branch sockets
                const branchSocketSet = this.branchSockets.get(branchId);
                if (branchSocketSet) {
                    branchSocketSet.delete(socket.id);
                    if (branchSocketSet.size === 0) {
                        this.branchSockets.delete(branchId);
                    }
                }
            });

            // Handle ping (keep-alive)
            socket.on('ping', () => {
                socket.emit('pong');
            });
        });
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
        this.io.to(`kitchen_${branchId}`).emit('order:new', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            items: orderData.items,
            priority: orderData.priority,
            orderType: orderData.orderType,
            specialInstructions: orderData.specialInstructions,
            createdAt: new Date(),
        });

        // Also notify admin/manager
        this.io.to(`admin_${branchId}`).emit('order:created', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            orderType: orderData.orderType,
            totalAmount: orderData.totalAmount,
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
            this.io.to(`user_${userId}`).emit('order:status_changed', eventData);
        }

        // Send to kitchen
        if (['PREPARING', 'READY'].includes(status)) {
            this.io.to(`kitchen_${branchId}`).emit('order:status_changed', eventData);
        }

        // Send to waiter (dine-in orders)
        if (['READY', 'SERVED'].includes(status)) {
            this.io.to(`waiter_${branchId}`).emit('order:status_changed', eventData);
        }

        // Send to delivery driver
        if (['OUT_FOR_DELIVERY', 'DELIVERED'].includes(status)) {
            this.io.to(`delivery_${branchId}`).emit('order:status_changed', eventData);
        }

        // Send to admin/manager
        this.io.to(`admin_${branchId}`).emit('order:status_changed', eventData);
    }

    /**
     * Notify customer of order ready for pickup (takeaway/online)
     */
    notifyOrderReady(orderId: string, userId: string, orderCode: string) {
        this.io.to(`user_${userId}`).emit('order:ready_for_pickup', {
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
        this.io.to(`user_${chefId}`).emit('chef:order_assigned', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            items: orderData.items,
            priority: orderData.priority,
            specialInstructions: orderData.specialInstructions,
            timestamp: new Date(),
        });

        // Also notify kitchen display
        this.io.to(`kitchen_${branchId}`).emit('kitchen:order_assigned', {
            orderId: orderData._id,
            chefId,
            timestamp: new Date(),
        });
    }

    /**
     * Notify kitchen staff of urgent order
     */
    alertUrgentOrder(branchId: string, orderCode: string, itemCount: number) {
        this.io.to(`kitchen_${branchId}`).emit('kitchen:urgent_alert', {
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
        this.io.to(`user_${driverId}`).emit('delivery:order_assigned', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            customerName: orderData.customerName,
            customerPhone: orderData.phone,
            deliveryAddress: orderData.deliveryAddress,
            estimatedDeliveryTime: 30, // minutes
            totalAmount: orderData.totalAmount,
            timestamp: new Date(),
        });
    }

    /**
     * Broadcast driver location to customer (real-time tracking)
     */
    broadcastDriverLocation(userId: string, location: { lat: number; lng: number; eta: number }) {
        this.io.to(`user_${userId}`).emit('delivery:driver_location', {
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
        this.io.to(`admin_${branchId}`).emit('admin:payment_received', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            amount: orderData.totalAmount,
            method: orderData.paymentMethod,
            status: orderData.paymentStatus,
            timestamp: new Date(),
        });
    }

    /**
     * Notify admin of low inventory
     */
    notifyLowInventory(branchId: string, inventoryData: any) {
        this.io.to(`admin_${branchId}`).emit('admin:low_inventory_alert', {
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
        this.io.to(`admin_${branchId}`).emit('admin:payment_failed', {
            orderId: orderData._id,
            orderCode: orderData.orderCode,
            amount: orderData.totalAmount,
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
        return this.connectedUsers.size;
    }

    /**
     * Get count of users in a branch
     */
    getBranchUsersCount(branchId: string): number {
        return this.branchSockets.get(branchId)?.size || 0;
    }

    /**
     * Check if user is online
     */
    isUserOnline(userId: string): boolean {
        return this.userSockets.has(userId);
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
        this.io.to(`admin_${branchId}`).emit('report:fraud_alert', {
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
        this.io.to(`admin_${branchId}`).emit('report:inventory_alert', {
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
        this.io.to(`admin_${branchId}`).emit('report:daily_snapshot', {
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
        this.io.to(`admin_${branchId}`).emit('report:generated', {
            type: 'REPORT_GENERATED',
            reportType,
            recipientCount,
            message: reportType + ' report has been emailed to ' + recipientCount + ' recipients',
            timestamp: new Date(),
        });
    }
}

export default SocketManager;
