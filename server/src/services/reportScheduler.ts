// import { EmailReportService } from './emailReportService';
// import { ReportFilters } from '../modules/reports/reports.service';

// /**
//  * Report Scheduler
//  * Runs automated report generation on configurable intervals.
//  * Uses setInterval (no external cron dependency needed).
//  */

// interface ScheduleConfig {
//     branchId: string;
//     recipientEmails: string[];
// }

// // Store active intervals so they can be stopped gracefully
// const activeSchedules: Map<string, NodeJS.Timeout> = new Map();

// /**
//  * Get date filters for "today" range
//  */
// const getTodayFilters = (): ReportFilters => {
//     const now = new Date();
//     const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//     const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
//     return { fromDate: startOfDay, toDate: endOfDay };
// };

// /**
//  * Get date filters for "last 7 days"
//  */
// const getWeekFilters = (): ReportFilters => {
//     const now = new Date();
//     const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
//     return { fromDate: weekAgo, toDate: now };
// };

// /**
//  * Start the Daily Sales Report schedule (runs every 24 hours)
//  */
// export const startDailySalesSchedule = (config: ScheduleConfig): void => {
//     const jobId = 'daily_sales_' + config.branchId;

//     // Clear existing schedule if any
//     if (activeSchedules.has(jobId)) {
//         clearInterval(activeSchedules.get(jobId)!);
//     }

//     const runJob = async () => {
//         try {
//             console.log('[ReportScheduler] Running Daily Sales Digest for branch:', config.branchId);
//             await EmailReportService.sendDailySalesDigest({
//                 recipientEmails: config.recipientEmails,
//                 branchId: config.branchId,
//                 reportType: 'daily_sales',
//                 filters: getTodayFilters(),
//             });
//             console.log('[ReportScheduler] Daily Sales Digest sent successfully');
//         } catch (error: any) {
//             console.error('[ReportScheduler] Daily Sales Digest failed:', error.message);
//         }
//     };

//     // Run every 24 hours (86400000ms)
//     const interval = setInterval(runJob, 24 * 60 * 60 * 1000);
//     activeSchedules.set(jobId, interval);
//     console.log('[ReportScheduler] Daily Sales schedule started for branch:', config.branchId);
// };

// /**
//  * Start the Weekly Summary schedule (runs every 7 days)
//  */
// export const startWeeklySummarySchedule = (config: ScheduleConfig): void => {
//     const jobId = 'weekly_summary_' + config.branchId;

//     if (activeSchedules.has(jobId)) {
//         clearInterval(activeSchedules.get(jobId)!);
//     }

//     const runJob = async () => {
//         try {
//             console.log('[ReportScheduler] Running Weekly Summary for branch:', config.branchId);
//             await EmailReportService.sendWeeklySummaryDigest({
//                 recipientEmails: config.recipientEmails,
//                 branchId: config.branchId,
//                 reportType: 'weekly_summary',
//                 filters: getWeekFilters(),
//             });
//             console.log('[ReportScheduler] Weekly Summary sent successfully');
//         } catch (error: any) {
//             console.error('[ReportScheduler] Weekly Summary failed:', error.message);
//         }
//     };

//     // Run every 7 days
//     const interval = setInterval(runJob, 7 * 24 * 60 * 60 * 1000);
//     activeSchedules.set(jobId, interval);
//     console.log('[ReportScheduler] Weekly Summary schedule started for branch:', config.branchId);
// };

// /**
//  * Start Inventory Alert check (runs every 6 hours)
//  */
// export const startInventoryAlertSchedule = (config: ScheduleConfig): void => {
//     const jobId = 'inventory_alert_' + config.branchId;

//     if (activeSchedules.has(jobId)) {
//         clearInterval(activeSchedules.get(jobId)!);
//     }

//     const runJob = async () => {
//         try {
//             console.log('[ReportScheduler] Running Inventory Alert check for branch:', config.branchId);
//             await EmailReportService.sendInventoryAlertEmail({
//                 recipientEmails: config.recipientEmails,
//                 branchId: config.branchId,
//                 reportType: 'inventory_alert',
//                 filters: {},
//             });
//             console.log('[ReportScheduler] Inventory Alert check completed');
//         } catch (error: any) {
//             console.error('[ReportScheduler] Inventory Alert failed:', error.message);
//         }
//     };

//     // Run every 6 hours
//     const interval = setInterval(runJob, 6 * 60 * 60 * 1000);
//     activeSchedules.set(jobId, interval);
//     console.log('[ReportScheduler] Inventory Alert schedule started for branch:', config.branchId);
// };

// /**
//  * Stop a specific schedule
//  */
// export const stopSchedule = (jobId: string): boolean => {
//     if (activeSchedules.has(jobId)) {
//         clearInterval(activeSchedules.get(jobId)!);
//         activeSchedules.delete(jobId);
//         console.log('[ReportScheduler] Stopped schedule:', jobId);
//         return true;
//     }
//     return false;
// };

// /**
//  * Stop all active schedules (for graceful shutdown)
//  */
// export const stopAllSchedules = (): void => {
//     activeSchedules.forEach((interval, jobId) => {
//         clearInterval(interval);
//         console.log('[ReportScheduler] Stopped schedule:', jobId);
//     });
//     activeSchedules.clear();
// };

// /**
//  * List all active schedules
//  */
// export const listActiveSchedules = (): string[] => {
//     return Array.from(activeSchedules.keys());
// };



//note: test code 
import { EmailReportService } from './emailReportService';
import { ReportFilters } from '../modules/reports/reports.service';

interface ScheduleConfig {
    branchId: string;
    recipientEmails: string[];
}

