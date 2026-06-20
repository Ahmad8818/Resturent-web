// import { payrollService } from '../modules/payroll/payroll.service';
// import BranchModel from '../models/Branch';
// import { payrollQueue, registerJob } from './queue';

// export const registerPayrollJob = () => {
//     registerJob('GenerateMonthlyPayroll', payrollQueue, async (job) => {
//         const { period } = job.data as { period: string };
//         if (!period) throw new Error('Period (YYYY-MM) is required data for GenerateMonthlyPayroll job.');

//         console.log(`💵 Running GenerateMonthlyPayroll job for period ${period}...`);
        
//         // Find all active branches
//         const branches = await BranchModel.find({ isActive: true });
//         console.log(`[GenerateMonthlyPayroll] Found ${branches.length} active branches to process.`);

//         let processedBranches = 0;
//         for (const branch of branches) {
//             try {
//                 // Call payroll service to generate for this branch and period
//                 // Set system user or superadmin ID as processing author
//                 const processedBySystemUserId = '000000000000000000000000'; // System placeholder
//                 await payrollService.generatePayroll(
//                     branch.restaurantId.toString(), 
//                     branch._id.toString(), 
//                     period, 
//                     processedBySystemUserId
//                 );
//                 processedBranches++;
//             } catch (err) {
//                 console.error(`[GenerateMonthlyPayroll] Failed for branch ${branch._id}:`, err);
//             }
//         }

//         return { processedBranches };
//     });
// };
