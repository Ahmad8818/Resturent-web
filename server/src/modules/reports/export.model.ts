import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IReportExport extends Document {
    _id: Types.ObjectId;
    restaurantId: Types.ObjectId;
    branchId: Types.ObjectId;
    reportType: 'sales' | 'product' | 'inventory' | 'attendance' | 'payroll';
    filters: Record<string, any>;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    downloadUrl?: string;
    error?: string;
    createdBy: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const reportExportSchema = new Schema<IReportExport>(
    {
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
            index: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: true,
            index: true,
        },
        reportType: {
            type: String,
            enum: ['sales', 'product', 'inventory', 'attendance', 'payroll'],
            required: true,
        },
        filters: {
            type: Schema.Types.Mixed,
            default: {},
        },
        status: {
            type: String,
            enum: ['pending', 'processing', 'completed', 'failed'],
            default: 'pending',
            index: true,
        },
        downloadUrl: {
            type: String,
        },
        error: {
            type: String,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: true,
        },
    },
    { timestamps: true },
);

const ReportExportModel = mongoose.model<IReportExport>('ReportExport', reportExportSchema);
export default ReportExportModel;
export { ReportExportModel };
