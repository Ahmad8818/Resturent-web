import { notificationRepository } from './notification.repository';
import { INotification } from './notification.model';
import { TenantContext } from '../../repositories/base.repository';
import socketEvents from '../../websocket/socketEvents';

export class NotificationService {
    
    async createNotification(
        userId: string,
        title: string,
        message: string,
        type: INotification['type'],
        tenant: TenantContext
    ): Promise<INotification> {
        const notification = await notificationRepository.create({
            userId,
            title,
            message,
            type,
            branchId: tenant.branchId,
        }, tenant);

        // Realtime Socket Emission
        try {
            const socketManager = socketEvents.getManager();
            if (socketManager) {
                // Emit to the user's private socket room (usually named after userId)
                await socketManager.notifyUser(userId, 'notification_received', {
                    _id: notification._id,
                    title,
                    message,
                    type,
                    createdAt: notification.createdAt
                }, tenant.branchId?.toString());
                console.log(`📡 Realtime notification dispatched to user ${userId}`);
            }
        } catch (err) {
            console.error('Failed to emit realtime socket notification:', err);
        }

        return notification;
    }

    async getMyNotifications(userId: string, tenant: TenantContext): Promise<INotification[]> {
        return notificationRepository.find(tenant, { userId });
    }

    async markAsRead(id: string, tenant: TenantContext): Promise<INotification | null> {
        return notificationRepository.update(tenant, { _id: id }, { $set: { isRead: true } });
    }

    async markAllAsRead(userId: string, tenant: TenantContext): Promise<void> {
        await notificationRepository.update(tenant, { userId, isRead: false }, { $set: { isRead: true } });
    }
}

export const notificationService = new NotificationService();
export default notificationService;
