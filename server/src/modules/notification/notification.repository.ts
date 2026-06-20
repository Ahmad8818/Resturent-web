import { BaseRepository } from '../../repositories/base.repository';
import NotificationModel, { INotification } from './notification.model';

export class NotificationRepository extends BaseRepository<INotification> {
    constructor() {
        super(NotificationModel);
    }

    async findUnreadForUser(userId: string, restaurantId: string): Promise<INotification[]> {
        return this.find({ restaurantId }, { userId, isRead: false });
    }
}

export const notificationRepository = new NotificationRepository();
export default notificationRepository;
