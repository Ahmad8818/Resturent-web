import DeliveryTrackingModel from './delivery.model';
import OrderModel from '../order/order.model';
import AppError from '../../utils/AppError';
import socketEvents from '../../websocket/socketEvents';

class DeliveryService {
    /**
     * Create delivery tracking for online order
     */
    static async createDeliveryTracking(
        orderId: string,
        branchId: string,
        driverId: string,
        customerUserId: string | undefined,
        pickupLocation: { latitude: number; longitude: number },
        deliveryLocation: { latitude: number; longitude: number; address: string },
        callback?: (success: boolean, tracking?: any, error?: string) => void
    ) {
        try {
            // Verify order exists
            const order = await OrderModel.findById(orderId);
            if (!order) {
                const error = 'Order not found';
                callback?.(false, undefined, error);
                throw new AppError(error, 404);
            }

            if (order.orderType !== 'online') {
                const error = 'Delivery tracking only for online orders';
                callback?.(false, undefined, error);
                throw new AppError(error, 400);
            }

            // Calculate estimated distance using Haversine formula
            const estimatedDistance = this.calculateDistance(
                pickupLocation.latitude,
                pickupLocation.longitude,
                deliveryLocation.latitude,
                deliveryLocation.longitude
            );

            // Estimate duration: ~2 km per 5 minutes (rough estimate)
            const estimatedDuration = Math.ceil((estimatedDistance / 2) * 5);

            // Generate OTP for delivery verification
            const otp = Math.random().toString().slice(2, 8); // 6-digit OTP

            // Create tracking record
            const tracking = await DeliveryTrackingModel.create({
                orderId,
                branchId,
                driverId,
                customerUserId,
                pickupLocation,
                deliveryLocation,
                estimatedDistance,
                estimatedDuration,
                estimatedArrival: new Date(Date.now() + estimatedDuration * 60 * 1000),
                otp,
                status: 'assigned',
            });

            // Emit socket event to driver
            socketEvents.notifyDeliveryAssignment(branchId, driverId, {
                _id: orderId,
                orderCode: order.orderCode,
                customerName: order.customerName,
                phone: order.phone,
                deliveryAddress: order.deliveryAddress,
                estimatedDeliveryTime: estimatedDuration,
                totalAmount: order.totalAmount,
            });

            callback?.(true, tracking);
            return tracking;
        } catch (error: any) {
            callback?.(false, undefined, error.message);
            throw error;
        }
    }

    /**
     * Update driver location and broadcast to customer
     */
    static async updateDriverLocation(
        deliveryId: string,
        latitude: number,
        longitude: number,
        accuracy?: number,
        callback?: (success: boolean, tracking?: any, error?: string) => void
    ) {
        try {
            const tracking = await DeliveryTrackingModel.findById(deliveryId);
            if (!tracking) {
                const error = 'Delivery tracking not found';
                callback?.(false, undefined, error);
                throw new AppError(error, 404);
            }

            // Update location
            await tracking.updateLocation(latitude, longitude, accuracy);

            // Get customer user ID for broadcasting
            const order = await OrderModel.findById(tracking.orderId);

            // Broadcast location to customer in real-time
            if (order?.user) {
                socketEvents.broadcastDriverLocation(
                    order.user.toString(),
                    {
                        lat: latitude,
                        lng: longitude,
                        eta: Math.max(0, Math.round(
                            (tracking.estimatedArrival.getTime() - Date.now()) / (1000 * 60)
                        )),
                    }
                );
            }

            callback?.(true, tracking);
            return tracking;
        } catch (error: any) {
            callback?.(false, undefined, error.message);
            throw error;
        }
    }

    /**
     * Mark order as picked up from branch
     */
    static async markPickedUp(
        deliveryId: string,
        callback?: (success: boolean, tracking?: any, error?: string) => void
    ) {
        try {
            const tracking = await DeliveryTrackingModel.findByIdAndUpdate(
                deliveryId,
                {
                    status: 'picked_up',
                    pickedUpAt: new Date(),
                },
                { new: true }
            );

            if (!tracking) {
                const error = 'Delivery tracking not found';
                callback?.(false, undefined, error);
                throw new AppError(error, 404);
            }

            // Emit socket event
            const order = await OrderModel.findById(tracking.orderId);
            if (order?.user) {
                socketEvents.broadcastOrderStatusChange(
                    order._id.toString(),
                    order.branchId.toString(),
                    order.user.toString(),
                    'OUT_FOR_DELIVERY',
                    { orderCode: order.orderCode }
                );
            }

            callback?.(true, tracking);
            return tracking;
        } catch (error: any) {
            callback?.(false, undefined, error.message);
            throw error;
        }
    }

    /**
     * Verify OTP and mark as delivered
     */
    static async verifyDeliveryOTP(
        deliveryId: string,
        otp: string,
        customerName: string,
        callback?: (success: boolean, tracking?: any, error?: string) => void
    ) {
        try {
            const tracking = await DeliveryTrackingModel.findById(deliveryId);
            if (!tracking) {
                const error = 'Delivery not found';
                callback?.(false, undefined, error);
                throw new AppError(error, 404);
            }

            const isValid = await tracking.verifyOTP(otp, customerName);
            if (!isValid) {
                const error = 'Invalid OTP';
                callback?.(false, undefined, error);
                throw new AppError(error, 400);
            }

            // Update order status to DELIVERED
            const order = await OrderModel.findByIdAndUpdate(
                tracking.orderId,
                {
                    orderStatus: 'DELIVERED',
                    deliveredAt: new Date(),
                },
                { new: true }
            );

            // Broadcast delivery confirmation
            if (order?.user) {
                socketEvents.broadcastOrderStatusChange(
                    order._id.toString(),
                    order.branchId.toString(),
                    order.user.toString(),
                    'DELIVERED',
                    {
                        orderCode: order.orderCode,
                        deliveredAt: new Date(),
                    }
                );
            }

            callback?.(true, tracking);
            return tracking;
        } catch (error: any) {
            callback?.(false, undefined, error.message);
            throw error;
        }
    }

