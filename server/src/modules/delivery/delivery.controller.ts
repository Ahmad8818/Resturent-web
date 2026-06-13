import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import AppError from '../../utils/AppError';
import { ApiResponse } from '../../utils/ApiResponse';
import DeliveryService from './delivery.service';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * DELIVERY TRACKING ENDPOINTS
 * ═══════════════════════════════════════════════════════════════════════════
 */

/**
 * POST /api/delivery/create-tracking
 * Create delivery tracking for online order (admin/manager only)
 */
export const createDeliveryTracking = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const {
            orderId,
            driverId,
            pickupLocation,
            deliveryLocation,
        } = req.body;

        // Validation
        if (!orderId || !driverId || !pickupLocation || !deliveryLocation) {
            return next(new AppError('Missing required fields', 400));
        }

        const branchId = (req as any).branchId;
        const customerUserId = (req as any).user?._id;

        const callback = (success: boolean, tracking?: any, error?: string) => {
            if (success) {
                res.status(201).json(
                    new ApiResponse('Delivery tracking created', tracking)
                );
            } else {
                res.status(400).json({
                    status: 'error',
                    message: error || 'Failed to create delivery tracking',
                });
            }
        };

        await DeliveryService.createDeliveryTracking(
            orderId,
            branchId,
            driverId,
            customerUserId,
            pickupLocation,
            deliveryLocation,
            callback
        );
    }
);

/**
 * PATCH /api/delivery/:deliveryId/location
 * Update driver location (driver only)
 * Used for real-time location tracking
 */
export const updateDriverLocation = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { latitude, longitude, accuracy } = req.body;

        if (!latitude || !longitude) {
            return next(new AppError('Latitude and longitude required', 400));
        }

        const callback = (success: boolean, tracking?: any, error?: string) => {
            if (success) {
                res.status(200).json(
                    new ApiResponse('Location updated', {
                        status: tracking?.status,
                        currentLocation: tracking?.currentLocation,
                        eta: Math.max(0, Math.round(
                            (tracking?.estimatedArrival?.getTime() - Date.now()) / (1000 * 60)
                        )),
                    })
                );
            } else {
                res.status(400).json({
                    status: 'error',
                    message: error,
                });
            }
        };

        await DeliveryService.updateDriverLocation(
            req.params.deliveryId as string,
            latitude,
            longitude,
            accuracy,
            callback
        );
    }
);

/**
 * GET /api/delivery/my-active-deliveries
 * Get active deliveries for logged-in driver
 */
export const getMyActiveDeliveries = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const driverId = (req as any).user?._id;

        if (!driverId) {
            return next(new AppError('Unauthorized', 401));
        }

        const callback = (success: boolean, deliveries?: any[], error?: string) => {
            if (success) {
                res.status(200).json(
                    new ApiResponse('Active deliveries fetched', deliveries)
                );
            } else {
                res.status(400).json({
                    status: 'error',
                    message: error,
                });
            }
        };

        await DeliveryService.getDriverActiveDeliveries(driverId.toString(), callback);
    }
);

/**
 * GET /api/delivery/:deliveryId
 * Get delivery tracking details (customer or driver)
 */
export const getDeliveryTracking = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const callback = (success: boolean, tracking?: any, error?: string) => {
            if (success) {
                res.status(200).json(
                    new ApiResponse('Delivery tracking fetched', tracking)
                );
            } else {
                res.status(error?.includes('not found') ? 404 : 400).json({
                    status: 'error',
                    message: error,
                });
            }
        };

        await DeliveryService.getDeliveryTracking(req.params.deliveryId as string, callback);
    }
);

/**
 * PATCH /api/delivery/:deliveryId/picked-up
 * Mark order as picked up from branch (driver only)
 */
export const markPickedUp = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const callback = (success: boolean, tracking?: any, error?: string) => {
            if (success) {
                res.status(200).json(
                    new ApiResponse('Order marked as picked up', {
                        status: tracking?.status,
                        pickedUpAt: tracking?.pickedUpAt,
                    })
                );
            } else {
                res.status(400).json({
                    status: 'error',
                    message: error,
                });
            }
        };

        await DeliveryService.markPickedUp(req.params.deliveryId as string, callback);
    }
);

