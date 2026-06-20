// import { reportQueue, registerJob } from './queue';
// import { exportRepository } from '../modules/reports/export.repository';
// import { ReportsService } from '../modules/reports/reports.service';
// import { storageService } from '../services/storage.service';
// import socketEvents from '../websocket/socketEvents';

// export const registerReportJob = () => {
//     registerJob('GenerateQueuedReport', reportQueue, async (job) => {
//         const { exportId, tenant } = job.data as { exportId: string; tenant: any };
//         console.log(`📊 Starting queued report generation for Export ID: ${exportId}`);

//         const exportRecord = await exportRepository.findOne(tenant, { _id: exportId });
//         if (!exportRecord) {
//             throw new Error(`Report export record ${exportId} not found.`);
//         }

//         exportRecord.status = 'processing';
//         await exportRecord.save();

//         try {
//             let reportData: any;
//             const branchId = tenant.branchId;
//             const filters = exportRecord.filters;

//             // Fetch data from ReportsService dynamically
//             switch (exportRecord.reportType) {
//                 case 'sales':
//                     reportData = await ReportsService.getSalesReport(branchId, filters);
//                     break;
//                 case 'product':
//                     reportData = await ReportsService.getProductReport(branchId, filters);
//                     break;
//                 case 'attendance':
//                     reportData = await ReportsService.getEmployeePerformanceReport(branchId, filters);
//                     break;
//                 case 'payroll':
//                     reportData = await ReportsService.getEmployeeFinancialReport(branchId, filters);
//                     break;
//                 default:
//                     throw new Error(`Unsupported report type: ${exportRecord.reportType}`);
//             }

//             // Standardize CSV export layout
//             let csvContent = 'Generated Report\n\n';
//             if (Array.isArray(reportData)) {
//                 if (reportData.length > 0) {
//                     const headers = Object.keys(reportData[0]);
//                     csvContent += headers.join(',') + '\n';
//                     reportData.forEach((row: any) => {
//                         csvContent += headers.map(h => `"${String(row[h] || '').replace(/"/g, '""')}"`).join(',') + '\n';
//                     });
//                 } else {
//                     csvContent += 'No records found.';
//                 }
//             } else {
//                 // Nested Object formatting
//                 csvContent += Object.entries(reportData)
//                     .map(([k, v]) => `"${k}","${typeof v === 'object' ? JSON.stringify(v).replace(/"/g, '""') : String(v)}"\n`)
//                     .join('');
//             }

//             // Save report file to storage
//             const csvBuffer = Buffer.from(csvContent, 'utf-8');
//             const fileUpload = await storageService.upload(
//                 csvBuffer,
//                 `${exportRecord.reportType}_report_${Date.now()}.csv`,
//                 'reports'
//             );

//             // Update record as completed
//             exportRecord.status = 'completed';
//             exportRecord.downloadUrl = fileUpload.url;
//             await exportRecord.save();

//             // Notify User via Socket.io
//             const socketManager = socketEvents.getManager();
//             if (socketManager) {
//                 socketManager.io.to(exportRecord.createdBy.toString()).emit('report_completed', {
//                     exportId,
//                     reportType: exportRecord.reportType,
//                     downloadUrl: fileUpload.url,
//                     createdAt: exportRecord.createdAt
//                 });
//                 console.log(`📡 Realtime Socket alert dispatched for report ${exportId}`);
//             }

//         } catch (error: any) {
//             console.error(`❌ Export job failed:`, error);
//             exportRecord.status = 'failed';
//             exportRecord.error = error?.message || 'Unknown error occurred during export generation';
//             await exportRecord.save();
//         }

//         return { exportId };
//     });
// };
