import { Request, Response, NextFunction } from 'express';
import RefundService from './refund.service';
import AppError from '../../utils/AppError';
import asyncHandler from '../../utils/asyncHandler';

/**
 * Create refund request (admin only)
 * POST /api/refunds
 */
export const createRefundRequest = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { orderId, reason, description, amount, bankDetails } = req.body;

        if (!orderId || !reason || !description) {
            return next(new AppError('Missing required fields', 400));
        }

        const refund = await RefundService.createRefund(
            orderId,
            reason,
            description,
            amount,
            undefined,
            bankDetails
        );

        res.status(201).json({
            status: 'success',
            message: 'Refund request created',
            data: refund,
        });
    }
);

/**
 * Get all refunds for a branch (manager/admin only)
 * GET /api/refunds?status=pending
 */
export const getRefunds = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const branchId = (req as any).branchId;
        const { status } = req.query;
        const limit = parseInt((req.query.limit as string) || '50');
        const page = parseInt((req.query.page as string) || '1');
        const skip = (page - 1) * limit;

        if (!branchId) {
            return next(new AppError('Branch context required', 400));
        }

        const { refunds, total } = await RefundService.getRefundsByBranch(
            branchId,
            status as any,
            limit,
            skip
        );

        res.status(200).json({
            status: 'success',
            data: refunds,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    }
);

/**
 * Get single refund
 * GET /api/refunds/:refundId
 */
export const getRefund = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { refundId } = req.params;

        const refund = await RefundService.getRefundById(refundId as string);
        if (!refund) {
            return next(new AppError('Refund not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: refund,
        });
    }
);

/**
 * Get pending refunds (for admin dashboard)
 * GET /api/refunds/pending
 */
export const getPendingRefunds = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const branchId = (req as any).branchId;

        if (!branchId) {
            return next(new AppError('Branch context required', 400));
        }

        const refunds = await RefundService.getPendingRefunds(branchId);

        res.status(200).json({
            status: 'success',
            count: refunds.length,
            data: refunds,
        });
    }
);

/**
 * Approve refund (admin only)
 * PATCH /api/refunds/:refundId/approve
 */
export const approveRefund = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { refundId } = req.params;
        const userId = (req as any).user?._id;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        // Use callback pattern for async processing
        const callback = (status: string, message: string) => {
            console.log(`[REFUND] ${status}: ${message}`);
            // In future: send Webhook/event to notify frontend
        };

        const refund = await RefundService.approveRefund(refundId as string, userId.toString(), callback);

        res.status(200).json({
            status: 'success',
            message: 'Refund approved and processing',
            data: refund,
        });
    }
);

/**
 * Reject refund (admin only)
 * PATCH /api/refunds/:refundId/reject
 */
export const rejectRefund = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const { refundId } = req.params;
        const { reason } = req.body;
        const userId = (req as any).user?._id;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        if (!reason) {
            return next(new AppError('Rejection reason required', 400));
        }

        const refund = await RefundService.rejectRefund(
            refundId as string,
            reason,
            userId.toString()
        );

        res.status(200).json({
            status: 'success',
            message: 'Refund rejected',
            data: refund,
        });
    }
);

/**
 * Get customer's refunds (authenticated users only)
 * GET /api/my-refunds
 */
export const getMyRefunds = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = (req as any).user?._id;

        if (!userId) {
            return next(new AppError('Unauthorized', 401));
        }

        const refunds = await RefundService.getRefundsByUser(userId);

        res.status(200).json({
            status: 'success',
            count: refunds.length,
            data: refunds,
        });
    }
);

export default {
    createRefundRequest,
    getRefunds,
    getRefund,
    getPendingRefunds,
    approveRefund,
    rejectRefund,
    getMyRefunds,
};
