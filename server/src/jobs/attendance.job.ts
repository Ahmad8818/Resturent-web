// import AttendanceModel from '../modules/attendance/attendance.model';
// import { attendanceQueue, registerJob } from './queue';

// /**
//  * Nightly Job: Auto-closes any active attendance records that were not checked out.
//  */
// export const registerAttendanceJob = () => {
//     registerJob('CloseAttendance', attendanceQueue, async (job) => {
//         console.log('🌃 Running nightly CloseAttendance job...');
        
//         // Find all check-ins today without check-outs
//         const todayStart = new Date();
//         todayStart.setUTCHours(0, 0, 0, 0);

//         const openRecords = await AttendanceModel.find({
//             checkIn: { $exists: true },
//             checkOut: { $exists: false },
//             date: { $gte: todayStart }
//         });

//         console.log(`[CloseAttendance] Found ${openRecords.length} open check-in records to auto-close.`);

//         let closedCount = 0;
//         for (const record of openRecords) {
//             // Auto check-out 9 hours after check-in, or end of day
//             const checkOutTime = new Date(record.checkIn!.getTime() + 9 * 60 * 60 * 1000);
            
//             record.checkOut = checkOutTime;
//             record.workingHours = 9;
//             record.notes = (record.notes || '') + ' [Auto-closed by System at end of day]';
//             await record.save();
//             closedCount++;
//         }

//         return { closedCount };
//     });
// };
