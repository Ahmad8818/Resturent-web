import RefundModel, { IRefund, RefundStatus, RefundReason } from './refund.model';
import OrderModel from '../order/order.model';
import UserModel from '../../models/User';
import AppError from '../../utils/AppError';
import Stripe from 'stripe';
import { sendEmail } from '../../utils/email';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

export class RefundService {
    /**
     * Create refund request (automatically triggered or manual)
     */
    static async createRefund(
        orderId: string,
        reason: RefundReason,
        description: string,
        amount?: number,
        paymentMethod?: string,
        bankDetails?: { accountNumber?: string; accountHolder?: string; bankName?: string }
    ): Promise<IRefund> {
        try {
            // Fetch order to get details
            const order = await OrderModel.findById(orderId).lean();
            if (!order) {
                throw new AppError('Order not found', 404);
            }

            // Determine refund amount and payment method
            const refundAmount = amount || order.totalAmount;
            const method = paymentMethod || order.paymentMethod;

            if (refundAmount > order.totalAmount) {
                throw new AppError('Refund amount cannot exceed order total', 400);
            }

            // Create refund document
            const refund = await RefundModel.create({
                orderId,
                branchId: order.branchId,
                userId: order.user,
                amount: refundAmount,
                reason,
                description,
                paymentMethod: method,
                bankDetails,
                status: 'pending',
            });

            // Send notification email to admin
            await this.notifyAdminPendingRefund(refund, order);

            return refund;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Approve refund (called by admin)
     */
    static async approveRefund(
        refundId: string,
        approvedBy: string,
        callback?: (status: string, message: string) => void
    ): Promise<IRefund> {
        try {
            const refund = await RefundModel.findById(refundId);
            if (!refund) {
                throw new AppError('Refund not found', 404);
            }

            if (refund.status !== 'pending') {
                throw new AppError(`Cannot approve refund with status: ${refund.status}`, 400);
            }

            // Update status
            refund.status = 'approved';
            refund.approvedAt = new Date();
            refund.approvedBy = require('mongoose').Types.ObjectId(approvedBy);
            await refund.save();

            // Callback for async processing
            if (callback) {
                callback('approved', `Refund ${refund._id} approved. Processing...`);
            }

            // Process refund in background
            this.processRefundAsync(refund).catch((err) => {
                console.error(`Failed to process refund ${refund._id}:`, err);
            });

            return refund;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Reject refund (called by admin)
     */
    static async rejectRefund(
        refundId: string,
        rejectionReason: string,
        rejectedBy: string
    ): Promise<IRefund> {
        try {
            const refund = await RefundModel.findByIdAndUpdate(
                refundId,
                {
                    status: 'rejected',
                    failureReason: rejectionReason,
                    approvedBy: require('mongoose').Types.ObjectId(rejectedBy),
                },
                { new: true }
            );

            if (!refund) {
                throw new AppError('Refund not found', 404);
            }

            // Send notification to customer
            const order = await OrderModel.findById(refund.orderId).lean();
            if (order?.email) {
                await sendEmail({
                    to: order.email,
                    subject: 'Refund Request Rejected',
                    html: `<p>Your refund request of PKR ${refund.amount} has been rejected.</p><p>Reason: ${rejectionReason}</p>`,
                });
            }

            return refund;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Process refund asynchronously (Stripe or Bank)
     * Uses callback pattern for Vercel compatibility
     */
    static async processRefundAsync(refund: IRefund): Promise<void> {
        try {
            const order = await OrderModel.findById(refund.orderId).lean();
            if (!order) return;

            if (refund.paymentMethod === 'STRIPE' && order.stripePaymentIntentId) {
                await this.processStripeRefund(refund, order);
            } else if (refund.paymentMethod === 'BANK') {
                // Bank refunds are manual - just mark as processed pending
                await RefundModel.findByIdAndUpdate(refund._id, {
                    status: 'processed',
                    processedAt: new Date(),
                });
            } else if (refund.paymentMethod === 'COD') {
                // COD refunds need manual handling
                await RefundModel.findByIdAndUpdate(refund._id, {
                    status: 'processed',
                    processedAt: new Date(),
                });
            }

            // Send success email to customer
            const user = await UserModel.findById(refund.userId).lean();
            if (user?.email) {
                await sendEmail({
                    to: user.email,
                    subject: 'Refund Processed',
                    html: `<p>Your refund of PKR ${refund.amount} has been processed via ${refund.paymentMethod}.</p>`,
                });
            }
        } catch (error) {
            console.error('Error processing refund:', error);
            // Update refund status to failed
            await RefundModel.findByIdAndUpdate(refund._id, {
                status: 'failed',
                failureReason: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }

    /**
     * Process Stripe refund
     */
    private static async processStripeRefund(refund: IRefund, order: any): Promise<void> {
        try {
            const stripeRefund = await stripe.refunds.create({
                payment_intent: order.stripePaymentIntentId,
                amount: Math.round(refund.amount * 100), // Convert to cents
            });

            await RefundModel.findByIdAndUpdate(refund._id, {
                status: 'processed',
                stripeRefundId: stripeRefund.id,
                processedAt: new Date(),
            });
        } catch (error) {
            throw new AppError(
                `Stripe refund failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
                400
            );
        }
    }

    /**
     * Get refund by ID
     */
    static async getRefundById(refundId: string): Promise<IRefund | null> {
        return RefundModel.findById(refundId)
            .populate('orderId')
            .populate('userId')
            .populate('approvedBy');
    }

    /**
     * Get refunds by branch
     */
    static async getRefundsByBranch(
        branchId: string,
        status?: RefundStatus,
        limit: number = 50,
        skip: number = 0
    ): Promise<{ refunds: IRefund[]; total: number }> {
        const query: any = { branchId };
        if (status) query.status = status;

        const [refunds, total] = await Promise.all([
            RefundModel.find(query)
                .sort({ requestedAt: -1 })
                .limit(limit)
                .skip(skip)
                .lean(),
            RefundModel.countDocuments(query),
        ]);

        return { refunds: refunds as any, total };
    }

    /**
     * Get refunds by user
     */
    static async getRefundsByUser(userId: string): Promise<IRefund[]> {
        return RefundModel.find({ userId })
            .sort({ requestedAt: -1 })
            .populate('orderId')
            .lean() as any;
    }

    /**
     * Get pending refunds (for admin dashboard)
     */
    static async getPendingRefunds(branchId: string): Promise<IRefund[]> {
        return RefundModel.find({ branchId, status: 'pending' })
            .populate('orderId')
            .populate('userId', 'name email phone')
            .sort({ requestedAt: 1 })
            .lean() as any;
    }

    /**
     * Notify admin of pending refund
     */
    private static async notifyAdminPendingRefund(
        refund: IRefund,
        order: any
    ): Promise<void> {
        try {
            // In production, this would send email to branch manager
            console.log(`New refund request: ${refund._id} for order ${order.orderCode}`);
            // await emailService.sendRefundRequestToAdmin(branch, refund, order);
        } catch (error) {
            console.error('Failed to notify admin:', error);
        }
    }

    /**
     * Auto-create refund for failed stock confirmation
     */
    static async autoRefundFailedOrder(
        orderId: string,
        reason: string,
        callback?: (status: string, message: string) => void
    ): Promise<void> {
        try {
            const order = await OrderModel.findById(orderId).lean();
            if (!order || order.paymentStatus !== 'paid') {
                return; // Nothing to refund
            }

            // Create refund request
            const refund = await this.createRefund(
                orderId,
                'item_unavailable',
                reason,
                order.totalAmount,
                order.paymentMethod
            );

            // Auto-approve for system errors
            if (callback) {
                callback('refund_created', `Auto-refund created: ${refund._id}`);
            }

            await this.approveRefund(refund._id.toString(), 'system');
        } catch (error) {
            console.error('Auto-refund failed:', error);
        }
    }
}

export default RefundService;
