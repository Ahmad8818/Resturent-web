// import { Router } from 'express';
// import protect from '../../middleware/protect';
// import restrictTo from '../../middleware/restrictTo';
// import {
//     getSalesReport,
//     getProductReport,
//     getPaymentReport,
//     getKitchenReport,
//     getFraudReport,
//     getVoidRefundAnalysis,
//     getCashDrawerReport,
//     getEmployeeFinancialReport,
//     getOrderTypeAnalysis,
//     getWasteReport,
//     getParLevelAlerts,
//     getMultiBranchComparison,
//     getEmployeePerformanceReport
// } from './reports.controller';

// const router = Router();

// // Apply authentication to all report endpoints
// router.use(protect);

// // Sales, Products, Payments, Kitchen reports accessible by both managers and admins
// router.get('/sales', restrictTo('admin', 'manager'), getSalesReport);
// router.get('/products', restrictTo('admin', 'manager'), getProductReport);
// router.get('/payments', restrictTo('admin', 'manager'), getPaymentReport);
// router.get('/kitchen', restrictTo('admin', 'manager'), getKitchenReport);

// // Fraud report is restricted to admin role only
// router.get('/fraud', restrictTo('admin'), getFraudReport);

// // Priority 1 Fraud Detection Endpoints
// router.get('/void-refund-analysis', restrictTo('admin'), getVoidRefundAnalysis);
// router.get('/cash-drawer', restrictTo('admin', 'manager'), getCashDrawerReport);

// // Priority 2 Payment & Sales Reports
// router.get('/employee-financial', restrictTo('admin', 'manager'), getEmployeeFinancialReport);
// router.get('/order-type-analysis', restrictTo('admin', 'manager'), getOrderTypeAnalysis);

// // Priority 3 Inventory & Waste Reports
// router.get('/waste-report', restrictTo('admin', 'manager'), getWasteReport);
// router.get('/par-levels', restrictTo('admin', 'manager'), getParLevelAlerts);

// // Priority 4 Multi-Branch Comparison (Super Admin / Admin Only)
// router.get('/multi-branch', restrictTo('admin'), getMultiBranchComparison);

// // Employee Performance Report (Enhanced)
// router.get('/employee-performance', restrictTo('admin', 'manager'), getEmployeePerformanceReport);

// export default router;


//note:test code 


import { Router } from 'express';
import protect from '../../middleware/protect';
import restrictTo from '../../middleware/restrictTo';
import {
    getSalesReport,
    getProductReport,
    getPaymentReport,
    getKitchenReport,
    getFraudReport,
    getVoidRefundAnalysis,
    getCashDrawerReport,
    getEmployeeFinancialReport,
    getOrderTypeAnalysis,
    getWasteReport,
    getParLevelAlerts,
    getMultiBranchComparison,
    getEmployeePerformanceReport,
    getInventoryBatchReport,
    downloadReportExport,
    listReportExports,
    getReportExportStatus
} from './reports.controller';
import tenantMiddleware from '../../middleware/tenant.middleware';

const router = Router();

// Apply global authentication barrier to all downstream report modules
router.use(protect);
router.use(tenantMiddleware);

// -------------------------------------------------------------------------
// Core Analytics - Accessible by Management Matrix (Admin & Manager)
// -------------------------------------------------------------------------
router.get('/sales', restrictTo('admin', 'manager'), getSalesReport);
router.get('/products', restrictTo('admin', 'manager'), getProductReport);
router.get('/payments', restrictTo('admin', 'manager'), getPaymentReport);
router.get('/kitchen', restrictTo('admin', 'manager'), getKitchenReport);
router.get('/cash-drawer', restrictTo('admin', 'manager'), getCashDrawerReport);
router.get('/employee-financial', restrictTo('admin', 'manager'), getEmployeeFinancialReport);
router.get('/order-type-analysis', restrictTo('admin', 'manager'), getOrderTypeAnalysis);
router.get('/waste-report', restrictTo('admin', 'manager'), getWasteReport);
router.get('/par-levels', restrictTo('admin', 'manager'), getParLevelAlerts);
router.get('/employee-performance', restrictTo('admin', 'manager'), getEmployeePerformanceReport);
router.get('/inventory-batch', restrictTo('admin', 'manager'), getInventoryBatchReport);

// Direct CSV downloads and scoped history for earlier export records.
router.post('/export', restrictTo('admin', 'manager'), downloadReportExport);
router.get('/export', restrictTo('admin', 'manager'), listReportExports);
router.get('/export/:id', restrictTo('admin', 'manager'), getReportExportStatus);

// -------------------------------------------------------------------------
// Advanced Security / Audit Analytics - Restricted to Admin Core Tier Only
// -------------------------------------------------------------------------
router.get('/fraud', restrictTo('admin'), getFraudReport);
router.get('/void-refund-analysis', restrictTo('admin'), getVoidRefundAnalysis);
router.get('/multi-branch', restrictTo('admin'), getMultiBranchComparison);

export default router;
