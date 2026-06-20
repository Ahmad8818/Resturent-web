import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { ReportsService, ReportFilters } from './reports.service';
import ReportExportModel from './export.model';
import { reportQueue } from '../../jobs/queue';
import { EmailReportService } from '../../services/emailReportService';
import {
    startDailySalesSchedule,
    startWeeklySummarySchedule,
    startInventoryAlertSchedule,
    stopSchedule,
    listActiveSchedules
} from '../../services/reportScheduler';
import socketEvents from '../../websocket/socketEvents';

// const parseReportFilters = (req: Request): ReportFilters => {
//     const filters: ReportFilters = {};

//     if (req.query.fromDate) {
//         filters.fromDate = new Date(req.query.fromDate as string);
//     }
//     if (req.query.toDate) {
//         filters.toDate = new Date(req.query.toDate as string);
//     }
//     if (req.query.orderType) {
//         filters.orderType = req.query.orderType as any;
//     }
//     if (req.query.paymentMethod) {
//         filters.paymentMethod = req.query.paymentMethod as any;
//     }

//     return filters;
// };

// note: test code 
const parseReportFilters = (req: Request): ReportFilters => {
    const filters: ReportFilters = {};

    if (req.query.fromDate) {
        const start = new Date(req.query.fromDate as string);
        start.setUTCHours(0, 0, 0, 0); // Force absolute start of day
        filters.fromDate = start;
    }
    if (req.query.toDate) {
        const end = new Date(req.query.toDate as string);
        end.setUTCHours(23, 59, 59, 999); // Force absolute end of day down to the millisecond
        filters.toDate = end;
    }
    if (req.query.orderType) {
        filters.orderType = req.query.orderType as any;
    }
    if (req.query.paymentMethod) {
        filters.paymentMethod = req.query.paymentMethod as any;
    }

    return filters;
};

export const getSalesReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getSalesReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getProductReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getProductReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getPaymentReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getPaymentReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getKitchenReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getKitchenReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getFraudReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getFraudReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getVoidRefundAnalysis = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getVoidRefundAnalysis(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getCashDrawerReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getCashDrawerReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getEmployeeFinancialReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getEmployeeFinancialReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getOrderTypeAnalysis = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getOrderTypeAnalysis(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getWasteReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getWasteReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getParLevelAlerts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const data = await ReportsService.getParLevelAlerts(branchId);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getMultiBranchComparison = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const filters = parseReportFilters(req);
        const data = await ReportsService.getMultiBranchComparison(filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getEmployeePerformanceReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const filters = parseReportFilters(req);
        const data = await ReportsService.getEmployeePerformanceReport(branchId, filters);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getInventoryBatchReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        if (!branchId) {
            res.status(400).json({ success: false, message: 'Branch ID is required context' });
            return;
        }

        const data = await ReportsService.getInventoryBatchReport(branchId);

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

export const queueReportExport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        const restaurantId = req.restaurantId;

        if (!branchId || !restaurantId) {
            res.status(400).json({ success: false, message: 'Branch ID and Restaurant Tenant ID are required context' });
            return;
        }

        const { reportType, filters = {} } = req.body;
        if (!reportType) {
            res.status(400).json({ success: false, message: 'reportType is required' });
            return;
        }

        const exportRecord = await ReportExportModel.create({
            restaurantId: new Types.ObjectId(restaurantId),
            branchId: new Types.ObjectId(branchId),
            reportType,
            filters,
            status: 'pending',
            createdBy: req.user?._id
        });

        // Queue the BullMQ background job
        await reportQueue.add('GenerateQueuedReport', {
            exportId: exportRecord._id.toString(),
            tenant: {
                restaurantId,
                branchId,
                userId: req.user?._id.toString()
            }
        });

        res.status(202).json({
            success: true,
            message: 'Report generation queued successfully',
            data: {
                exportId: exportRecord._id,
                status: exportRecord.status
            }
        });
    } catch (error) {
        next(error);
    }
};

export const listReportExports = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const branchId = req.branchId || req.user?.branchId?.toString();
        const restaurantId = req.restaurantId;

        const exports = await ReportExportModel.find({
            restaurantId,
            branchId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: exports
        });
    } catch (error) {
        next(error);
    }
};

export const getReportExportStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        const exportRecord = await ReportExportModel.findById(id);

        if (!exportRecord) {
            res.status(404).json({ success: false, message: 'Export task not found' });
            return;
        }

        res.status(200).json({
            success: true,
            data: exportRecord
        });
    } catch (error) {
        next(error);
    }
};