// Memory block tracking live tracking schedules
const activeSchedules: Map<string, { timer: NodeJS.Timeout; isRunning: boolean }> = new Map();

/**
 * Generates an isolated, timezone-agnostic absolute 24-hour UTC window for "Today"
 */
const getTodayFilters = (): ReportFilters => {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setUTCHours(23, 59, 59, 999);

    return { fromDate: startOfDay, toDate: endOfDay };
};

/**
 * Generates an exact trailing 168-hour window matching the last 7 calendar days
 */
const getWeekFilters = (): ReportFilters => {
    const endWindow = new Date();
    const startWindow = new Date(endWindow.getTime() - 7 * 24 * 60 * 60 * 1000);
    return { fromDate: startWindow, toDate: endWindow };
};

/**
 * Master controller factory wrapper ensuring safe async script executions
 */
const createSafeScheduledTask = (
    jobId: string, 
    taskExecutionLogic: () => Promise<void>, 
    intervalMs: number
) => {
    const executeCycle = async () => {
        const scheduleState = activeSchedules.get(jobId);
        if (!scheduleState) return; // Terminated early by master command

        // Concurrency Lock: Prevents delayed API/DB processing from stacking multiple cycles
        if (scheduleState.isRunning) {
            console.warn(`[ReportScheduler] Job ${jobId} execution cycle overlapped. Skipping tick.`);
            scheduleState.timer = setTimeout(executeCycle, intervalMs);
            return;
        }

        try {
            scheduleState.isRunning = true;
            await taskExecutionLogic();
        } catch (error: any) {
            console.error(`[ReportScheduler] System fault identified in job execution context [${jobId}]:`, error.message);
        } finally {
            scheduleState.isRunning = false;
            // Schedule the subsequent cycle only after the current active job resolves completely
            scheduleState.timer = setTimeout(executeCycle, intervalMs);
        }
    };

    // Instantiate and trigger the immediate initial cycle loop
    const initialTimer = setTimeout(executeCycle, intervalMs);
    activeSchedules.set(jobId, { timer: initialTimer, isRunning: false });
};

/**
 * Start Daily Sales Report schedule (Runs safely every 24 hours)
 */
export const startDailySalesSchedule = (config: ScheduleConfig): void => {
    const jobId = `daily_sales_${config.branchId}`;
    stopSchedule(jobId); // Prevent overlapping duplicates

    console.log(`[ReportScheduler] Launching Daily Sales configuration digest loop for branch tracking target: ${config.branchId}`);
    
    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    createSafeScheduledTask(jobId, async () => {
        await EmailReportService.sendDailySalesDigest({
            recipientEmails: config.recipientEmails,
            branchId: config.branchId,
            reportType: 'daily_sales',
            filters: getTodayFilters(),
        });
        console.log(`[ReportScheduler] Successfully dispatched daily analytics package to targets for branch context: ${config.branchId}`);
    }, ONE_DAY_MS);
};

/**
 * Start Weekly Summary schedule (Runs safely every 7 days)
 */
export const startWeeklySummarySchedule = (config: ScheduleConfig): void => {
    const jobId = `weekly_summary_${config.branchId}`;
    stopSchedule(jobId);

    console.log(`[ReportScheduler] Launching Weekly Summary operational digest loop for branch: ${config.branchId}`);

    const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
    createSafeScheduledTask(jobId, async () => {
        await EmailReportService.sendWeeklySummaryDigest({
            recipientEmails: config.recipientEmails,
            branchId: config.branchId,
            reportType: 'weekly_summary',
            filters: getWeekFilters(),
        });
        console.log(`[ReportScheduler] Successfully dispatched weekly summary package to targets for branch: ${config.branchId}`);
    }, ONE_WEEK_MS);
};

/**
 * Start Inventory Alert check loop (Runs safely every 6 hours)
 */
export const startInventoryAlertSchedule = (config: ScheduleConfig): void => {
    const jobId = `inventory_alert_${config.branchId}`;
    stopSchedule(jobId);

    console.log(`[ReportScheduler] Initializing 6-hour interval threshold scan for stock depletion limits inside branch: ${config.branchId}`);

    const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
    createSafeScheduledTask(jobId, async () => {
        await EmailReportService.sendInventoryAlertEmail({
            recipientEmails: config.recipientEmails,
            branchId: config.branchId,
            reportType: 'inventory_alert',
            filters: {},
        });
        console.log(`[ReportScheduler] Threshold depletion analysis cycle closed out successfully for branch: ${config.branchId}`);
    }, SIX_HOURS_MS);
};

/**
 * Force stop a target schedule and free its memory allocation
 */
export const stopSchedule = (jobId: string): boolean => {
    const scheduleState = activeSchedules.get(jobId);
    if (scheduleState) {
        clearTimeout(scheduleState.timer);
        activeSchedules.delete(jobId);
        console.log(`[ReportScheduler] Terminated operational execution pipeline cleanly for job identifier: ${jobId}`);
        return true;
    }
    return false;
};

/**
 * Critical Lifecycle Hook: Graceful shutdown sequence protecting standard process exit patterns
 */
export const stopAllSchedules = (): void => {
    console.log('[ReportScheduler] Initializing global safe tear-down sequence across all active tracking pipelines...');
    activeSchedules.forEach((scheduleState, jobId) => {
        clearTimeout(scheduleState.timer);
        console.log(`[ReportScheduler] Safely released and dropped execution context: ${jobId}`);
    });
    activeSchedules.clear();
    console.log('[ReportScheduler] All internal scheduling arrays reset to clean state.');
};

/**
 * Retreive structural matrix maps tracking currently executing internal hooks
 */
export const listActiveSchedules = (): string[] => {
    return Array.from(activeSchedules.keys());
};
