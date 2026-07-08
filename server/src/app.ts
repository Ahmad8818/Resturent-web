// import 'dotenv/config';
// import express, { Request, Response, NextFunction } from 'express';
// import cors from 'cors';
// import helmet from 'helmet';
// import morgan from 'morgan';
// import cookieParser from 'cookie-parser';

// import { globalLimiter } from './middleware/rateLimiter';
// import errorHandler from './middleware/errorHandler';
// import AppError from './utils/AppError';

// import authRoutes from './routes/authRoutes';
// import categoryRoutes from './routes/categoryRoutes';
// import productRoutes from './modules/product/product.routes';
// import reviewRoutes from './routes/reviewRoutes';
// import bookingRoutes from './routes/bookingRoutes';
// import branchRoutes from './routes/branchRoutes';
// import chefRoutes from './routes/chefRoutes';
// import orderRoutes from './modules/order/order.routes';
// import staffRoutes from './modules/staff/staff.routes';
// import shiftRoutes from './modules/shift/shift.routes';
// import attendanceRoutes from './modules/attendance/attendance.routes';
// import leaveRoutes from './modules/leave/leave.routes';
// import payrollRoutes from './modules/payroll/payroll.routes';
// import userRoutes from './routes/userRoutes';
// import inventoryRoutes from './modules/inventory/inventory.routes';
// import recipeRoutes from './modules/recipe/recipe.routes';
// import stockRoutes from './modules/stock/stock.routes';
// import tableRoutes from './routes/tableRoutes';
// import attachBranch from './middleware/attachBranch';
// import analyticsRoutes from './modules/analytics/analytics.routes';
// import refundRoutes from './modules/refund/refund.routes';
// import couponRoutes from './modules/coupon/coupon.routes';
// import loyaltyRoutes from './modules/loyalty/loyalty.routes';
// import deliveryRoutes from './modules/delivery/delivery.routes';
// import reportsRoutes from './modules/reports/reports.routes';
// import settingsRoutes from './modules/settings/settings.routes';
// import restaurantRoutes from './routes/restaurantRoutes';
// import managerRoutes from './modules/manager/manager.routes';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * PRODUCTION-GRADE EXPRESS + TYPESCRIPT BACKEND
//  * ═══════════════════════════════════════════════════════════════════════════════
//  *
//  * ✅ Removed: xss-clean (causes read-only property errors in modern Express)
//  * ✅ Removed: express-mongo-sanitize (tries to mutate read-only req.query)
//  * ✅ Added: Zod validation middleware (type-safe, schema-based validation)
//  *
//  * This approach is MORE SECURE because:
//  * 1. Explicitly validates input types (prevents injection attacks)
//  * 2. Type-safe (catches errors at compile time with TypeScript)
//  * 3. Automatic trimming and transformation of inputs
//  * 4. No mutations of immutable objects
//  * 5. Clear validation rules per endpoint
//  *
//  * MIDDLEWARE ORDER (CRITICAL for Express):
//  * 1. CORS (must be first)
//  * 2. Stripe Webhook (raw body)
//  * 3. Helmet (security headers)
//  * 4. Rate Limiting
//  * 5. Body Parsers (json, urlencoded)
//  * 6. Cookie Parser
//  * 7. Logger (Morgan)
//  * 8. Routes
//  * 9. Error Handler (must be last)
//  */

// export const createApp = () => {
//     const app = express();
//     const apiRouter = express.Router();

//     // ─── CORS (FIRST - must be before other middleware) ────────────────────────
//     const allowedOrigins = [
//         process.env.FRONTEND_URL || 'http://localhost:5173',
//         process.env.ADMIN_URL || 'http://localhost:5174',
//     ];

//     // app.use(
//     //     cors({
//     //         origin: allowedOrigins,
//     //         credentials: true,
//     //         methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
//     //         allowedHeaders: ['Content-Type', 'Authorization'],
//     //     }),
//     // );
//     // Handle preflight requests for all routes
//     // app.options(/.*/, cors());
    
//     app.use(
//     cors({
//         origin: allowedOrigins,

//         credentials: true,

//         methods: [
//             'GET',
//             'POST',
//             'PUT',
//             'PATCH',
//             'DELETE',
//             'OPTIONS',
//         ],

//         allowedHeaders: [
//             'Content-Type',
//             'Authorization',
//             'x-branch-id',
//             'x-restaurant-id',
//         ],

//         exposedHeaders: [
//             'Authorization',
//         ],
//     }),
// );

// // app.options(
// //     '*',
// //     cors({
// //         origin: allowedOrigins,
// //         credentials:true,
// //         allowedHeaders:[
// //             'Content-Type',
// //             'Authorization',
// //             'x-branch-id',
// //             'x-restaurant-id',
// //         ]
// //     })
// // );

//     // ─── Stripe Webhook (MUST receive raw body BEFORE express.json) ────────────
//     app.use(
//         '/api/orders/stripe-webhook',
//         express.raw({ type: 'application/json' }),
//     );

