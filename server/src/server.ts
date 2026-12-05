import 'dotenv/config';
import http from 'http';
import { createApp } from './app';
import connectDb from './config/connectDb';
import { validateProductionConfig } from './config/production';
import { validateDefaultTenancy } from './utils/tenancyValidator';
import SocketManager from './websocket/socketManager';

import { startReservationCleanupJob } from './modules/stock/stockReservation.cleanup';
import { startExpiryCron } from './modules/inventory/expiryCron';
// import { initWorkers } from './jobs/queue';
// import { registerAttendanceJob } from './jobs/attendance.job';
// import { registerDocumentJob } from './jobs/document.job';
// import { registerPayrollJob } from './jobs/payroll.job';
// import { registerReportJob } from './jobs/report.job';
// import { registerNotificationJob } from './jobs/notification.job';

const PORT = process.env.PORT || 3000;

const app = createApp();
const httpServer = http.createServer(app);
let socketManager: SocketManager;

const startServer = async () => {
  try {
    validateProductionConfig(process.env);
    await connectDb();

    await validateDefaultTenancy();

    socketManager = new SocketManager(httpServer);
    (global as any).socketManager = socketManager;

    startReservationCleanupJob();
    startExpiryCron();

    // Initialize background jobs & workers
    // registerAttendanceJob();
    // registerDocumentJob();
    // registerPayrollJob();
    // registerReportJob();
    // registerNotificationJob();
    // initWorkers();

    httpServer.listen({ port: Number(PORT), host: process.env.BIND_HOST }, () => {
      console.log(`\n🍽️  Restaurant API running on http://localhost:${PORT}`);
      console.log(`🌍  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`⚡ WebSocket (Socket.io) enabled\n`);
    });
  } catch (error) {
    console.error('❌  Server startup failed:', error);
    process.exit(1);
  }
};

process.on('unhandledRejection', (err: Error) => {
  console.error('💥  UNHANDLED REJECTION:', err.message);
  process.exit(1);
});

process.on('uncaughtException', (err: Error) => {
  console.error('💥  UNCAUGHT EXCEPTION:', err.message);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('🛑  SIGTERM received. Shutting down gracefully...');
  if (socketManager) {
    socketManager.getIO().close();
  }
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

startServer();

export default app;
