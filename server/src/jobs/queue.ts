// import { Queue, Worker, Job } from 'bullmq';
// import { redisConnection } from '../config/redis';

// // Define background queues
// export const attendanceQueue = new Queue('AttendanceQueue', { connection: redisConnection as any });
// export const payrollQueue = new Queue('PayrollQueue', { connection: redisConnection as any });
// export const documentQueue = new Queue('DocumentQueue', { connection: redisConnection as any });
// export const notificationQueue = new Queue('NotificationQueue', { connection: redisConnection as any });
// export const reportQueue = new Queue('ReportQueue', { connection: redisConnection as any });

// Stub export for backward compatibility (real queues commented out due to Redis setup)
export const reportQueue = {
    add: async () => ({}),
    process: () => {},
} as any;

// // Typings for job registers
// export interface JobDefinition {
//     name: string;
//     handler: (job: Job) => Promise<any>;
//     queue: Queue;
// }

// const jobsRegistry: Record<string, JobDefinition> = {};

// export const registerJob = (name: string, queue: Queue, handler: (job: Job) => Promise<any>) => {
//     jobsRegistry[name] = { name, queue, handler };
// };

// // Unified Worker configuration
// export const initWorkers = () => {
//     const queues = ['AttendanceQueue', 'PayrollQueue', 'DocumentQueue', 'NotificationQueue', 'ReportQueue'];
    
//     queues.forEach(queueName => {
//         new Worker(queueName, async (job: Job) => {
//             console.log(`🚀 Executing job [${job.name}] on queue [${queueName}] (ID: ${job.id})`);
//             const registered = jobsRegistry[job.name];
//             if (!registered) {
//                 throw new Error(`Job type '${job.name}' is not registered in the system.`);
//             }
//             return await registered.handler(job);
//         }, {
//             connection: redisConnection as any,
//             concurrency: 5
//         });
//     });
//     console.log('✅ BullMQ Workers initialized and listening.');
// };