//     // ─── Security Middleware (HELMET) ──────────────────────────────────────────
//     // Helmet sets various HTTP headers for security
//     // Run before body parsers
//     app.use(
//         helmet({
//             crossOriginResourcePolicy: false,
//             crossOriginEmbedderPolicy: false,
//         }),
//     );

//     // ─── Rate Limiting ─────────────────────────────────────────────────────────
//     // Apply rate limiting globally
//     // Routes can also have specific limiters (e.g., authLimiter for login attempts)
//     app.use(globalLimiter);

//     // ─── Body Parsers (JSON & URL-encoded) ────────────────────────────────────
//     // Parse incoming JSON requests
//     app.use(express.json({ limit: '10mb' }));
//     // Parse URL-encoded form data
//     app.use(express.urlencoded({ extended: true, limit: '10mb' }));

//     // ─── Cookie Parser ────────────────────────────────────────────────────────
//     // Parse cookies for authenticated requests
//     app.use(cookieParser());

//     // ─── Attach Branch Context (Centralized Tenancy) ──────────────────────────
//     // Resolves branchId from headers, body, or defaults
//     app.use(attachBranch);

//     // ─── Logger (Morgan - development only) ───────────────────────────────────
//     // Log HTTP requests in development
//     if (process.env.NODE_ENV === 'development') {
//         app.use(morgan('dev'));
//     }

//     // ─────────────────────────────────────────────────────────────────────────
//     // ✅ NOTE: Input validation happens PER ROUTE using Zod middleware
//     //
//     // This approach is BETTER than global xss-clean or mongo-sanitize:
//     //    1. Explicitly define what each endpoint accepts
//     //    2. Type-safe validation with TypeScript
//     //    3. Automatic trimming and transformation of inputs
//     //    4. No mutation of immutable request objects (req.query is read-only)
//     //    5. Clear, maintainable, endpoint-specific security rules
//     //    6. Prevents both XSS and NoSQL injection by validating types
//     //
//     // EXAMPLE:
//     //    router.post(
//     //        '/register',
//     //        validate(registerSchema, ValidationSource.BODY),
//     //        register
//     //    );
//     // ─────────────────────────────────────────────────────────────────────────

//     // ─── Health Check ─────────────────────────────────────────────────────────
//     app.get('/', (_req: Request, res: Response) => {
//         res.status(200).json({
//             status: 'success',
//             message: '🍽️ Restaurant API is running',
//             version: '1.0.0',
//         });
//     });

//     app.get('/api/health', (_req: Request, res: Response) => {
//         res.status(200).json({ status: 'success', uptime: process.uptime() });
//     });

//     // ─── API Routes v1 ───────────────────────────────────────────────────────────
//     const v1Router = express.Router();
//     v1Router.use('/auth', authRoutes);
//     v1Router.use('/categories', categoryRoutes);
//     v1Router.use('/menu', productRoutes);
//     v1Router.use('/reviews', reviewRoutes);
//     v1Router.use('/branches', branchRoutes);
//     v1Router.use('/inventory', inventoryRoutes);
//     v1Router.use('/recipes', recipeRoutes);
//     v1Router.use('/stock', stockRoutes);
//     v1Router.use('/bookings', bookingRoutes);
//     v1Router.use('/chefs', chefRoutes);
//     v1Router.use('/orders', orderRoutes());
//     v1Router.use('/staff', staffRoutes);
//     v1Router.use('/managers', managerRoutes);
//     v1Router.use('/shifts', shiftRoutes);
//     v1Router.use('/attendance', attendanceRoutes);
//     v1Router.use('/leaves', leaveRoutes);
//     v1Router.use('/payroll', payrollRoutes);
//     v1Router.use('/tables', tableRoutes);
//     v1Router.use('/users', userRoutes);
//     v1Router.use('/analytics', analyticsRoutes);
//     v1Router.use('/refunds', refundRoutes);
//     v1Router.use('/coupons', couponRoutes);
//     v1Router.use('/loyalty', loyaltyRoutes);
//     v1Router.use('/delivery', deliveryRoutes);
//     v1Router.use('/reports', reportsRoutes);
//     v1Router.use('/settings', settingsRoutes);
//     v1Router.use('/restaurants', restaurantRoutes);
    
//     // Register versioned router
//     apiRouter.use('/api/v1', v1Router);
//     // Fallback for current clients
//     apiRouter.use('/api', v1Router);

//     app.use('/', apiRouter);

//     // ─── 404 Handler ─────────────────────────────────────────────────────────
//     app.use((req: Request, _res: Response, next: NextFunction) => {
//         next(new AppError(`Route ${req.originalUrl} not found on this server.`, 404));
//     });

//     // ─── Global Error Handler (MUST be last) ────────────────────────────────
//     app.use(errorHandler);

//     return app;
// };



// server/src/app.ts
import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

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

export const createApp = () => {
  const app = express();
  const apiRouter = express.Router();

  app.disable('etag');

  const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    process.env.ADMIN_URL || 'http://localhost:5174',
  ];

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-branch-id', 'x-restaurant-id'],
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

  app.use('/api/orders/stripe-webhook', express.raw({ type: 'application/json' }));

  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      crossOriginEmbedderPolicy: false,
    }),
  );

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

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'success', uptime: process.uptime() });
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