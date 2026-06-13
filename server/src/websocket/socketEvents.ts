/**
 * ═══════════════════════════════════════════════════════════════════
 * SOCKET EVENT EMITTERS
 * ═══════════════════════════════════════════════════════════════════
 * Helper functions to emit Socket.io events from anywhere in the app
 * Usage: socketEvents.broadcastOrderCreated(branchId, orderData)
 */

const getSocketManager = () => {
    return (global as any).socketManager;
};

/**
 * ORDER CREATION & STATUS EVENTS
 */
export const socketEvents = {
    /**
     * Emit when new order is created
     */
    broadcastOrderCreated: (branchId: string, orderData: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.broadcastNewOrder(branchId, orderData);
        }
    },

    /**
     * Emit when order status changes (CREATED → CONFIRMED → PREPARING → etc.)
     */
    broadcastOrderStatusChange: (
        orderId: string,
        branchId: string,
        userId: string | undefined,
        newStatus: string,
        additionalData: any = {}
    ) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.broadcastOrderStatusChange(
                orderId,
                branchId,
                userId,
                newStatus,
                additionalData
            );
        }
    },

    /**
     * Emit when order is ready for pickup (takeaway/online)
     */
    notifyOrderReady: (orderId: string, userId: string, orderCode: string) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.notifyOrderReady(orderId, userId, orderCode);
        }
    },

    /**
     * KITCHEN EVENTS
     */

    /**
     * Emit when chef is assigned an order
     */
    notifyChefAssignment: (branchId: string, chefId: string, orderData: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.notifyChefAssignment(branchId, chefId, orderData);
        }
    },

    /**
     * Emit urgent order alert to kitchen
     */
    alertUrgentOrder: (branchId: string, orderCode: string, itemCount: number) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.alertUrgentOrder(branchId, orderCode, itemCount);
        }
    },

    /**
     * DELIVERY EVENTS
     */

    /**
     * Emit when delivery driver is assigned an order
     */
    notifyDeliveryAssignment: (branchId: string, driverId: string, orderData: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.notifyDeliveryAssignment(branchId, driverId, orderData);
        }
    },

    /**
     * Emit real-time driver location to customer
     */
    broadcastDriverLocation: (userId: string, location: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.broadcastDriverLocation(userId, location);
        }
    },

    /**
     * ADMIN/MANAGER NOTIFICATIONS
     */

    /**
     * Emit when payment is received
     */
    notifyPaymentReceived: (branchId: string, orderData: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.notifyPaymentReceived(branchId, orderData);
        }
    },

    /**
     * Emit low inventory alert
     */
    notifyLowInventory: (branchId: string, inventoryData: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.notifyLowInventory(branchId, inventoryData);
        }
    },

    /**
     * Emit payment failed alert
     */
    notifyPaymentFailed: (branchId: string, orderData: any, reason: string) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.notifyPaymentFailed(branchId, orderData, reason);
        }
    },

    /**
     * REPORT & ANALYTICS EVENTS
     */

    /**
     * Emit real-time fraud alert to admin dashboards
     */
    broadcastFraudAlert: (branchId: string, alertData: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.broadcastFraudAlert(branchId, alertData);
        }
    },

    /**
     * Emit real-time inventory alert to admin dashboards
     */
    broadcastInventoryAlert: (branchId: string, alertData: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.broadcastInventoryAlert(branchId, alertData);
        }
    },

    /**
     * Emit daily sales snapshot to admin dashboards
     */
    broadcastDailySalesSnapshot: (branchId: string, snapshotData: any) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.broadcastDailySalesSnapshot(branchId, snapshotData);
        }
    },

    /**
     * Emit report generation notification
     */
    notifyReportGenerated: (branchId: string, reportType: string, recipientCount: number) => {
        const socketManager = getSocketManager();
        if (socketManager) {
            socketManager.notifyReportGenerated(branchId, reportType, recipientCount);
        }
    },

    /**
     * Get socket manager for custom operations
     */
    getManager: () => {
        return getSocketManager();
    },
};

export default socketEvents;
