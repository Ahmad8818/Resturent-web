// server/src/app.ts
import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';

import { globalLimiter } from './middleware/rateLimiter';
import errorHandler from './middleware/errorHandler';
import AppError from './utils/AppError';

import authRoutes from './routes/authRoutes';
import categoryRoutes from './routes/categoryRoutes';
import productRoutes from './modules/product/product.routes';
import reviewRoutes from './routes/reviewRoutes';
import bookingRoutes from './routes/bookingRoutes';
import branchRoutes from './routes/branchRoutes';
import chefRoutes from './routes/chefRoutes';
import orderRoutes from './modules/order/order.routes';
import staffRoutes from './modules/staff/staff.routes';
import shiftRoutes from './modules/shift/shift.routes';
import attendanceRoutes from './modules/attendance/attendance.routes';
import leaveRoutes from './modules/leave/leave.routes';
import payrollRoutes from './modules/payroll/payroll.routes';
import userRoutes from './routes/userRoutes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import recipeRoutes from './modules/recipe/recipe.routes';
import stockRoutes from './modules/stock/stock.routes';
import tableRoutes from './routes/tableRoutes';
import attachBranch from './middleware/attachBranch';
import analyticsRoutes from './modules/analytics/analytics.routes';
import refundRoutes from './modules/refund/refund.routes';
import couponRoutes from './modules/coupon/coupon.routes';
import loyaltyRoutes from './modules/loyalty/loyalty.routes';
import deliveryRoutes from './modules/delivery/delivery.routes';
import reportsRoutes from './modules/reports/reports.routes';
import settingsRoutes from './modules/settings/settings.routes';
import restaurantRoutes from './routes/restaurantRoutes';
import managerRoutes from './modules/leave/manager/manager.routes';
import publicRoutes from './routes/publicRoutes';
import dealRoutes from './modules/deal/deal.routes';

export const createApp = ({ behindVercel = false } = {}) => {
  const app = express();
  const apiRouter = express.Router();

  app.disable('etag');
  if (behindVercel) app.set('trust proxy', 1);
  else if (process.env.BIND_HOST === '127.0.0.1') app.set('trust proxy', 'loopback');

  const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    process.env.ADMIN_URL || 'http://localhost:5174',
  ];

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-branch-id', 'x-restaurant-id', 'x-guest-token', 'idempotency-key'],
      exposedHeaders: ['Authorization'],
    }),
  );

  app.use((req, res, next) => {
    if (req.originalUrl.startsWith('/api')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    next();
  });

  app.use(['/api/orders/stripe-webhook', '/api/v1/orders/stripe-webhook'], express.raw({ type: 'application/json' }));

  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      crossOriginEmbedderPolicy: false,
    }),
  );

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'success', uptime: process.uptime() });
  });

  app.get('/api/ready', async (_req: Request, res: Response) => {
    const connection = mongoose.connection;
    if (connection.readyState === 1 && connection.db) {
      try {
        await connection.db.command({ ping: 1 }, { timeoutMS: 1500 });
        res.status(200).json({ status: 'ready' });
        return;
      } catch {
        // A failed database probe takes the API out of rotation.
      }
    }
    res.status(503).json({ status: 'unavailable' });
  });

  app.use(globalLimiter);
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());
  app.use(attachBranch);

  if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  }

  app.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'success',
      message: '🍽️ Restaurant API is running',
      version: '1.0.0',
    });
  });

  const v1Router = express.Router();
  v1Router.use('/auth', authRoutes);
  v1Router.use('/categories', categoryRoutes);
  v1Router.use('/menu', productRoutes);
  v1Router.use('/reviews', reviewRoutes);
  v1Router.use('/branches', branchRoutes);
  v1Router.use('/inventory', inventoryRoutes);
  v1Router.use('/recipes', recipeRoutes);
  v1Router.use('/stock', stockRoutes);
  v1Router.use('/bookings', bookingRoutes);
  v1Router.use('/chefs', chefRoutes);
  v1Router.use('/orders', orderRoutes());
  v1Router.use('/staff', staffRoutes);
  v1Router.use('/managers', managerRoutes);
  v1Router.use('/shifts', shiftRoutes);
  v1Router.use('/attendance', attendanceRoutes);
  v1Router.use('/leaves', leaveRoutes);
  v1Router.use('/payroll', payrollRoutes);
  v1Router.use('/tables', tableRoutes);
  v1Router.use('/users', userRoutes);
  v1Router.use('/analytics', analyticsRoutes);
  v1Router.use('/refunds', refundRoutes);
  v1Router.use('/coupons', couponRoutes);
  v1Router.use('/loyalty', loyaltyRoutes);
  v1Router.use('/delivery', deliveryRoutes);
  v1Router.use('/reports', reportsRoutes);
  v1Router.use('/settings', settingsRoutes);
  v1Router.use('/restaurants', restaurantRoutes);
  v1Router.use('/deals', dealRoutes);


  apiRouter.use('/api/v1', v1Router);
  apiRouter.use('/api', v1Router);

  // ─── PUBLIC CUSTOMER API ──────────────────────────────────────────────────
  // Intentionally unauthenticated — for customer-facing frontend.
  // Exposes: branches, menu, categories, bookings (availability+create), orders (place+status).
  // Admin CRUD is NEVER exposed here — admin uses /api/* routes above.
  apiRouter.use('/api/public', publicRoutes);
  apiRouter.use('/api/v1/public', publicRoutes);

  app.use('/', apiRouter);


  app.use((req: Request, _res: Response, next: NextFunction) => {
    next(new AppError(`Route ${req.originalUrl} not found on this server.`, 404));
  });

  app.use(errorHandler);

  return app;
};
