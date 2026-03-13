import axios, { AxiosInstance } from 'axios';
import { OrderStatus } from '@/types/order';

const API_BASE_URL = 
// process.env.REACT_APP_API_URL || 
'http://localhost:3000/api';

interface OrderStatusResponse {
    status: 'success' | 'error';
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
 *
 * Usage:
 * const poller = new OrderStatusPoller();
 * poller.startPolling(orderId, (status) => {
 *   console.log('Order status:', status);
 * });
 *
 * // Stop when done
 * poller.stopPolling();
 */
class OrderStatusPoller {
    private pollingInterval: NodeJS.Timeout | null = null;
    private currentOrderId: string | null = null;
    private onStatusChange: ((status: OrderStatus) => void) | null = null;
    private axiosInstance: AxiosInstance;
    private lastStatus: OrderStatus | null = null;
    private pollCount: number = 0;
    private readonly POLL_INTERVAL = 5000; // 5 seconds
    private readonly MAX_POLLS = 288; // 24 hours at 5-second intervals

    constructor() {
        this.axiosInstance = axios.create({
            baseURL: API_BASE_URL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Add auth token to requests if available
        this.axiosInstance.interceptors.request.use((config) => {
            const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
    }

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
            const response = await this.axiosInstance.get<OrderStatusResponse>(
                `/orders/${this.currentOrderId}/status`
            );

            if (response.data.status === 'success' && response.data.data) {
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
                if (orderStatus === 'delivered' || orderStatus === 'cancelled') {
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
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 404) {
                    console.error(`[OrderPoller] Order not found (${this.currentOrderId})`);
                    this.stopPolling();
                } else if (error.response?.status === 403) {
                    console.error(`[OrderPoller] Permission denied to view order (${this.currentOrderId})`);
                    this.stopPolling();
                } else {
                    console.warn(`[OrderPoller] Poll attempt ${this.pollCount} failed:`, error.message);
                }
            } else {
                console.warn(`[OrderPoller] Unexpected error during polling:`, error);
            }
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
     * Get the number of polls completed
     */
    getPollCount(): number {
        return this.pollCount;
    }
}

export const orderStatusPoller = new OrderStatusPoller();
