import mongoose, { Schema, Document, Types } from 'mongoose';

export interface INotification extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    restaurantId: Types.ObjectId;
    branchId?: Types.ObjectId;
    title: string;
    message: string;
    type: 'leave_request' | 'leave_approved' | 'salary_generated' | 'salary_paid' | 'document_expiry' | 'attendance_warning';
    isRead: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: [true, 'Recipient user reference is required'],
            index: true,
        },
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: [true, 'Restaurant tenant is required'],
            index: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            index: true,
        },
        title: {
            type: String,
            required: [true, 'Notification title is required'],
            trim: true,
        },
        message: {
            type: String,
            required: [true, 'Notification message is required'],
            trim: true,
        },
        type: {
            type: String,
            enum: ['leave_request', 'leave_approved', 'salary_generated', 'salary_paid', 'document_expiry', 'attendance_warning'],
            required: true,
            index: true,
        },
        isRead: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    { timestamps: true },
);

const NotificationModel = mongoose.model<INotification>('Notification', notificationSchema);
export default NotificationModel;
export { NotificationModel };
