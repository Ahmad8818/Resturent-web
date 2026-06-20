// import { notificationService } from '../modules/notification/notification.service';
// import { notificationQueue, registerJob } from './queue';

// export const registerNotificationJob = () => {
//     registerJob('SendQueuedNotification', notificationQueue, async (job) => {
//         const { userId, title, message, type, tenant } = job.data as {
//             userId: string;
//             title: string;
//             message: string;
//             type: any;
//             tenant: any;
//         };

//         console.log(`📡 Processing background notification for user ${userId}...`);

//         const notification = await notificationService.createNotification(
//             userId,
//             title,
//             message,
//             type,
//             tenant
//         );

//         return { notificationId: notification._id };
//     });
// };