/**
 * PATCH /api/delivery/:deliveryId/verify-otp
 * Verify OTP and mark as delivered (customer interaction)
 */
export const verifyDeliveryOTP = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { otp, customerName } = req.body;

        if (!otp || !customerName) {
            return next(new AppError('OTP and customer name required', 400));
        }

        const callback = (success: boolean, tracking?: any, error?: string) => {
            if (success) {
                res.status(200).json(
                    new ApiResponse('Delivery confirmed', {
                        status: tracking?.status,
                        deliveredAt: tracking?.deliveredAt,
                        verifiedBy: tracking?.verifiedBy,
                    })
                );
            } else {
                res.status(error?.includes('Invalid') ? 400 : 400).json({
                    status: 'error',
                    message: error,
                });
            }
        };

        await DeliveryService.verifyDeliveryOTP(
            req.params.deliveryId as string,
            otp,
            customerName,
            callback
        );
    }
);

/**
 * PATCH /api/delivery/:deliveryId/failed
 * Mark delivery as failed (driver only)
 */
export const markDeliveryFailed = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { reason } = req.body;

        if (!reason) {
            return next(new AppError('Failure reason required', 400));
        }

        const callback = (success: boolean, tracking?: any, error?: string) => {
            if (success) {
                res.status(200).json(
                    new ApiResponse('Delivery marked as failed', {
                        status: tracking?.status,
                        reason: tracking?.deliveryFailureReason,
                        attempts: tracking?.deliveryAttempts,
                    })
                );
            } else {
                res.status(400).json({
                    status: 'error',
                    message: error,
                });
            }
        };

        await DeliveryService.markDeliveryFailed(
            req.params.deliveryId as string,
            reason,
            callback
        );
    }
);

/**
 * GET /api/delivery/history
 * Get delivery history for customer (paginated)
 */
export const getDeliveryHistory = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        const page = Math.max(1, parseInt((req.query.page as string) || '1'));
        const limit = Math.max(1, parseInt((req.query.limit as string) || '10'));

        const callback = (success: boolean, data?: any, error?: string) => {
            if (success) {
                res.status(200).json(
                    new ApiResponse('Delivery history fetched', data)
                );
            } else {
                res.status(400).json({
                    status: 'error',
                    message: error,
                });
            }
        };

        await DeliveryService.getCustomerDeliveryHistory(
            userId.toString(),
            page,
            limit,
            callback
        );
    }
);

/**
 * GET /api/delivery/stats
 * Get delivery statistics for branch (admin only)
 */
export const getDeliveryStats = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const branchId = (req as any).branchId;

        try {
            const stats = await DeliveryService.getDeliveryStats(branchId);

            res.status(200).json(
                new ApiResponse('Delivery statistics', {
                    ...stats,
                    successRate:
                        stats.totalDeliveries > 0
                            ? ((stats.completedDeliveries / stats.totalDeliveries) * 100).toFixed(2)
                            : 0,
                    onTimeRate:
                        stats.completedDeliveries > 0
                            ? ((stats.onTimeDeliveries / stats.completedDeliveries) * 100).toFixed(2)
                            : 0,
                })
            );
        } catch (error: any) {
            next(new AppError(error.message, 500));
        }
    }
);

/**
 * GET /api/delivery/:deliveryId/rate
 * Placeholder for delivery rating (after completion)
 */
export const rateDelivery = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { rating, feedback } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return next(new AppError('Rating must be between 1-5', 400));
        }

        try {
            const delivery = await require('./delivery.model').default.findByIdAndUpdate(
                req.params.deliveryId,
                {
                    rating,
                    feedback,
                },
                { new: true }
            );

            if (!delivery) {
                return next(new AppError('Delivery not found', 404));
            }

            res.status(200).json(
                new ApiResponse('Delivery rated successfully', {
                    rating: delivery.rating,
                    feedback: delivery.feedback,
                })
            );
        } catch (error: any) {
            next(new AppError(error.message, 500));
        }
    }
);

export default {
    createDeliveryTracking,
    updateDriverLocation,
    getMyActiveDeliveries,
    getDeliveryTracking,
    markPickedUp,
    verifyDeliveryOTP,
    markDeliveryFailed,
    getDeliveryHistory,
    getDeliveryStats,
    rateDelivery,
};
