import api from '@/config/api';
import { OrderStatus } from '@/types/order';

interface OrderStatusResponse {
    success: boolean;
    data?: {
        orderId: string;
        orderStatus: OrderStatus;
        updatedAt: string;
    };
    message?: string;
}

/**
 * OrderStatusPoller - REST API polling for order status updates
 * Replaces Socket.IO with setInterval-based polling
 */
class OrderStatusPoller {
    private pollingInterval: NodeJS.Timeout | null = null;
    private currentOrderId: string | null = null;
    private onStatusChange: ((status: OrderStatus) => void) | null = null;
    private lastStatus: OrderStatus | null = null;
    private pollCount: number = 0;
    private readonly POLL_INTERVAL = 120000; // 2 minutes (optimized)
    private readonly MAX_POLLS = 720; // 24 hours at 2-minute intervals

    constructor() { }

    /**
     * Start polling for order status updates
     */
    startPolling(orderId: string, onStatusChange: (status: OrderStatus) => void) {
        if (this.pollingInterval) {
            console.warn('[OrderPoller] Polling already in progress. Stopping previous polling.');
            this.stopPolling();
        }

        this.currentOrderId = orderId;
        this.onStatusChange = onStatusChange;
        this.pollCount = 0;

        console.log(`[OrderPoller] Starting polling for Order: ${orderId}`);

        // Poll immediately on first call
        this.poll();

        // Then set up interval for subsequent polls
        this.pollingInterval = setInterval(() => {
            this.poll();
        }, this.POLL_INTERVAL);
    }

    /**
     * Single poll operation
     */
    private async poll() {
        if (!this.currentOrderId) return;

        try {
            this.pollCount++;
            const response = await api.get<OrderStatusResponse>(
                `/api/orders/${this.currentOrderId}/status`
            );

            if (response.data.success && response.data.data) {
                const { orderStatus } = response.data.data;

                // Only trigger callback if status has changed
                if (orderStatus !== this.lastStatus) {
                    console.log(`[OrderPoller] Order ${this.currentOrderId} status changed: ${this.lastStatus} → ${orderStatus}`);
                    this.lastStatus = orderStatus;
                    if (this.onStatusChange) {
                        this.onStatusChange(orderStatus);
                    }
                }

                // Stop polling if order reaches a final state
                if (orderStatus === 'DELIVERED' || orderStatus === 'COMPLETED' || orderStatus === 'CANCELLED') {
                    console.log(`[OrderPoller] Order reached final status: ${orderStatus}. Stopping polling.`);
                    this.stopPolling();
                }

                // Safety check: stop after MAX_POLLS to prevent infinite polling
                if (this.pollCount >= this.MAX_POLLS) {
                    console.warn(`[OrderPoller] Reached max polling attempts (${this.MAX_POLLS}). Stopping.`);
                    this.stopPolling();
                }
            }
        } catch (error) {
            console.warn(`[OrderPoller] Poll attempt ${this.pollCount} failed:`, error);
        }
    }

    /**
     * Stop polling and clean up resources
     */
    stopPolling() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
        console.log(`[OrderPoller] Polling stopped (${this.pollCount} polls completed)`);
        this.currentOrderId = null;
        this.onStatusChange = null;
        this.lastStatus = null;
        this.pollCount = 0;
    }

    /**
     * Check if polling is currently active
     */
    isPolling(): boolean {
        return this.pollingInterval !== null;
    }

    /**
     * Manually trigger a poll (useful for refresh buttons)
     */
    async manualRefresh() {
        if (!this.currentOrderId) return;
        console.log('[OrderPoller] Manual refresh triggered');
        await this.poll();
    }

    /**
     * Get the number of polls completed
     */
    getPollCount(): number {
        return this.pollCount;
    }
}

export const orderStatusPoller = new OrderStatusPoller();