    /**
     * Mark delivery as failed
     */
    static async markDeliveryFailed(
        deliveryId: string,
        reason: string,
        callback?: (success: boolean, tracking?: any, error?: string) => void
    ) {
        try {
            const tracking = await DeliveryTrackingModel.findByIdAndUpdate(
                deliveryId,
                {
                    status: 'failed',
                    deliveryFailureReason: reason,
                    deliveryAttempts: (await DeliveryTrackingModel.findById(deliveryId))?.deliveryAttempts || 0 + 1,
                    lastAttemptAt: new Date(),
                },
                { new: true }
            );

            if (!tracking) {
                const error = 'Delivery not found';
                callback?.(false, undefined, error);
                throw new AppError(error, 404);
            }

            // Notify admin of failed delivery
            const order = await OrderModel.findById(tracking.orderId);
            if (order) {
                socketEvents.notifyPaymentFailed(
                    order.branchId.toString(),
                    order,
                    `Delivery failed: ${reason}`
                );
            }

            callback?.(true, tracking);
            return tracking;
        } catch (error: any) {
            callback?.(false, undefined, error.message);
            throw error;
        }
    }

    /**
     * Get active deliveries for driver
     */
    static async getDriverActiveDeliveries(
        driverId: string,
        callback?: (success: boolean, deliveries?: any[], error?: string) => void
    ) {
        try {
            const deliveries = await DeliveryTrackingModel.find({
                driverId,
                status: { $in: ['assigned', 'picked_up', 'in_transit', 'arrived'] },
            })
                .populate('orderId', 'orderCode totalAmount deliveryAddress')
                .lean();

            callback?.(true, deliveries);
            return deliveries;
        } catch (error: any) {
            callback?.(false, undefined, error.message);
            throw error;
        }
    }

    /**
     * Get delivery history for customer
     */
    static async getCustomerDeliveryHistory(
        userId: string,
        page: number = 1,
        limit: number = 10,
        callback?: (success: boolean, data?: any, error?: string) => void
    ) {
        try {
            const skip = (page - 1) * limit;

            const [deliveries, total] = await Promise.all([
                DeliveryTrackingModel.find({ customerUserId: userId })
                    .populate('orderId', 'orderCode totalAmount status')
                    .sort({ deliveredAt: -1 })
                    .skip(skip)
                    .limit(limit)
                    .lean(),
                DeliveryTrackingModel.countDocuments({ customerUserId: userId }),
            ]);

            const data = {
                deliveries,
                pagination: {
                    total,
                    page,
                    pages: Math.ceil(total / limit),
                    limit,
                },
            };

            callback?.(true, data);
            return data;
        } catch (error: any) {
            callback?.(false, undefined, error.message);
            throw error;
        }
    }

    /**
     * Get delivery tracking details (for customer)
     */
    static async getDeliveryTracking(
        deliveryId: string,
        callback?: (success: boolean, tracking?: any, error?: string) => void
    ) {
        try {
            const tracking = await DeliveryTrackingModel.findById(deliveryId)
                .populate('orderId', 'orderCode totalAmount')
                .lean();

            if (!tracking) {
                const error = 'Delivery not found';
                callback?.(false, undefined, error);
                throw new AppError(error, 404);
            }

            // Don't return OTP to customer
            const safeTracking = { ...tracking };
            delete (safeTracking as any).otp;

            callback?.(true, safeTracking);
            return safeTracking;
        } catch (error: any) {
            callback?.(false, undefined, error.message);
            throw error;
        }
    }

    /**
     * Calculate distance between two coordinates (Haversine formula)
     */
    private static calculateDistance(
        lat1: number,
        lon1: number,
        lat2: number,
        lon2: number
    ): number {
        const R = 6371; // Earth's radius in km
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * Get delivery statistics for branch
     */
    static async getDeliveryStats(branchId: string) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        const stats = await DeliveryTrackingModel.aggregate([
            {
                $match: {
                    branchId: require('mongoose').Types.ObjectId(branchId),
                    assignedAt: { $gte: today },
                },
            },
            {
                $group: {
                    _id: null,
                    totalDeliveries: { $sum: 1 },
                    completedDeliveries: {
                        $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] },
                    },
                    failedDeliveries: {
                        $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] },
                    },
                    onTimeDeliveries: {
                        $sum: { $cond: [{ $eq: ['$onTime', true] }, 1, 0] },
                    },
                    averageDistance: { $avg: '$actualDistance' },
                    averageDuration: { $avg: '$actualDuration' },
                },
            },
        ]);

        return stats[0] || {
            totalDeliveries: 0,
            completedDeliveries: 0,
            failedDeliveries: 0,
            onTimeDeliveries: 0,
        };
    }
}

export default DeliveryService;
