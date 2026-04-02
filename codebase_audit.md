# Codebase Audit

## Project Structure
```
server
├── src
│   ├── config
│   │   ├── cloudinary.ts
│   │   ├── connectDb.ts
│   │   └── stripe.ts
│   ├── controllers
│   │   ├── authController.ts
│   │   ├── bookingController.ts
│   │   ├── categoryController.ts
│   │   ├── chefController.ts
│   │   ├── menuController.ts
│   │   ├── orderController.ts
│   │   ├── reviewController.ts
│   │   ├── tableController.ts
│   │   └── userController.ts
│   ├── middleware
│   │   ├── errorHandler.ts
│   │   ├── multer.ts
│   │   ├── protect.ts
│   │   ├── rateLimiter.ts
│   │   ├── restrictTo.ts
│   │   └── validate.ts
│   ├── models
│   │   ├── Category.ts
│   │   ├── Chef.ts
│   │   ├── Idempotency.ts
│   │   ├── MenuItem.ts
│   │   ├── Order.ts
│   │   ├── Review.ts
│   │   ├── Table.ts
│   │   ├── TableBooking.ts
│   │   └── User.ts
│   ├── routes
│   │   ├── authRoutes.ts
│   │   ├── authRoutesExample.ts
│   │   ├── bookingRoutes.ts
│   │   ├── categoryRoutes.ts
│   │   ├── chefRoutes.ts
│   │   ├── menuRoutes.ts
│   │   ├── orderRoutes.ts
│   │   ├── reviewRoutes.ts
│   │   ├── tableRoutes.ts
│   │   └── userRoutes.ts
│   ├── schemas
│   │   ├── additionalSchemas.ts
│   │   └── authSchemas.ts
│   ├── services
│   │   ├── cloudinaryService.ts
│   │   └── orderService.ts
│   ├── types
│   │   └── express.d.ts
│   ├── utils
│   │   ├── apiFeatures.ts
│   │   ├── AppError.ts
│   │   ├── asyncHandler.ts
│   │   ├── email.ts
│   │   └── generateToken.ts
│   ├── app.ts
│   ├── server.ts
│   ├── tmp_list_users.ts
│   └── verify_deletion.ts
├── package.json
├── tsconfig.json
└── vercel.json
client
├── public
├── src
│   ├── assets
│   ├── components
│   │   ├── Checkout
│   │   │   └── OrderSummary.tsx
│   │   ├── common
│   │   │   ├── animated-content.tsx
│   │   │   ├── cart-drawer.tsx
│   │   │   ├── footer.tsx
│   │   │   ├── FormField.tsx
│   │   │   └── navbar.tsx
│   │   ├── Map
│   │   │   ├── DeliveryMap.tsx
│   │   │   └── LocationMarker.tsx
│   │   ├── ProductDetail
│   │   │   ├── IngredientsList.tsx
│   │   │   ├── ProductCarousel.tsx
│   │   │   ├── ProductInfo.tsx
│   │   │   ├── RelatedProducts.tsx
│   │   │   ├── ReviewsList.tsx
│   │   │   └── WriteReviewForm.tsx
│   │   ├── Reservation
│   │   │   ├── PaymentSection.tsx
│   │   │   └── ReservationForm.tsx
│   │   ├── sections
│   │   │   ├── about.tsx
│   │   │   ├── booking.tsx
│   │   │   ├── hero.tsx
│   │   │   ├── menu.tsx
│   │   │   └── offers.tsx
│   │   ├── TableCategory
│   │   │   └── CategoryCard.tsx
│   │   ├── TableLayout
│   │   │   ├── TableCard.tsx
│   │   │   └── TableGrid.tsx
│   │   ├── Topbar
│   │   └── ui
│   │       ├── Alert.tsx
│   │       └── button.tsx
│   ├── config
│   │   └── api.ts
│   ├── context
│   │   ├── AuthContext.tsx
│   │   └── CartContext.tsx
│   ├── data
│   │   └── menu.ts
│   ├── hooks
│   │   └── useAuth.ts
│   ├── layouts
│   │   └── root-layout.tsx
│   ├── lib
│   │   └── utils.ts
│   ├── pages
│   │   ├── AboutPage.tsx
│   │   ├── AccountPage.tsx
│   │   ├── BookTablePage.tsx
│   │   ├── CheckoutPage.tsx
│   │   ├── ChefDetailPage.tsx
│   │   ├── ChefsPage.tsx
│   │   ├── ForgotPasswordPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── OrderTracking.tsx
│   │   ├── ProductDetailPage.tsx
│   │   ├── ResetPasswordPage.tsx
│   │   ├── SignupPage.tsx
│   │   ├── UserProfile.tsx
│   │   └── VerifyEmailPage.tsx
│   ├── routes
│   │   └── ProtectedRoute.tsx
│   ├── services
│   │   ├── apiSimulator.ts
│   │   └── orderStatusPoller.ts
│   ├── store
│   │   ├── cartStore.ts
│   │   └── productStore.ts
│   ├── stores
│   │   ├── useAuthStore.ts
│   │   ├── useCartStore.ts
│   │   ├── useLocationStore.ts
│   │   └── useReservationStore.ts
│   ├── styles
│   ├── types
│   │   └── order.ts
│   ├── utils
│   │   ├── deliveryFeeCalculator.ts
│   │   ├── distanceCalculator.ts
│   │   ├── dummyProducts.ts
│   │   ├── reservationFeeLogic.ts
│   │   └── reverseGeocode.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── swiper.d.ts
│   └── vite-env.d.ts
├── eslint.config.js
├── package.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
admin
├── src
│   ├── components
│   │   ├── ui
│   │   │   ├── Cards.tsx
│   │   │   ├── GlassCard.tsx
│   │   │   └── StatusDropdown.tsx
│   │   ├── Alert.tsx
│   │   ├── CanAccess.tsx
│   │   ├── Filters.tsx
│   │   ├── FormField.tsx
│   │   ├── Modal.tsx
│   │   ├── Pagination.tsx
│   │   └── Table.tsx
│   ├── config
│   │   └── api.ts
│   ├── context
│   │   └── AuthContext.tsx
│   ├── hooks
│   │   ├── booking
│   │   │   └── index.ts
│   │   ├── category
│   │   │   └── index.ts
│   │   ├── chef
│   │   │   └── index.ts
│   │   ├── dashboard
│   │   │   └── index.ts
│   │   ├── menu
│   │   │   └── index.ts
│   │   ├── order
│   │   │   └── index.ts
│   │   ├── review
│   │   │   └── index.ts
│   │   ├── table
│   │   │   └── index.ts
│   │   ├── user
│   │   │   └── index.ts
│   │   └── useAuth.ts
│   ├── layouts
│   │   ├── Sidebar.tsx
│   │   └── TopNav.tsx
│   ├── pages
│   │   ├── AccountPage.tsx
│   │   ├── AddProductModal.tsx
│   │   ├── AnalyticsView.tsx
│   │   ├── BookingManagementView.tsx
│   │   ├── BookingsView.tsx
│   │   ├── CategoriesView.tsx
│   │   ├── ChefsView.tsx
│   │   ├── CustomersView.tsx
│   │   ├── DashboardView.tsx
│   │   ├── ForgotPasswordPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── OrdersView.tsx
│   │   ├── PlaceholderViews.tsx
│   │   ├── ProductsView.tsx
│   │   ├── ResetPasswordPage.tsx
│   │   ├── ReviewsView.tsx
│   │   ├── SignupPage.tsx
│   │   ├── UnauthorizedPage.tsx
│   │   └── VerifyEmailPage.tsx
│   ├── routes
│   │   └── ProtectedRoute.tsx
│   ├── services
│   │   ├── authApi.ts
│   │   ├── bookingService.ts
│   │   ├── categoryService.ts
│   │   ├── chefService.ts
│   │   ├── customerService.ts
│   │   ├── menuService.ts
│   │   ├── orderService.ts
│   │   ├── reviewService.ts
│   │   └── tableService.ts
│   ├── store
│   │   └── AppContext.tsx
│   ├── types
│   │   └── index.ts
│   ├── utils
│   │   └── mockData.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Source Code

### server/package.json

```json
{
  "name": "restaurant-backend",
  "version": "1.0.0",
  "description": "Production-ready Restaurant Backend API – Node.js + Express + MongoDB + TypeScript",
  "main": "dist/server.js",
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "start:prod": "NODE_ENV=production node dist/server.js",
    "type-check": "tsc --noEmit"
  },
  "keywords": [
    "restaurant",
    "backend",
    "typescript",
    "express",
    "mongodb"
  ],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cloudinary": "^2.7.0",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^5.2.1",
    "express-rate-limit": "^7.5.0",
    "helmet": "^8.1.0",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.13.2",
    "morgan": "^1.10.0",
    "multer": "^1.4.5-lts.2",
    "nodemailer": "^8.0.2",
    "streamifier": "^0.1.1",
    "stripe": "^17.7.0",
    "zod": "^4.3.6"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/cookie-parser": "^1.4.8",
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.1",
    "@types/jsonwebtoken": "^9.0.9",
    "@types/morgan": "^1.9.9",
    "@types/multer": "^1.4.12",
    "@types/node": "^22.14.0",
    "@types/nodemailer": "^6.4.17",
    "@types/streamifier": "^0.1.2",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.8.3"
  }
}

```

### server/src/app.ts

```typescript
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
import menuRoutes from './routes/menuRoutes';
import reviewRoutes from './routes/reviewRoutes';
import bookingRoutes from './routes/bookingRoutes';
import chefRoutes from './routes/chefRoutes';
import createOrderRouter from './routes/orderRoutes';
import userRoutes from './routes/userRoutes';
import tableRoutes from './routes/tableRoutes';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PRODUCTION-GRADE EXPRESS + TYPESCRIPT BACKEND
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * ✅ Removed: xss-clean (causes read-only property errors in modern Express)
 * ✅ Removed: express-mongo-sanitize (tries to mutate read-only req.query)
 * ✅ Added: Zod validation middleware (type-safe, schema-based validation)
 *
 * This approach is MORE SECURE because:
 * 1. Explicitly validates input types (prevents injection attacks)
 * 2. Type-safe (catches errors at compile time with TypeScript)
 * 3. Automatic trimming and transformation of inputs
 * 4. No mutations of immutable objects
 * 5. Clear validation rules per endpoint
 *
 * MIDDLEWARE ORDER (CRITICAL for Express):
 * 1. CORS (must be first)
 * 2. Stripe Webhook (raw body)
 * 3. Helmet (security headers)
 * 4. Rate Limiting
 * 5. Body Parsers (json, urlencoded)
 * 6. Cookie Parser
 * 7. Logger (Morgan)
 * 8. Routes
 * 9. Error Handler (must be last)
 */

export const createApp = () => {
    const app = express();

    // ─── CORS (FIRST - must be before other middleware) ────────────────────────
    const allowedOrigins = [
        process.env.FRONTEND_URL || 'http://localhost:5173',
        process.env.ADMIN_URL || 'http://localhost:5174',
    ];

    app.use(
        cors({
            origin: allowedOrigins,
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization'],
        }),
    );
    // Handle preflight requests for all routes
    app.options(/.*/, cors());

    // ─── Stripe Webhook (MUST receive raw body BEFORE express.json) ────────────
    app.use(
        '/api/orders/stripe-webhook',
        express.raw({ type: 'application/json' }),
    );

    // ─── Security Middleware (HELMET) ──────────────────────────────────────────
    // Helmet sets various HTTP headers for security
    // Run before body parsers
    app.use(
        helmet({
            crossOriginResourcePolicy: false,
            crossOriginEmbedderPolicy: false,
        }),
    );

    // ─── Rate Limiting ─────────────────────────────────────────────────────────
    // Apply rate limiting globally
    // Routes can also have specific limiters (e.g., authLimiter for login attempts)
    app.use(globalLimiter);

    // ─── Body Parsers (JSON & URL-encoded) ────────────────────────────────────
    // Parse incoming JSON requests
    app.use(express.json({ limit: '10mb' }));
    // Parse URL-encoded form data
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // ─── Cookie Parser ────────────────────────────────────────────────────────
    // Parse cookies for authenticated requests
    app.use(cookieParser());

    // ─── Logger (Morgan - development only) ───────────────────────────────────
    // Log HTTP requests in development
    if (process.env.NODE_ENV === 'development') {
        app.use(morgan('dev'));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // ✅ NOTE: Input validation happens PER ROUTE using Zod middleware
    //
    // This approach is BETTER than global xss-clean or mongo-sanitize:
    //    1. Explicitly define what each endpoint accepts
    //    2. Type-safe validation with TypeScript
    //    3. Automatic trimming and transformation of inputs
    //    4. No mutation of immutable request objects (req.query is read-only)
    //    5. Clear, maintainable, endpoint-specific security rules
    //    6. Prevents both XSS and NoSQL injection by validating types
    //
    // EXAMPLE:
    //    router.post(
    //        '/register',
    //        validate(registerSchema, ValidationSource.BODY),
    //        register
    //    );
    // ─────────────────────────────────────────────────────────────────────────

    // ─── Health Check ─────────────────────────────────────────────────────────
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

    // ─── API Routes ───────────────────────────────────────────────────────────
    app.use('/api/auth', authRoutes);
    app.use('/api/categories', categoryRoutes);
    app.use('/api/menu', menuRoutes);
    app.use('/api/reviews', reviewRoutes);
    app.use('/api/orders', createOrderRouter());
    app.use('/api/bookings', bookingRoutes);
    app.use('/api/chefs', chefRoutes);
    app.use('/api/tables', tableRoutes);
    app.use('/api/users', userRoutes);

    // ─── 404 Handler ─────────────────────────────────────────────────────────
    app.use((req: Request, _res: Response, next: NextFunction) => {
        next(new AppError(`Route ${req.originalUrl} not found on this server.`, 404));
    });

    // ─── Global Error Handler (MUST be last) ────────────────────────────────
    app.use(errorHandler);

    return app;
};

```

### server/src/config/cloudinary.ts

```typescript
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

export default cloudinary;

```

### server/src/config/connectDb.ts

```typescript
import mongoose from 'mongoose';

const connectDb = async (): Promise<void> => {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI is not defined in environment variables');
    }
    await mongoose.connect(uri);
    console.log('✅  MongoDB Connected Successfully');
};

export default connectDb;

```

### server/src/config/stripe.ts

```typescript
import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not defined in environment variables');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-02-24.acacia',
});

export default stripe;

```

### server/src/controllers/authController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import UserModel from '../models/User';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/generateToken';
import { sendEmail, verifyEmailTemplate, forgotPasswordTemplate } from '../utils/email';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// ─── Cookie Options ────────────────────────────────────────────────────────────
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'none' as const,
};

// ─── POST /api/auth/register ───────────────────────────────────────────────────
export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return next(new AppError('Please provide name, email, and password.', 400));
    }

    const existing = await UserModel.findOne({ email });
    if (existing) return next(new AppError('An account with this email already exists.', 409));

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const user = await UserModel.create({
        name,
        email,
        password,
        otp,
        otpExpires: Date.now() + 10 * 60 * 1000, // 10 min
    });

    await sendEmail({
        to: email,
        subject: 'Verify your email – Restaurant App',
        html: verifyEmailTemplate(name, otp),
    });

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await UserModel.findByIdAndUpdate(user._id, { refresh_token: refreshToken });

    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(201).json({
        success: true,
        message: 'Registered successfully! Please check your email to verify your account.',
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            accessToken,
        },
    });
});

// ─── POST /api/auth/verify-email ──────────────────────────────────────────────
export const verifyEmail = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) return next(new AppError('User not found.', 404));

    if (user.otp !== otp) return next(new AppError('Invalid OTP.', 400));
    if (!user.otpExpires || user.otpExpires < new Date())
        return next(new AppError('OTP has expired. Please request a new one.', 400));

    user.verify_email = true;
    user.otp = null;
    user.otpExpires = null;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: 'Email verified successfully.',
        data: null,
    });
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppError('Please provide email and password.', 400));
    }

    const user = await UserModel.findOne({ email }).select('+password');
    if (!user) return next(new AppError('Invalid email or password.', 401));

    if (!user.verify_email)
        return next(new AppError('Please verify your email before logging in.', 401));

    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) return next(new AppError('Invalid email or password.', 401));

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await UserModel.findByIdAndUpdate(user._id, {
        last_login_date: new Date(),
        refresh_token: refreshToken,
    });

    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(200).json({
        success: true,
        message: 'Logged in successfully.',
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
            },
            accessToken,
        },
    });
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
export const logout = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (userId) {
        await UserModel.findByIdAndUpdate(userId, { refresh_token: '' });
    }

    res.clearCookie('accessToken', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);

    res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
        data: null,
    });
});

// ─── POST /api/auth/forgot-password ───────────────────────────────────────────
export const forgotPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;
    const user = await UserModel.findOne({ email });
    // Always respond with 200 to prevent email enumeration
    if (!user) {
        return res.status(200).json({
            success: true,
            message: 'If an account exists for this email, you will receive a reset OTP.',
            data: null,
        });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await sendEmail({
        to: email,
        subject: 'Password Reset OTP – Restaurant App',
        html: forgotPasswordTemplate(user.name, otp),
    });

    res.status(200).json({
        success: true,
        message: 'If an account exists for this email, you will receive a reset OTP.',
        data: null,
    });
});

// ─── POST /api/auth/reset-password ────────────────────────────────────────────
export const resetPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp, newPassword } = req.body;

    const user = await UserModel.findOne({ email }).select('+password');
    if (!user) return next(new AppError('User not found.', 404));
    if (user.otp !== otp) return next(new AppError('Invalid OTP.', 400));
    if (!user.otpExpires || user.otpExpires < new Date())
        return next(new AppError('OTP has expired. Please request a new one.', 400));

    user.password = newPassword;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.status(200).json({
        success: true,
        message: 'Password reset successfully. Please log in.',
        data: null,
    });
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
export const getMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserModel.findById(req.user?._id).select('-password -otp -otpExpires -refresh_token');
    res.status(200).json({
        success: true,
        message: 'Profile fetched successfully.',
        data: user,
    });
});

// ─── PATCH /api/auth/update-profile ───────────────────────────────────────────
export const updateProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, phone, address } = req.body;

    // Disallow password changes via this route
    if (req.body.password) {
        return next(new AppError('This route is not for password updates. Use /reset-password.', 400));
    }

    const updated = await UserModel.findByIdAndUpdate(
        req.user?._id,
        { name, phone, address },
        { new: true, runValidators: true },
    ).select('-password -otp -otpExpires -refresh_token');

    res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        data: updated,
    });
});

// ─── PATCH /api/auth/update-avatar ────────────────────────────────────────────
export const updateAvatar = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) return next(new AppError('Please upload an image file.', 400));

    const user = await UserModel.findById(req.user?._id);
    if (!user) return next(new AppError('User not found.', 404));

    // Delete old avatar from Cloudinary if it exists
    if (user.avatar?.public_id) {
        await deleteImage(user.avatar.public_id);
    }

    const uploadResult = await uploadImage(req.file.buffer, 'restaurant/avatars');
    user.avatar = uploadResult;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: 'Avatar updated successfully.',
        data: { avatar: uploadResult.url },
    });
});

// ─── POST /api/auth/google ─────────────────────────────────────────────────────
export const googleAuth = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, avatar } = req.body;

    let user = await UserModel.findOne({ email });

    if (!user) {
        user = await UserModel.create({
            name,
            email,
            password: `google_${Date.now()}`,
            avatar: { url: avatar, public_id: '' },
            signUpWithGoogle: true,
            verify_email: true,
            role: 'user',
        });
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await UserModel.findByIdAndUpdate(user._id, {
        last_login_date: new Date(),
        refresh_token: refreshToken,
    });

    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(200).json({
        success: true,
        message: 'Logged in with Google successfully.',
        data: {
            user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
            accessToken,
        },
    });
});

// ─── POST /api/auth/refresh-token ─────────────────────────────────────────────
export const refreshToken = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) return next(new AppError('No refresh token provided.', 401));

    const decoded = verifyToken(token);
    const user = await UserModel.findById(decoded.id);
    if (!user || user.refresh_token !== token)
        return next(new AppError('Invalid refresh token. Please log in again.', 401));

    const newAccessToken = generateAccessToken(user._id.toString());

    res.cookie('accessToken', newAccessToken, cookieOptions);
    res.status(200).json({
        success: true,
        message: 'Token refreshed successfully.',
        data: { accessToken: newAccessToken },
    });
});

```

### server/src/controllers/bookingController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableBookingModel from '../models/TableBooking';
import TableModel from '../models/Table';

// ─── POST /api/bookings ────────────────────────────────────────────────────────
export const createBooking = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, phone, date, time, guests, tableId, tableType, specialRequest } = req.body;

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    let assignedTableId = tableId;

    // 1. If no tableId provided, find an available table of the requested type/capacity
    if (!assignedTableId) {
        const potentialTables = await TableModel.find({
            isActive: true,
            capacity: { $gte: guests },
            ...(tableType ? { type: tableType } : {})
        });

        // Check availability for each potential table
        for (const table of potentialTables) {
            const overlapping = await TableBookingModel.findOne({
                table: table._id,
                date: bookingDate,
                time,
                status: { $in: ['confirmed', 'pending'] }
            });

            if (!overlapping) {
                assignedTableId = table._id;
                break;
            }
        }
    } else {
        // 2. If tableId provided, verify it's available
        const overlapping = await TableBookingModel.findOne({
            table: assignedTableId,
            date: bookingDate,
            time,
            status: { $in: ['confirmed', 'pending'] }
        });

        if (overlapping) {
            return next(new AppError('This table is already booked for the selected time.', 400));
        }
    }

    if (!assignedTableId) {
        return next(new AppError('No tables available for the selected time and guest count.', 400));
    }

    const booking = await TableBookingModel.create({
        user: req.user?._id,
        table: assignedTableId,
        name,
        email,
        phone,
        date: bookingDate,
        time,
        guests,
        tableType,
        specialRequest,
    });

    res.status(201).json({
        success: true,
        message: 'Table reservation created! We will confirm shortly.',
        data: booking,
    });
});

// ─── GET /api/bookings/my-bookings ────────────────────────────────────────────
export const getMyBookings = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);

    const [total, bookings] = await Promise.all([
        TableBookingModel.countDocuments({ user: req.user?._id }),
        TableBookingModel.find({ user: req.user?._id })
            .populate('table')
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
    ]);

    res.status(200).json({
        success: true,
        message: 'My bookings fetched successfully.',
        data: {
            bookings,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── GET /api/bookings (admin) ────────────────────────────────────────────────
export const getAllBookings = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const status = req.query.status as string | undefined;

    const query = status ? { status } : {};

    const [total, bookings] = await Promise.all([
        TableBookingModel.countDocuments(query),
        TableBookingModel.find(query)
            .populate('user', 'name email rounded')
            .populate('table')
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
    ]);

    res.status(200).json({
        success: true,
        message: 'All bookings fetched successfully.',
        data: {
            bookings,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── PATCH /api/bookings/:id/status (admin) ───────────────────────────────────
export const updateBookingStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
        return next(new AppError(`Invalid status. Valid values: ${validStatuses.join(', ')}`, 400));
    }

    const booking = await TableBookingModel.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true },
    );
    if (!booking) return next(new AppError('Booking not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Booking status updated successfully.',
        data: booking,
    });
});

// ─── DELETE /api/bookings/:id (admin) ────────────────────────────────────────
export const deleteBooking = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const booking = await TableBookingModel.findByIdAndDelete(req.params.id);
    if (!booking) return next(new AppError('Booking not found.', 404));
    res.status(200).json({
        success: true,
        message: 'Booking deleted successfully.',
        data: null,
    });
});

```

### server/src/controllers/categoryController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import CategoryModel from '../models/Category';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// Removed local uploadToCloudinary helper

// ─── GET /api/categories ───────────────────────────────────────────────────────
export const getAllCategories = asyncHandler(async (_req: Request, res: Response) => {
    const categories = await CategoryModel.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({
        success: true,
        message: 'Categories fetched successfully.',
        data: {
            categories,
            results: categories.length,
        },
    });
});

// ─── GET /api/categories/:id ──────────────────────────────────────────────────
export const getCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category || !category.isActive) {
        return next(new AppError('Category not found.', 404));
    }
    res.status(200).json({
        success: true,
        message: 'Category fetched successfully.',
        data: category,
    });
});

// ─── POST /api/categories ─────────────────────────────────────────────────────
export const createCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name } = req.body;
    if (!name) return next(new AppError('Category name is required.', 400));

    if (req.file) {
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/categories');
    }

    const category = await CategoryModel.create(req.body);
    res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        data: category,
    });
});

// ─── PATCH /api/categories/:id ────────────────────────────────────────────────
export const updateCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category) return next(new AppError('Category not found.', 404));

    if (req.file) {
        // Delete old image from Cloudinary safely
        if (category.image?.public_id) {
            await deleteImage(category.image.public_id);
        }
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/categories');
    }

    const updated = await CategoryModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        success: true,
        message: 'Category updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/categories/:id (hard delete) ────────────────────────────────
export const deleteCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const category = await CategoryModel.findById(req.params.id);
    if (!category) return next(new AppError('Category not found.', 404));

    try {
        // 1. Delete image from Cloudinary if it exists
        if (category.image?.public_id) {
            await deleteImage(category.image.public_id);
        }

        // 2. Permanently delete from database
        await CategoryModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Category and associated image deleted permanently.',
            data: null,
        });
    } catch (error) {
        console.error('Delete Error:', error);
        return next(new AppError('Failed to delete category and associated media.', 500));
    }
});

```

### server/src/controllers/chefController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import ChefModel from '../models/Chef';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// Removed local uploadToCloudinary helper

// ─── GET /api/chefs ────────────────────────────────────────────────────────────
export const getAllChefs = asyncHandler(async (_req: Request, res: Response) => {
    const chefs = await ChefModel.find({ isActive: true }).sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        message: 'Chefs fetched successfully.',
        data: {
            chefs,
            results: chefs.length,
        },
    });
});

// ─── GET /api/chefs/:id ────────────────────────────────────────────────────────
export const getChef = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const chef = await ChefModel.findOne({ _id: req.params.id, isActive: true });
    if (!chef) return next(new AppError('Chef not found.', 404));
    res.status(200).json({
        success: true,
        message: 'Chef fetched successfully.',
        data: chef,
    });
});

// ─── POST /api/chefs (admin) ──────────────────────────────────────────────────
export const createChef = asyncHandler(async (req: Request, res: Response) => {
    if (req.file) {
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/chefs');
    }

    // Parse embedded JSON fields if sent as form-data strings
    if (typeof req.body.signatureDishes === 'string') {
        try { req.body.signatureDishes = JSON.parse(req.body.signatureDishes); } catch { req.body.signatureDishes = []; }
    }
    if (typeof req.body.awards === 'string') {
        try { req.body.awards = JSON.parse(req.body.awards); } catch { req.body.awards = []; }
    }
    if (typeof req.body.socialLinks === 'string') {
        try { req.body.socialLinks = JSON.parse(req.body.socialLinks); } catch { req.body.socialLinks = {}; }
    }

    const chef = await ChefModel.create(req.body);
    res.status(201).json({
        success: true,
        message: 'Chef created successfully.',
        data: chef,
    });
});

// ─── PATCH /api/chefs/:id (admin) ─────────────────────────────────────────────
export const updateChef = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const chef = await ChefModel.findById(req.params.id);
    if (!chef) return next(new AppError('Chef not found.', 404));

    if (req.file) {
        if (chef.image?.public_id) {
            await deleteImage(chef.image.public_id);
        }
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/chefs');
    }

    if (typeof req.body.signatureDishes === 'string') {
        try { req.body.signatureDishes = JSON.parse(req.body.signatureDishes); } catch { /* keep original */ }
    }

    const updated = await ChefModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        success: true,
        message: 'Chef updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/chefs/:id (admin – permanent delete) ─────────────────────────
export const deleteChef = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const chef = await ChefModel.findById(req.params.id);
    if (!chef) return next(new AppError('Chef not found.', 404));

    try {
        // 1. Delete image from Cloudinary if it exists
        if (chef.image?.public_id) {
            await deleteImage(chef.image.public_id);
        }

        // 2. Permanently delete from database
        await ChefModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Chef and associated image deleted permanently from both systems.',
            data: null,
        });
    } catch (error) {
        console.error('Delete Error:', error);
        return next(new AppError('Failed to delete chef and associated media.', 500));
    }
});

```

### server/src/controllers/menuController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import MenuItemModel from '../models/MenuItem';
import ApiFeatures from '../utils/apiFeatures';
import { uploadImage, deleteImage } from '../services/cloudinaryService';

// Removed local uploadToCloudinary helper

// ─── GET /api/menu ─────────────────────────────────────────────────────────────
export const getAllMenuItems = asyncHandler(async (req: Request, res: Response) => {
    const baseQuery = MenuItemModel.find({ isAvailable: true }).populate('category', 'name image');
    const features = new ApiFeatures(baseQuery, req.query as Record<string, string>)
        .filter()
        .search()
        .sort()
        .limitFields()
        .paginate();

    const items = await features.query;
    const total = await MenuItemModel.countDocuments({ isAvailable: true });

    res.status(200).json({
        success: true,
        message: 'Menu items fetched successfully.',
        data: {
            items,
            total,
            results: items.length,
        },
    });
});

// ─── GET /api/menu/featured ────────────────────────────────────────────────────
export const getFeaturedItems = asyncHandler(async (_req: Request, res: Response) => {
    const items = await MenuItemModel.find({ isAvailable: true, averageRating: { $gte: 4 } })
        .populate('category', 'name')
        .sort({ averageRating: -1 })
        .limit(8);

    res.status(200).json({
        success: true,
        message: 'Featured items fetched successfully.',
        data: {
            items,
            results: items.length,
        },
    });
});

// ─── GET /api/menu/:id ─────────────────────────────────────────────────────────
export const getMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id).populate('category', 'name image');
    if (!item || !item.isAvailable) {
        return next(new AppError('Menu item not found.', 404));
    }
    res.status(200).json({
        success: true,
        message: 'Menu item fetched successfully.',
        data: item,
    });
});

// ─── POST /api/menu ────────────────────────────────────────────────────────────
export const createMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) return next(new AppError('Item image is required.', 400));

    const uploadResult = await uploadImage(req.file.buffer, 'restaurant/menu');

    // Parse arrays sent as JSON strings from form-data
    if (typeof req.body.ingredients === 'string') {
        try { req.body.ingredients = JSON.parse(req.body.ingredients); } catch { req.body.ingredients = []; }
    }
    if (typeof req.body.tags === 'string') {
        try { req.body.tags = JSON.parse(req.body.tags); } catch { req.body.tags = []; }
    }

    const item = await MenuItemModel.create({ ...req.body, image: uploadResult });
    res.status(201).json({
        success: true,
        message: 'Menu item created successfully.',
        data: item,
    });
});

// ─── PATCH /api/menu/:id ───────────────────────────────────────────────────────
export const updateMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id);
    if (!item) return next(new AppError('Menu item not found.', 404));

    if (req.file) {
        // Remove old image from Cloudinary safely
        if (item.image?.public_id) {
            await deleteImage(item.image.public_id);
        }
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/menu');
    }

    const updated = await MenuItemModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    res.status(200).json({
        success: true,
        message: 'Menu item updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/menu/:id (hard delete) ───────────────────────────────────────
export const deleteMenuItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const item = await MenuItemModel.findById(req.params.id);
    if (!item) return next(new AppError('Menu item not found.', 404));

    try {
        // 1. Delete associated image from Cloudinary
        if (item.image?.public_id) {
            await deleteImage(item.image.public_id);
        }

        // 2. Permanently delete from database
        await MenuItemModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Menu item deleted successfully from both DB and Cloudinary.',
            data: null,
        });
    } catch (error) {
        console.error('Delete Error:', error);
        return next(new AppError('Failed to delete menu item. Please try again.', 500));
    }
});

```

### server/src/controllers/orderController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import OrderModel, { IOrder } from '../models/Order';
import MenuItemModel from '../models/MenuItem';
import UserModel from '../models/User';
import stripe from '../config/stripe';
import OrderService from '../services/orderService';
import IdempotencyModel from '../models/Idempotency';

// ─── POST /api/orders ──────────────────────────────────────────────────────────
export const createOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { items, deliveryAddress, paymentMethod, specialInstructions, orderCode, restaurantId } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new AppError('Order must contain at least one item.', 400));
    }

    if (!orderCode) {
        return next(new AppError('Order code is required.', 400));
    }

    // 1. Idempotency Extraction
    // Fallback to orderCode if frontend hasn't implemented the header yet
    const idempotencyKey = (req.headers['idempotency-key'] as string) || `order-${orderCode}`;

    // 2. Exact-Match Idempotency Check (Prevents double-charging or duplicate orders)
    const existingReq = await IdempotencyModel.findOne({ key: idempotencyKey });
    if (existingReq) {
        return res.status(200).json({
            success: true,
            message: 'Order already processed (Idempotency Hit).',
            data: existingReq.responsePayload,
        });
    }

    // 3. Delegate to Service Layer (ACID Transactions)
    const order = await OrderService.createBulletproofOrder({
        userId: req.user?._id?.toString() as string,
        restaurantId: restaurantId as string,
        orderCode,
        items,
        deliveryAddress,
        paymentMethod,
        specialInstructions
    });

    // 4. Save Idempotency Result (Fire and forget, handled async)
    await IdempotencyModel.create({
        key: idempotencyKey,
        responsePayload: order,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Keep for 24h
    });

    res.status(201).json({
        success: true,
        message: 'Order created successfully.',
        data: order,
    });
});

// ─── POST /api/orders/stripe-checkout ─────────────────────────────────────────
export const stripeCheckout = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { items, deliveryAddress, specialInstructions, orderCode, restaurantId } = req.body;
    
    if (!orderCode) {
        return next(new AppError('Order code is required for checkout.', 400));
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new AppError('Order must contain at least one item.', 400));
    }

    // Validate & fetch all items from DB
    const validatedItems = await Promise.all(
        items.map(async (item: { menuItemId: string; quantity: number }) => {
            const menuItem = await MenuItemModel.findById(item.menuItemId);
            if (!menuItem || !menuItem.isAvailable)
                throw new AppError(`Menu item "${item.menuItemId}" is not available.`, 400);
            return { menuItem, quantity: item.quantity };
        }),
    );

    const lineItems = validatedItems.map(({ menuItem, quantity }) => ({
        price_data: {
            currency: 'usd',
            product_data: {
                name: menuItem.name,
                images: menuItem.image?.url ? [menuItem.image.url] : [],
                description: menuItem.description,
            },
            unit_amount: Math.round(menuItem.price * 100), // Stripe uses cents
        },
        quantity,
    }));

    const session = await stripe.checkout.sessions.create({
        line_items: lineItems,
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL}/order-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/checkout`,
        metadata: {
            userId: req.user?._id.toString() || '',
            items: JSON.stringify(items),
            deliveryAddress: JSON.stringify(deliveryAddress),
            specialInstructions: specialInstructions || '',
            orderCode,
            restaurantId: restaurantId || '',
        },
    });

    res.status(200).json({
        success: true,
        message: 'Checkout session created successfully.',
        data: { url: session.url },
    });
});

// ─── POST /api/orders/stripe-webhook ──────────────────────────────────────────
export const stripeWebhook = asyncHandler(async (req: Request, res: Response) => {
    const sig = req.headers['stripe-signature'] as string;
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET!,
        );
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Webhook error';
        res.status(400).send(`Webhook Error: ${message}`);
        return;
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as import('stripe').Stripe.Checkout.Session;
        const meta = session.metadata!;

        const rawItems: { menuItemId: string; quantity: number }[] = JSON.parse(meta.items);
        const deliveryAddress = JSON.parse(meta.deliveryAddress);

        const validatedItems = await Promise.all(
            rawItems.map(async (item) => {
                const menuItem = await MenuItemModel.findById(item.menuItemId);
                if (!menuItem) throw new Error(`MenuItem ${item.menuItemId} not found`);
                return {
                    menuItem: menuItem._id,
                    name: menuItem.name,
                    image: menuItem.image?.url || '',
                    quantity: item.quantity,
                    price: menuItem.price,
                };
            }),
        );

        const subTotal = validatedItems.reduce((s, i) => s + i.price * i.quantity, 0);
        const tax = parseFloat((subTotal * 0.08).toFixed(2));
        const deliveryFee = subTotal >= 30 ? 0 : 3.99;
        const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

        const order = await OrderModel.create({
            user: meta.userId,
            restaurantId: meta.restaurantId,
            orderCode: meta.orderCode,
            items: validatedItems,
            deliveryAddress,
            paymentMethod: 'card',
            paymentStatus: 'completed',
            stripePaymentIntentId: session.payment_intent as string,
            orderStatus: 'pending',
            subTotal,
            tax,
            deliveryFee,
            totalAmount,
            specialInstructions: meta.specialInstructions || '',
        });

        await UserModel.findByIdAndUpdate(meta.userId, {
            $push: { order_history: order._id },
        });
    }

    res.json({ received: true });
});

// ─── GET /api/orders/my-orders ────────────────────────────────────────────────
export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 8);

    const [total, orders] = await Promise.all([
        OrderModel.countDocuments({ user: req.user?._id }),
        OrderModel.find({ user: req.user?._id })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
    ]);

    res.status(200).json({
        success: true,
        message: 'My orders fetched successfully.',
        data: orders,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
    });
});

// ─── GET /api/orders/:id ──────────────────────────────────────────────────────
export const getOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const order = await OrderModel.findById(req.params.id).populate('user', 'name email');
    if (!order) return next(new AppError('Order not found.', 404));

    // Users can only see their own order; admins can see any
    if (
        order.user.toString() !== req.user?._id.toString() &&
        req.user?.role !== 'admin'
    ) {
        return next(new AppError('You do not have permission to view this order.', 403));
    }

    res.status(200).json({
        success: true,
        message: 'Order fetched successfully.',
        data: order,
    });
});

// ─── GET /api/orders (admin) ──────────────────────────────────────────────────
export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const search = (req.query.search as string) || '';

    const query = search
        ? { $or: [{ orderStatus: { $regex: search, $options: 'i' } }] }
        : {};

    const [total, orders] = await Promise.all([
        OrderModel.countDocuments(query),
        OrderModel.find(query)
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
    ]);

    res.status(200).json({
        success: true,
        message: 'All orders fetched successfully.',
        data: {
            orders,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        },
    });
});

// ─── GET /api/orders/:id/status (polling endpoint) ──────────────────────────
/**
 * Returns the current order status for polling from client.
 * This endpoint is public - allows unauthenticated access for order tracking.
 * Queries by orderCode (custom ID like 'ORD-9BAFFFB9') instead of MongoDB _id.
 */
export const getOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    // Query by orderCode (custom order ID) for public tracking
    const order = await OrderModel.findOne({ orderCode: req.params.id })
        .select('orderStatus updatedAt orderCode')
        .lean();
    
    if (!order) return next(new AppError('Order not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Order status fetched successfully.',
        data: {
            orderId: order.orderCode,
            orderStatus: order.orderStatus,
            updatedAt: order.updatedAt,
        },
    });
});

// ─── PATCH /api/orders/:id/status (admin) ─────────────────────────────────────
/**
 * Updates order status implementing a Strict State Machine via OrderService.
 */
export const updateOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { orderStatus, restaurantId } = req.body;
    
    // Delegate to Service Layer State Machine
    const order = await OrderService.updateOrderStatus(req.params.id as string, restaurantId as string, orderStatus);

    res.status(200).json({
        success: true,
        message: 'Order status updated successfully.',
        data: order,
    });
});

// ─── GET /api/orders/stats (admin) ────────────────────────────────────────────
export const getOrderStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await OrderModel.aggregate([
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                },
                totalRevenue: { $sum: '$totalAmount' },
                totalOrders: { $sum: 1 },
                avgOrderValue: { $avg: '$totalAmount' },
            },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 },
    ]);

    const totalRevenue = await OrderModel.aggregate([
        { $match: { paymentStatus: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    res.status(200).json({
        success: true,
        message: 'Order stats fetched successfully.',
        data: {
            monthlySales: stats,
            totalRevenue: totalRevenue[0]?.total || 0,
        },
    });
});

```

### server/src/controllers/reviewController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import ReviewModel from '../models/Review';
import MenuItemModel from '../models/MenuItem';

// ─── POST /api/reviews ────────────────────────────────────────────────────────
export const createReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { review, rating, menuItemId } = req.body;

    if (!menuItemId) return next(new AppError('menuItemId is required.', 400));

    const item = await MenuItemModel.findById(menuItemId);
    if (!item) return next(new AppError('Menu item not found.', 404));

    // Check if user already reviewed this item (DB unique index will also catch this)
    const existing = await ReviewModel.findOne({ user: req.user?._id, menuItem: menuItemId });
    if (existing) return next(new AppError('You have already reviewed this item.', 400));

    const newReview = await ReviewModel.create({
        review,
        rating,
        user: req.user?._id,
        menuItem: menuItemId,
    });

    res.status(201).json({
        success: true,
        message: 'Review created successfully.',
        data: newReview,
    });
});

// ─── GET /api/reviews/menu/:menuId ────────────────────────────────────────────
export const getMenuItemReviews = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const menuItem = await MenuItemModel.findById(req.params.menuId);
    if (!menuItem) return next(new AppError('Menu item not found.', 404));

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
        ReviewModel.find({ menuItem: req.params.menuId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
        ReviewModel.countDocuments({ menuItem: req.params.menuId }),
    ]);

    res.status(200).json({
        success: true,
        message: 'Reviews fetched successfully.',
        data: {
            reviews,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            results: reviews.length,
        },
    });
});

// ─── PATCH /api/reviews/:id ───────────────────────────────────────────────────
export const updateReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const review = await ReviewModel.findById(req.params.id);
    if (!review) return next(new AppError('Review not found.', 404));

    // Only the review owner can update
    if (review.user.toString() !== req.user?._id.toString()) {
        return next(new AppError('You can only update your own reviews.', 403));
    }

    const updated = await ReviewModel.findByIdAndUpdate(
        req.params.id,
        { review: req.body.review, rating: req.body.rating },
        { new: true, runValidators: true },
    );

    res.status(200).json({
        success: true,
        message: 'Review updated successfully.',
        data: updated,
    });
});

// ─── DELETE /api/reviews/:id ──────────────────────────────────────────────────
export const deleteReview = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const review = await ReviewModel.findById(req.params.id);
    if (!review) return next(new AppError('Review not found.', 404));

    // Owner or admin can delete
    if (
        review.user.toString() !== req.user?._id.toString() &&
        req.user?.role !== 'admin'
    ) {
        return next(new AppError('You do not have permission to delete this review.', 403));
    }

    await ReviewModel.findByIdAndDelete(req.params.id);
    // Post-delete hook on the Review schema will recalculate averageRating

    res.status(200).json({
        success: true,
        message: 'Review deleted successfully.',
        data: null,
    });
});

// ─── GET /api/reviews (admin) ────────────────────────────────────────────────
export const getAllReviews = asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
        ReviewModel.find()
            .populate('user', 'name avatar')
            .populate('menuItem', 'name image')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
        ReviewModel.countDocuments(),
    ]);

    res.status(200).json({
        success: true,
        message: 'All reviews fetched successfully.',
        data: {
            reviews,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            results: reviews.length,
        },
    });
});

```

### server/src/controllers/tableController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableModel from '../models/Table';
import TableBookingModel from '../models/TableBooking';

// ─── GET /api/tables ───────────────────────────────────────────────────────────
export const getAllTables = asyncHandler(async (_req: Request, res: Response) => {
    const tables = await TableModel.find().sort({ tableNumber: 1 });
    res.status(200).json({
        success: true,
        data: tables,
    });
});

// ─── POST /api/tables (admin) ──────────────────────────────────────────────────
export const createTable = asyncHandler(async (req: Request, res: Response) => {
    const { tableNumber, capacity, type } = req.body;

    const existing = await TableModel.findOne({ tableNumber });
    if (existing) {
        throw new AppError(`Table number ${tableNumber} already exists.`, 400);
    }

    const table = await TableModel.create({ tableNumber, capacity, type });

    res.status(201).json({
        success: true,
        message: 'Table created successfully.',
        data: table,
    });
});

// ─── PATCH /api/tables/:id (admin) ─────────────────────────────────────────────
export const updateTable = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const table = await TableModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    if (!table) return next(new AppError('Table not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Table updated successfully.',
        data: table,
    });
});

// ─── DELETE /api/tables/:id (admin) ────────────────────────────────────────────
export const deleteTable = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const table = await TableModel.findByIdAndDelete(req.params.id);
    if (!table) return next(new AppError('Table not found.', 404));

    res.status(200).json({
        success: true,
        message: 'Table deleted successfully.',
    });
});

// ─── GET /api/tables/status ─────────────────────────────────────────────────────
// Returns tables with their status (Available, Booked) for a given date/time
export const getTablesWithStatus = asyncHandler(async (req: Request, res: Response) => {
    const { date, startTime, duration } = req.query; // date format: YYYY-MM-DD, startTime: HH:mm, duration: minutes
    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const tables = await TableModel.find({ isActive: true }).sort({ tableNumber: 1 });
    
    // Fetch all confirmed/pending bookings for this date
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    const bookings = await TableBookingModel.find({
        date: { $gte: targetDate, $lte: dayEnd },
        status: { $in: ['confirmed', 'pending'] }
    });

    const result = tables.map(table => {
        const tableBookings = bookings.filter(b => b.table?.toString() === table._id.toString());
        
        let status = 'available';

        if (startTime) {
            // If startTime is provided, check for overlapping bookings
            const reqStart = new Date(`${date}T${startTime}`);
            const reqDuration = parseInt(duration as string) || 60;
            const reqEnd = new Date(reqStart.getTime() + reqDuration * 60000);

            const isBooked = tableBookings.some(b => {
                const bStart = new Date(`${date}T${b.time}`);
                const bDuration = (b as any).duration || 60;
                const bEnd = new Date(bStart.getTime() + bDuration * 60000);

                // Overlap check: (start1 < end2) && (end1 > start2)
                return (reqStart < bEnd) && (reqEnd > bStart);
            });

            status = isBooked ? 'booked' : 'available';
        } else {
            // Fallback to simple check if any booking exists on that day
            status = tableBookings.length > 0 ? 'booked' : 'available';
        }

        return {
            ...table.toObject(),
            bookings: tableBookings,
            status
        };
    });

    res.status(200).json({
        success: true,
        data: result,
    });
});

// ─── POST /api/tables/seed (admin) ─────────────────────────────────────────────
export const seedTables = asyncHandler(async (_req: Request, res: Response) => {
    const existingCount = await TableModel.countDocuments();
    if (existingCount > 0) {
        return res.status(200).json({ success: true, message: 'Tables already seeded.' });
    }

    const initialTables = [
        { tableNumber: 1, capacity: 2, type: 'couple' },
        { tableNumber: 2, capacity: 2, type: 'couple' },
        { tableNumber: 3, capacity: 4, type: 'friends' },
        { tableNumber: 4, capacity: 4, type: 'friends' },
        { tableNumber: 5, capacity: 6, type: 'family' },
        { tableNumber: 6, capacity: 6, type: 'family' },
        { tableNumber: 7, capacity: 8, type: 'family' },
        { tableNumber: 8, capacity: 4, type: 'business' },
        { tableNumber: 9, capacity: 2, type: 'couple' },
        { tableNumber: 10, capacity: 4, type: 'friends' },
    ];

    await TableModel.insertMany(initialTables);

    res.status(201).json({
        success: true,
        message: '10 initial tables seeded successfully.',
    });
});

```

### server/src/controllers/userController.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import UserModel from '../models/User';

// ─── GET /api/users ───────────────────────────────────────────────────────────
export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
    const users = await UserModel.find().sort({ createdAt: -1 });
    
    res.status(200).json({
        success: true,
        message: 'Users fetched successfully.',
        data: users
    });
});

// ─── GET /api/users/:id ───────────────────────────────────────────────────────
export const getUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const user = await UserModel.findById(req.params.id);
    if (!user) {
        return next(new AppError('User not found.', 404));
    }
    
    res.status(200).json({
        success: true,
        message: 'User fetched successfully.',
        data: user
    });
});

// ─── PATCH /api/users/:id/status ──────────────────────────────────────────────
export const updateUserStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;
    if (!['Active', 'Inactive', 'Suspended'].includes(status)) {
        return next(new AppError('Invalid status.', 400));
    }

    const user = await UserModel.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
    );

    if (!user) {
        return next(new AppError('User not found.', 404));
    }

    res.status(200).json({
        success: true,
        message: `User status updated to ${status}.`,
        data: user
    });
});

// ─── GET /api/users/search ─────────────────────────────────────────────────────
export const searchUsers = asyncHandler(async (req: Request, res: Response) => {
    const { q } = req.query;
    if (!q) {
        return res.status(200).json({ success: true, data: [] });
    }

    const users = await UserModel.find({
        $or: [
            { name: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } }
        ]
    }).limit(20);

    res.status(200).json({
        success: true,
        message: 'Users found.',
        data: users
    });
});

```

### server/src/middleware/errorHandler.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import AppError from '../utils/AppError';

// ─── Error Transformers ──────────────────────────────────────────────────────

const handleCastError = (err: MongooseError.CastError): AppError =>
    new AppError(`Invalid ${err.path}: ${err.value}.`, 400);

const handleDuplicateKeyError = (err: { keyValue: Record<string, unknown> }): AppError => {
    const value = Object.values(err.keyValue)[0];
    return new AppError(
        `Duplicate field value: "${value}". Please use another value.`,
        400,
    );
};

const handleValidationError = (err: MongooseError.ValidationError): AppError => {
    const messages = Object.values(err.errors)
        .map((e) => e.message)
        .join('. ');
    return new AppError(`Validation failed: ${messages}`, 400);
};

const handleJWTError = (): AppError =>
    new AppError('Invalid token. Please log in again.', 401);

const handleJWTExpiredError = (): AppError =>
    new AppError('Your token has expired. Please log in again.', 401);

// ─── Response Formatters ─────────────────────────────────────────────────────

const sendErrorDev = (err: AppError, res: Response): void => {
    res.status(err.statusCode).json({
        success: false,
        message: err.message,
        data: {
            status: err.status,
            statusCode: err.statusCode,
            stack: err.stack,
            error: err,
        },
    });
};

const sendErrorProd = (err: AppError, res: Response): void => {
    if (err.isOperational) {
        // Trusted / known error – send message to client
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            data: null,
        });
    } else {
        // Unknown / programming error – don't leak details
        console.error('💥 PROGRAMMING ERROR:', err);
        res.status(500).json({
            success: false,
            message: 'Something went very wrong!',
            data: null,
        });
    }
};

// ─── Global Error Handler ────────────────────────────────────────────────────

const errorHandler = (
    err: AppError & { code?: number; keyValue?: Record<string, unknown> },
    _req: Request,
    res: Response,
    _next: NextFunction,
): void => {
    const statusCode = err.statusCode || 500;
    const status = err.status || 'error';

    // Create a mutable copy for manipulation
    const errorWithDefaults = Object.assign(err, { statusCode, status });

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(errorWithDefaults, res);
    } else {
        let error = { ...err, message: err.message } as AppError & {
            code?: number;
            keyValue?: Record<string, unknown>;
        };

        if (errorWithDefaults.name === 'CastError') error = handleCastError(errorWithDefaults as unknown as MongooseError.CastError);
        if (errorWithDefaults.code === 11000) error = handleDuplicateKeyError(errorWithDefaults as { keyValue: Record<string, unknown> });
        if (errorWithDefaults.name === 'ValidationError') error = handleValidationError(errorWithDefaults as unknown as MongooseError.ValidationError);
        if (errorWithDefaults.name === 'JsonWebTokenError') error = handleJWTError();
        if (errorWithDefaults.name === 'TokenExpiredError') error = handleJWTExpiredError();

        sendErrorProd(error, res);
    }
};

export default errorHandler;

```

### server/src/middleware/multer.ts

```typescript
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import AppError from '../utils/AppError';

/** Use memory storage so files are available as buffers for Cloudinary streaming */
const storage = multer.memoryStorage();

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback): void => {
    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new AppError('Only JPEG, PNG, and WebP images are allowed.', 400));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
    },
});

export default upload;

```

### server/src/middleware/protect.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import UserModel from '../models/User';
import AppError from '../utils/AppError';
import { verifyToken } from '../utils/generateToken';

/**
 * protect – JWT authentication middleware.
 * Reads token from cookie or Authorization header.
 * Attaches `req.user` for downstream controllers.
 */
const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // 1. Get token
        let token: string | undefined;

        if (req.cookies?.accessToken) {
            token = req.cookies.accessToken;
        } else if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer ')
        ) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return next(new AppError('You are not logged in. Please log in to get access.', 401));
        }

        // 2. Verify token
        const decoded = verifyToken(token);

        // 3. Check if user still exists
        const currentUser = await UserModel.findById(decoded.id).select('+password');
        if (!currentUser) {
            return next(new AppError('The user belonging to this token no longer exists.', 401));
        }

        // 4. Check if user account is active
        if (currentUser.status !== 'Active') {
            return next(new AppError('Your account has been suspended. Contact support.', 401));
        }

        // 5. Attach user to request
        req.user = currentUser;
        next();
    } catch (error: unknown) {
        const err = error as Error;
        if (err.name === 'JsonWebTokenError') {
            return next(new AppError('Invalid token. Please log in again.', 401));
        }
        if (err.name === 'TokenExpiredError') {
            return next(new AppError('Your token has expired. Please log in again.', 401));
        }
        next(error);
    }
};

export default protect;

```

### server/src/middleware/rateLimiter.ts

```typescript
import rateLimit from 'express-rate-limit';

/** Applied only to auth routes – prevents brute-force attacks */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: 'fail',
        statusCode: 429,
        message: 'Too many requests from this IP address. Please try again in 15 minutes.',
    },
});

/** Global API limiter */
export const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: 'fail',
        statusCode: 429,
        message: 'Too many requests. Please slow down.',
    },
});

```

### server/src/middleware/restrictTo.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';

/**
 * restrictTo – Role-based authorization middleware.
 * Must always be called AFTER protect.
 *
 * Usage: router.patch('/admin-only', protect, restrictTo('admin'), handler)
 */
const restrictTo = (...roles: string[]) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new AppError('You do not have permission to perform this action.', 403));
        }
        next();
    };
};

export default restrictTo;

```

### server/src/middleware/validate.ts

```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import AppError from '../utils/AppError';

/**
 * Validation source enum
 * Determines which part of the request to validate
 */
export enum ValidationSource {
    BODY = 'body',
    QUERY = 'query',
    PARAMS = 'params',
}

/**
 * Generic validation middleware factory
 * Creates a middleware function that validates request data against a Zod schema
 *
 * @param schema - Zod schema to validate against
 * @param source - Which part of request to validate (body, query, or params)
 * @returns Express middleware function
 *
 * @example
 * // Validate request body
 * router.post('/register', validate(registerSchema, ValidationSource.BODY), registerController);
 *
 * // Validate query parameters
 * router.get('/users', validate(querySchema, ValidationSource.QUERY), getUsers);
 *
 * // Validate URL parameters
 * router.get('/users/:id', validate(idSchema, ValidationSource.PARAMS), getUser);
 */
export const validate =
    (schema: ZodSchema, source: ValidationSource = ValidationSource.BODY) =>
    (req: Request, _res: Response, next: NextFunction) => {
        try {
            // Get the data to validate based on source
            const dataToValidate = req[source];

            // Validate the data against the schema
            const validatedData = schema.parse(dataToValidate);

            // Replace the original data with validated (and possibly transformed) data
            // Only assign for body, query, and params (the mutable parts)
            if (source === ValidationSource.BODY) {
                (req as any).body = validatedData;
            } else if (source === ValidationSource.QUERY) {
                // Mutate req.query as it's often a getter and read-only
                Object.keys(req.query).forEach(key => delete (req.query as any)[key]);
                Object.assign(req.query, validatedData);
            } else if (source === ValidationSource.PARAMS) {
                // Mutate req.params for consistency
                Object.keys(req.params).forEach(key => delete (req.params as any)[key]);
                Object.assign(req.params, validatedData);
            }

            next();
        } catch (err) {
            if (err instanceof ZodError) {
                // Format Zod errors into a user-friendly message
                const formattedErrors = err.issues.map((error: any) => ({
                    field: error.path.join('.'),
                    message: error.message,
                    code: error.code,
                }));

                return next(
                    new AppError(
                        `Validation Error: ${formattedErrors.map((e: any) => `${e.field}: ${e.message}`).join('; ')}`,
                        400,
                    ),
                );
            }

            // Handle unexpected errors
            // Handle unexpected errors (e.g. within preprocessors)
            next(new AppError(`Validation failed: ${err instanceof Error ? err.message : 'Unknown error'}`, 400));
        }
    };

export default validate;
```

### server/src/models/Category.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICategory extends Document {
    _id: Types.ObjectId;
    name: string;
    image?: {
        url: string;
        public_id: string;
    };
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
    {
        name: {
            type: String,
            required: [true, 'Category name is required'],
            unique: true,
            trim: true,
            maxlength: [50, 'Category name cannot exceed 50 characters'],
        },
        image: {
            url: {
                type: String,
                default: '',
            },
            public_id: {
                type: String,
                default: '',
            },
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

const CategoryModel = mongoose.model<ICategory>('Category', categorySchema, 'resturentcats');
export default CategoryModel;

```

### server/src/models/Chef.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

interface ISignatureDish {
    name: string;
    description: string;
}

interface ISocialLinks {
    instagram?: string;
    linkedin?: string;
    twitter?: string;
}

export interface IChef extends Document {
    _id: Types.ObjectId;
    name: string;
    role: string;               // e.g., "Executive Chef", "Pastry Chef"
    specialty?: string;
    experienceYears?: number;
    bio?: string;
    quote?: string;
    image?: {
        url: string;
        public_id: string;
    };
    signatureDishes: ISignatureDish[];
    awards: string[];
    socialLinks: ISocialLinks;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const signatureDishSchema = new Schema<ISignatureDish>(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
    },
    { _id: false },
);

const socialLinksSchema = new Schema<ISocialLinks>(
    {
        instagram: { type: String, trim: true },
        linkedin: { type: String, trim: true },
        twitter: { type: String, trim: true },
    },
    { _id: false },
);

const chefSchema = new Schema<IChef>(
    {
        name: {
            type: String,
            required: [true, 'Chef name is required'],
            trim: true,
        },
        role: {
            type: String,
            required: [true, 'Chef role is required'],
            trim: true,
            // e.g., "Executive Chef", "Head Pastry Chef"
        },
        specialty: {
            type: String,
            trim: true,
        },
        experienceYears: {
            type: Number,
            min: [0, 'Experience years cannot be negative'],
        },
        bio: {
            type: String,
            maxlength: [2000, 'Bio cannot exceed 2000 characters'],
        },
        quote: {
            type: String,
            maxlength: [300, 'Quote cannot exceed 300 characters'],
        },
        image: {
            url: {
                type: String,
                default: '',
            },
            public_id: {
                type: String,
                default: '',
            },
        },
        signatureDishes: {
            type: [signatureDishSchema],
            default: [],
        },
        awards: {
            type: [String],
            default: [],
        },
        socialLinks: {
            type: socialLinksSchema,
            default: {},
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

const ChefModel = mongoose.model<IChef>('Chef', chefSchema);
export default ChefModel;

```

### server/src/models/Idempotency.ts

```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IIdempotency extends Document {
    key: string;
    responsePayload: any;
    expiresAt: Date;
}

const idempotencySchema = new Schema<IIdempotency>(
    {
        key: {
            type: String,
            required: [true, 'Idempotency key is required'],
            unique: true,
            index: true,
        },
        responsePayload: {
            type: Schema.Types.Mixed,
            required: [true, 'Response payload is required'],
        },
        expiresAt: {
            type: Date,
            required: true,
            expires: 0, // MongoDB TTL index: Document deletes automatically at this time
        },
    },
    { timestamps: true }
);

const IdempotencyModel = mongoose.model<IIdempotency>('Idempotency', idempotencySchema);
export default IdempotencyModel;

```

### server/src/models/MenuItem.ts

```typescript
import mongoose, { Schema, Document, Types, Model } from 'mongoose';

export interface IMenuItem extends Document {
    _id: Types.ObjectId;
    name: string;
    description: string;
    price: number;
    category: Types.ObjectId;
    image: {
        url: string;
        public_id: string;
    };
    ingredients: string[];
    isVegetarian: boolean;
    averageRating: number;
    ratingsQuantity: number;
    isAvailable: boolean;
    featured: boolean;
    preparationTime?: number;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

interface IMenuItemModel extends Model<IMenuItem> {
    calcAverageRatings(menuItemId: Types.ObjectId): Promise<void>;
}

const menuItemSchema = new Schema<IMenuItem, IMenuItemModel>(
    {
        name: {
            type: String,
            required: [true, 'Menu item name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            maxlength: [500, 'Description cannot exceed 500 characters'],
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative'],
        },
        category: {
            type: Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category is required'],
        },
        image: {
            url: {
                type: String,
                required: [true, 'Image URL is required'],
            },
            public_id: {
                type: String,
                required: [true, 'Cloudinary public_id is required'],
            },
        },
        ingredients: {
            type: [String],
            default: [],
        },
        isVegetarian: {
            type: Boolean,
            default: false,
        },
        averageRating: {
            type: Number,
            default: 0,
            min: [0, 'Rating cannot be below 0'],
            max: [5, 'Rating cannot be above 5'],
            set: (val: number) => Math.round(val * 10) / 10,
        },
        ratingsQuantity: {
            type: Number,
            default: 0,
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
        featured: {
            type: Boolean,
            default: false,
        },
        preparationTime: {
            type: Number,    // in minutes
            min: [0, 'Preparation time cannot be negative'],
        },
        tags: {
            type: [String],
            default: [],
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    },
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
menuItemSchema.index({ name: 'text', description: 'text' });
menuItemSchema.index({ category: 1 });
menuItemSchema.index({ averageRating: -1 });
menuItemSchema.index({ price: 1 });

// ─── Static: recalculate average rating ──────────────────────────────────────
menuItemSchema.statics.calcAverageRatings = async function (
    menuItemId: Types.ObjectId,
): Promise<void> {
    const ReviewModel = mongoose.model('Review');
    const stats = await ReviewModel.aggregate([
        { $match: { menuItem: menuItemId } },
        {
            $group: {
                _id: '$menuItem',
                nRating: { $sum: 1 },
                avgRating: { $avg: '$rating' },
            },
        },
    ]);

    if (stats.length > 0) {
        await (this as IMenuItemModel).findByIdAndUpdate(menuItemId, {
            ratingsQuantity: stats[0].nRating,
            averageRating: stats[0].avgRating,
        });
    } else {
        await (this as IMenuItemModel).findByIdAndUpdate(menuItemId, {
            ratingsQuantity: 0,
            averageRating: 0,
        });
    }
};

const MenuItemModel = mongoose.model<IMenuItem, IMenuItemModel>('MenuItem', menuItemSchema);
export default MenuItemModel;

```

### server/src/models/Order.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IOrderItem {
    menuItem: Types.ObjectId;
    name: string;
    image: string;
    quantity: number;
    price: number;  // price locked at time of order
}

export interface IDeliveryAddress {
    street: string;
    city: string;
    state: string;
    zipCode: string;
}

export type OrderStatus =
    | 'pending'
    | 'preparing'
    | 'ready'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';

export type PaymentMethod = 'card' | 'cash_on_delivery';
export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface IOrder extends Document {
    _id: Types.ObjectId;
    orderCode: string;  // Custom order ID for tracking (e.g., 'ORD-9BAFFFB9')
    user: Types.ObjectId;
    items: IOrderItem[];
    deliveryAddress: IDeliveryAddress;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    stripePaymentIntentId?: string;
    orderStatus: OrderStatus;
    subTotal: number;
    tax: number;
    deliveryFee: number;
    totalAmount: number;
    specialInstructions?: string;
    createdAt: Date;
    updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
    {
        menuItem: {
            type: Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: true,
        },
        name: { type: String, required: true },
        image: { type: String, required: true },
        quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] },
        price: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
    },
    { _id: false },
);

const deliveryAddressSchema = new Schema<IDeliveryAddress>(
    {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
    },
    { _id: false },
);

const orderSchema = new Schema<IOrder>(
    {
        orderCode: {
            type: String,
            required: [true, 'Order code is required'],
            unique: true,
            index: true,
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Order must belong to a user'],
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items: IOrderItem[]) => items.length > 0,
                message: 'Order must contain at least one item',
            },
        },
        deliveryAddress: {
            type: deliveryAddressSchema,
            required: [true, 'Delivery address is required'],
        },
        paymentMethod: {
            type: String,
            enum: ['card', 'cash_on_delivery'],
            required: [true, 'Payment method is required'],
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'completed', 'failed'],
            default: 'pending',
        },
        stripePaymentIntentId: {
            type: String,
        },
        orderStatus: {
            type: String,
            enum: ['pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
            default: 'pending',
        },
        subTotal: {
            type: Number,
            required: [true, 'Sub-total is required'],
            min: [0, 'Sub-total cannot be negative'],
        },
        tax: {
            type: Number,
            required: true,
            default: 0,
        },
        deliveryFee: {
            type: Number,
            required: true,
            default: 0,
        },
        totalAmount: {
            type: Number,
            required: [true, 'Total amount is required'],
            min: [0, 'Total amount cannot be negative'],
        },
        specialInstructions: {
            type: String,
            maxlength: [500, 'Special instructions cannot exceed 500 characters'],
        },
    },
    { timestamps: true },
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });

const OrderModel = mongoose.model<IOrder>('ResturentOrder', orderSchema);
export default OrderModel;

```

### server/src/models/Review.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';
import MenuItemModel from './MenuItem';

export interface IReview extends Document {
    _id: Types.ObjectId;
    review: string;
    rating: number;
    user: Types.ObjectId;
    menuItem: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
    {
        review: {
            type: String,
            required: [true, 'Review text is required'],
            trim: true,
            maxlength: [1000, 'Review cannot exceed 1000 characters'],
        },
        rating: {
            type: Number,
            required: [true, 'Rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Review must belong to a user'],
        },
        menuItem: {
            type: Schema.Types.ObjectId,
            ref: 'MenuItem',
            required: [true, 'Review must belong to a menu item'],
        },
    },
    { timestamps: true },
);

// ─── Compound unique index: one review per user per menu item ─────────────────
reviewSchema.index({ user: 1, menuItem: 1 }, { unique: true });

// ─── Populate user on query ───────────────────────────────────────────────────
reviewSchema.pre(/^find/, function (next) {
    (this as mongoose.Query<IReview[], IReview>).populate({
        path: 'user',
        select: 'name avatar',
    });
    next();
});

// ─── Post-save: recalculate ratings on MenuItem ───────────────────────────────
reviewSchema.post<IReview>('save', async function () {
    await MenuItemModel.calcAverageRatings(this.menuItem);
});

// ─── Post-delete: recalculate ratings on MenuItem ────────────────────────────
reviewSchema.post(
    /^findOneAnd/,
    async (doc: IReview | null) => {
        if (doc) {
            await MenuItemModel.calcAverageRatings(doc.menuItem);
        }
    },
);

const ReviewModel = mongoose.model<IReview>('ResturentReview', reviewSchema);
export default ReviewModel;

```

### server/src/models/Table.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export type TableType = 'couple' | 'friends' | 'family' | 'business';

export interface ITable extends Document {
    _id: Types.ObjectId;
    tableNumber: number;
    capacity: number;
    type: TableType;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const tableSchema = new Schema<ITable>(
    {
        tableNumber: {
            type: Number,
            required: [true, 'Table number is required'],
            unique: true,
            min: [1, 'Table number must be positive'],
        },
        capacity: {
            type: Number,
            required: [true, 'Capacity is required'],
            min: [1, 'Capacity must be at least 1'],
        },
        type: {
            type: String,
            enum: ['couple', 'friends', 'family', 'business'],
            required: [true, 'Table type is required'],
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

const TableModel = mongoose.model<ITable>('Table', tableSchema);
export default TableModel;

```

### server/src/models/TableBooking.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type TableType = 'couple' | 'friends' | 'family' | 'business';

export interface ITableBooking extends Document {
    _id: Types.ObjectId;
    user?: Types.ObjectId;       // optional – allows guest bookings
    table?: Types.ObjectId;
    name: string;
    email: string;
    phone: string;
    date: Date;
    time: string;                // e.g., "19:30"
    guests: number;
    tableType: TableType;
    duration: number;             // duration in minutes, defaults to 60
    specialRequest?: string;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
}

const tableBookingSchema = new Schema<ITableBooking>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            // Optional: allows unauthenticated / guest reservations
        },
        table: {
            type: Schema.Types.ObjectId,
            ref: 'Table',
        },
        name: {
            type: String,
            required: [true, 'Guest name is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            trim: true,
        },
        date: {
            type: Date,
            required: [true, 'Reservation date is required'],
        },
        time: {
            type: String,
            required: [true, 'Reservation time is required'],
        },
        guests: {
            type: Number,
            required: [true, 'Number of guests is required'],
            min: [1, 'At least 1 guest is required'],
            max: [20, 'Cannot book for more than 20 guests at once'],
        },
        tableType: {
            type: String,
            enum: ['couple', 'friends', 'family', 'business'],
            required: [true, 'Table type is required'],
        },
        duration: {
            type: Number,
            default: 60,
        },
        specialRequest: {
            type: String,
            maxlength: [500, 'Special request cannot exceed 500 characters'],
        },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'completed', 'cancelled'],
            default: 'pending',
        },
    },
    { timestamps: true },
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
tableBookingSchema.index({ date: 1 });
tableBookingSchema.index({ user: 1 });
tableBookingSchema.index({ status: 1 });

const TableBookingModel = mongoose.model<ITableBooking>('TableBooking', tableBookingSchema);
export default TableBookingModel;

```

### server/src/models/User.ts

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IAddress {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
}

export interface IUser extends Document {
    _id: Types.ObjectId;
    name: string;
    email: string;
    password: string;
    role: 'user' | 'admin';
    phone?: string;
    avatar?: {
        url: string;
        public_id: string;
    };
    address?: IAddress;
    verify_email: boolean;
    otp?: string | null;
    otpExpires?: Date | null;
    last_login_date?: Date;
    refresh_token?: string;
    status: 'Active' | 'Inactive' | 'Suspended';
    signUpWithGoogle: boolean;
    order_history: Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

const addressSchema = new Schema<IAddress>(
    {
        street: { type: String },
        city: { type: String },
        state: { type: String },
        zipCode: { type: String },
    },
    { _id: false },
);

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, 'Please provide your name'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
            maxlength: [60, 'Name cannot exceed 60 characters'],
        },
        email: {
            type: String,
            required: [true, 'Please provide your email'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
        },
        password: {
            type: String,
            required: [true, 'Please provide a password'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false,
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
        phone: {
            type: String,
            trim: true,
        },
        avatar: {
            url: { type: String, default: '' },
            public_id: { type: String, default: '' },
        },
        address: {
            type: addressSchema,
        },
        verify_email: {
            type: Boolean,
            default: false,
        },
        otp: {
            type: String,
            default: null,
        },
        otpExpires: {
            type: Date,
            default: null,
        },
        last_login_date: {
            type: Date,
        },
        refresh_token: {
            type: String,
            default: '',
        },
        status: {
            type: String,
            enum: ['Active', 'Inactive', 'Suspended'],
            default: 'Active',
        },
        signUpWithGoogle: {
            type: Boolean,
            default: false,
        },
        order_history: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Order',
            },
        ],
    },
    { timestamps: true },
);

// ─── Pre-save: Hash password ─────────────────────────────────────────────────
userSchema.pre<IUser>('save', async function (next) {
    if (!this.isModified('password')) return next();
    const bcrypt = await import('bcryptjs');
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// ─── Instance method: compare passwords ──────────────────────────────────────
userSchema.methods.comparePassword = async function (
    candidatePassword: string,
): Promise<boolean> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.compare(candidatePassword, this.password);
};

const UserModel = mongoose.model<IUser>('ResturentUser', userSchema);
export default UserModel;

```

### server/src/routes/authRoutes.ts

```typescript
import { Router } from 'express';
import {
    register, verifyEmail, login, logout,
    forgotPassword, resetPassword,
    getMe, updateProfile, updateAvatar,
    googleAuth, refreshToken,
} from '../controllers/authController';
import protect from '../middleware/protect';
import upload from '../middleware/multer';
import { authLimiter } from '../middleware/rateLimiter';

import {
    registerSchema, loginSchema, verifyEmailSchema,
    forgotPasswordSchema, resetPasswordSchema,
    updateProfileSchema,
} from '../schemas/authSchemas';
import validate, { ValidationSource } from '../middleware/validate';

const router = Router();

// Public routes
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/verify-email', validate(verifyEmailSchema), verifyEmail);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);
router.post('/google', googleAuth);
router.post('/refresh-token', refreshToken);

// Protected routes
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.patch('/update-profile', protect, validate(updateProfileSchema), updateProfile);
router.patch('/update-avatar', protect, upload.single('avatar'), updateAvatar);

export default router;

```

### server/src/routes/authRoutesExample.ts

```typescript
/**
 * EXAMPLE: Updated Auth Routes with Zod Validation
 * 
 * This file demonstrates how to add Zod validation to your existing routes.
 * Copy the validation middleware to the route and it will automatically:
 * 
 * ✅ Validate request body/query/params
 * ✅ Trim and sanitize strings
 * ✅ Convert types (e.g., string "123" to number 123)
 * ✅ Return clear error messages on validation failure
 * ✅ Prevent both XSS and NoSQL injection attacks
 */

import { Router } from 'express';
import {
    register, verifyEmail, login, logout,
    forgotPassword, resetPassword,
    getMe, updateProfile, updateAvatar,
    googleAuth, refreshToken,
} from '../controllers/authController';
import protect from '../middleware/protect';
import upload from '../middleware/multer';
import { authLimiter } from '../middleware/rateLimiter';
import validate, { ValidationSource } from '../middleware/validate';
import {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    updateProfileSchema,
    idParamSchema,
} from '../schemas/authSchemas';

const router = Router();

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * PUBLIC ROUTES
 * ─────────────────────────────────────────────────────────────────────────────
 */

/**
 * POST /api/auth/register
 * 
 * Validates:
 * - name: 2-50 characters, letters/spaces/hyphens/apostrophes only
 * - email: valid email format
 * - password: min 8 chars, must contain uppercase, lowercase, and number
 * 
 * The validate middleware will:
 * 1. Parse the schema from req.body
 * 2. Trim whitespace from strings
 * 3. Convert to lowercase for email
 * 4. Return 400 with clear validation errors if any field is invalid
 * 5. Call next() if all validations pass with cleaned data
 */
router.post(
    '/register',
    authLimiter,
    validate(registerSchema, ValidationSource.BODY),
    register,
);

/**
 * POST /api/auth/verify-email
 * 
 * Validates:
 * - email: valid email format
 * - otp: exactly 6 digits
 */
router.post(
    '/verify-email',
    validate(verifyEmailSchema, ValidationSource.BODY),
    verifyEmail,
);

/**
 * POST /api/auth/login
 * 
 * Validates:
 * - email: valid email format
 * - password: required (not validated for complexity to provide better UX)
 */
router.post(
    '/login',
    authLimiter,
    validate(loginSchema, ValidationSource.BODY),
    login,
);

/**
 * POST /api/auth/forgot-password
 * 
 * Validates:
 * - email: valid email format
 */
router.post(
    '/forgot-password',
    authLimiter,
    validate(forgotPasswordSchema, ValidationSource.BODY),
    forgotPassword,
);

/**
 * POST /api/auth/reset-password
 * 
 * Validates:
 * - email: valid email format
 * - otp: exactly 6 digits
 * - newPassword: min 8 chars, uppercase, lowercase, and number required
 */
router.post(
    '/reset-password',
    validate(resetPasswordSchema, ValidationSource.BODY),
    resetPassword,
);

/**
 * POST /api/auth/google
 * No validation example (external service)
 */
router.post('/google', googleAuth);

/**
 * POST /api/auth/refresh-token
 * No validation example (cookie-based)
 */
router.post('/refresh-token', refreshToken);

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * PROTECTED ROUTES (Requires authentication via protect middleware)
 * ─────────────────────────────────────────────────────────────────────────────
 */

/**
 * POST /api/auth/logout
 */
router.post(
    '/logout',
    protect,
    logout,
);

/**
 * GET /api/auth/me
 */
router.get(
    '/me',
    protect,
    getMe,
);

/**
 * PATCH /api/auth/update-profile
 * 
 * Validates:
 * - name: optional, same rules as register
 * - email: optional, must be valid email
 * - phone: optional, 10-15 digits only
 * 
 * All fields are optional (use .optional()), so any combination is valid
 */
router.patch(
    '/update-profile',
    protect,
    validate(updateProfileSchema, ValidationSource.BODY),
    updateProfile,
);

/**
 * PATCH /api/auth/update-avatar
 * 
 * This uses multer for file upload, no Zod validation needed
 */
router.patch(
    '/update-avatar',
    protect,
    upload.single('avatar'),
    updateAvatar,
);

export default router;

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * HOW TO USE THIS IN YOUR CONTROLLERS
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * In your controller, the validated data is automatically cleaned and available:
 *
 * export const register = asyncHandler(async (req: Request, res: Response) => {
 *     // req.body now contains VALIDATED and CLEANED data
 *     // Zod has already:
 *     // 1. Trimmed strings
 *     // 2. Converted email to lowercase
 *     // 3. Validated format and length
 *     // 4. Prevented any XSS payloads (strings are typed)
 *
 *     const { name, email, password } = req.body;
 *
 *     // You can trust this data - it's already validated
 *     const existingUser = await UserModel.findOne({ email });
 *     // ... rest of logic
 * });
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * VALIDATION ERROR RESPONSE EXAMPLE
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Request with invalid data:
 * {
 *   "name": "A",  // Too short
 *   "email": "not-an-email",  // Invalid format
 *   "password": "weak"  // Too short and missing uppercase/number
 * }
 *
 * Response (400 Bad Request):
 * {
 *   "status": "fail",
 *   "message": "Validation Error: name: String must contain at least 2 character(s); 
 *              email: Invalid email; password: Password must be at least 8 characters"
 * }
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * SECURITY BENEFITS OF THIS APPROACH
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * 1. XSS PREVENTION
 *    - Zod validates string types, preventing HTML/script injection
 *    - All strings are trimmed automatically
 *    - Email is lowercased (prevents email bypass attacks)
 *
 * 2. NoSQL INJECTION PREVENTION
 *    - Explicit type validation prevents $gt, $lt, $ne operators
 *    - Only valid email formats accepted (no operators in email field)
 *    - Regex validation prevents special characters
 *
 * 3. TYPE SAFETY
 *    - TypeScript catches errors at compile time
 *    - Runtime validation with clear error messages
 *    - No mutating immutable request objects
 *
 * 4. CLEAR INTENT
 *    - Each route explicitly shows what it accepts
 *    - Easy to audit and test
 *    - Self-documenting code
 */

```

### server/src/routes/bookingRoutes.ts

```typescript
import { Router } from 'express';
import {
    createBooking, getMyBookings, getAllBookings,
    updateBookingStatus, deleteBooking,
} from '../controllers/bookingController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

import validate, { ValidationSource } from '../middleware/validate';
import { createBookingSchema, updateBookingStatusSchema, idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Public: anyone (logged-in or guest) can create a booking
router.post('/', validate(createBookingSchema), createBooking);

// Protected user routes
router.get('/my-bookings', protect, getMyBookings);

// Admin-only routes
router.get('/', protect, restrictTo('admin'), getAllBookings);
router.patch('/:id/status', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateBookingStatusSchema), updateBookingStatus);
router.delete('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), deleteBooking);

export default router;

```

### server/src/routes/categoryRoutes.ts

```typescript
import { Router } from 'express';
import {
    getAllCategories, getCategory,
    createCategory, updateCategory, deleteCategory,
} from '../controllers/categoryController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';
import upload from '../middleware/multer';

import validate, { ValidationSource } from '../middleware/validate';
import { createCategorySchema, updateCategorySchema, idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

router.get('/', getAllCategories);
router.get('/:id', validate(idParamSchema, ValidationSource.PARAMS), getCategory);

router.post('/', protect, restrictTo('admin'), upload.single('image'), validate(createCategorySchema), createCategory);
router.patch('/:id', protect, restrictTo('admin'), upload.single('image'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateCategorySchema), updateCategory);
router.delete('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), deleteCategory);

export default router;

```

### server/src/routes/chefRoutes.ts

```typescript
import { Router } from 'express';
import {
    getAllChefs, getChef,
    createChef, updateChef, deleteChef,
} from '../controllers/chefController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';
import upload from '../middleware/multer';

import validate, { ValidationSource } from '../middleware/validate';
import { createChefSchema, updateChefSchema, idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Public routes
router.get('/', getAllChefs);
router.get('/:id', validate(idParamSchema, ValidationSource.PARAMS), getChef);

// Admin-only routes
router.post('/', protect, restrictTo('admin'), upload.single('image'), validate(createChefSchema), createChef);
router.patch('/:id', protect, restrictTo('admin'), upload.single('image'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateChefSchema), updateChef);
router.delete('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), deleteChef);

export default router;

```

### server/src/routes/menuRoutes.ts

```typescript
import { Router } from 'express';
import {
    getAllMenuItems, getMenuItem, getFeaturedItems,
    createMenuItem, updateMenuItem, deleteMenuItem,
} from '../controllers/menuController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';
import upload from '../middleware/multer';

import validate, { ValidationSource } from '../middleware/validate';
import { createMenuItemSchema, updateMenuItemSchema, idParamSchema, paginationQuerySchema } from '../schemas/additionalSchemas';

const router = Router();

// Public routes
router.get('/', validate(paginationQuerySchema, ValidationSource.QUERY), getAllMenuItems);
router.get('/featured', getFeaturedItems);
router.get('/:id', validate(idParamSchema, ValidationSource.PARAMS), getMenuItem);

// Admin-only routes
router.post('/', protect, restrictTo('admin'), upload.single('image'), validate(createMenuItemSchema), createMenuItem);
router.patch('/:id', protect, restrictTo('admin'), upload.single('image'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateMenuItemSchema), updateMenuItem);
router.delete('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), deleteMenuItem);

export default router;

```

### server/src/routes/orderRoutes.ts

```typescript
import { Router } from 'express';
import {
    createOrder, stripeCheckout, stripeWebhook,
    getMyOrders, getOrder, getAllOrders,
    updateOrderStatus, getOrderStatus, getOrderStats,
} from '../controllers/orderController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

import validate, { ValidationSource } from '../middleware/validate';
import { createOrderSchema, stripeCheckoutSchema, idParamSchema } from '../schemas/additionalSchemas';

/**
 * Order routes without Socket.IO dependency
 */
const createOrderRouter = () => {
    const router = Router();

    // Stripe webhook must receive raw body — registered BEFORE express.json()
    // (handled separately in app.ts with express.raw())
    router.post('/stripe-webhook', stripeWebhook);

    // Protected user routes
    router.post('/', protect, validate(createOrderSchema), createOrder);
    router.post('/stripe-checkout', protect, validate(stripeCheckoutSchema), stripeCheckout);
    router.get('/my-orders', protect, getMyOrders);
    router.get('/stats', protect, restrictTo('admin'), getOrderStats);
    router.get('/:id', protect, validate(idParamSchema, ValidationSource.PARAMS), getOrder);
    router.get('/:id/status', getOrderStatus);  // Public endpoint - no auth required

    // Admin routes
    router.get('/', protect, restrictTo('admin'), getAllOrders);
    router.patch('/:id/status', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), updateOrderStatus);

    return router;
};

export default createOrderRouter;

```

### server/src/routes/reviewRoutes.ts

```typescript
import { Router } from 'express';
import {
    createReview, getMenuItemReviews,
    updateReview, deleteReview, getAllReviews
} from '../controllers/reviewController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';

import validate, { ValidationSource } from '../middleware/validate';
import { createReviewSchema, updateReviewSchema, idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Public: read reviews for a specific menu item
router.get('/menu/:menuId', validate(idParamSchema.extend({ menuId: idParamSchema.shape.id }), ValidationSource.PARAMS), getMenuItemReviews);

// Admin: get all reviews for moderation
router.get('/', protect, restrictTo('admin'), getAllReviews);

// Protected: create / update / delete
router.post('/', protect, validate(createReviewSchema), createReview);
router.patch('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), validate(updateReviewSchema), updateReview);
router.delete('/:id', protect, restrictTo('admin'), validate(idParamSchema, ValidationSource.PARAMS), deleteReview);

export default router;

```

### server/src/routes/tableRoutes.ts

```typescript
import { Router } from 'express';
import {
    getAllTables,
    createTable,
    updateTable,
    deleteTable,
    getTablesWithStatus,
    seedTables
} from '../controllers/tableController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';
import validate, { ValidationSource } from '../middleware/validate';
import { idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Public / Guest
router.get('/status', getTablesWithStatus);
router.get('/', getAllTables);

// Admin only
router.use(protect);
router.use(restrictTo('admin'));

router.post('/', createTable);
router.post('/seed', seedTables);
router.patch('/:id', validate(idParamSchema, ValidationSource.PARAMS), updateTable);
router.delete('/:id', validate(idParamSchema, ValidationSource.PARAMS), deleteTable);

export default router;

```

### server/src/routes/userRoutes.ts

```typescript
import { Router } from 'express';
import {
    getAllUsers,
    getUser,
    updateUserStatus,
    searchUsers
} from '../controllers/userController';
import protect from '../middleware/protect';
import restrictTo from '../middleware/restrictTo';
import validate, { ValidationSource } from '../middleware/validate';
import { idParamSchema } from '../schemas/additionalSchemas';

const router = Router();

// Only admin can access user management
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', getAllUsers);
router.get('/search', searchUsers);
router.get('/:id', validate(idParamSchema, ValidationSource.PARAMS), getUser);
router.patch('/:id/status', validate(idParamSchema, ValidationSource.PARAMS), updateUserStatus);

export default router;

```

### server/src/schemas/additionalSchemas.ts

```typescript
import { z } from 'zod';

/**
 * Restaurant API - Additional Validation Schemas
 * 
 * Use these templates to create Zod schemas for your other routes:
 * - Categories
 * - Menu Items
 * - Reviews
 * - Bookings
 * - Orders
 */

// ─── UTILITIES ──────────────────────────────────────────────────────────
const safeJsonParse = (val: any) => {
    if (typeof val !== 'string') return val;
    try {
        return JSON.parse(val);
    } catch {
        return val;
    }
};

// ─── MONGODB OBJECTID VALIDATION ──────────────────────────────────────────
/**
 * Validates MongoDB ObjectId format (24 hex characters)
 * Use for any route parameter that references a document ID
 * 
 * @example
 * router.get('/categories/:id', validate(idParamSchema, ValidationSource.PARAMS), getCategory);
 */
const mongoIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID format');

// ─── CATEGORY SCHEMAS ────────────────────────────────────────────────────
/**
 * Creating a new category
 * 
 * @example
 * POST /api/categories
 * {
 *   "name": "Italian Cuisine",
 *   "description": "Traditional Italian dishes",
 *   "image": "https://...",
 *   "active": true
 * }
 */
const booleanSchema = z.preprocess((val) => {
    if (typeof val === 'string') {
        if (val.toLowerCase() === 'true') return true;
        if (val.toLowerCase() === 'false') return false;
    }
    return val;
}, z.coerce.boolean().default(true));

export const createCategorySchema = z.object({
    name: z
        .string()
        .min(1, 'Category name is required')
        .max(100, 'Category name must be less than 100 characters')
        .trim(),
    image: z
        .string()
        .url('Invalid image URL')
        .optional(),
    isActive: booleanSchema,
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

/**
 * Updating a category
 * All fields are optional
 */
export const updateCategorySchema = createCategorySchema.partial();
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

// ─── MENU ITEM SCHEMAS ───────────────────────────────────────────────────
/**
 * Creating a menu item
 * 
 * @example
 * POST /api/menu
 * {
 *   "name": "Spaghetti Carbonara",
 *   "description": "Classic Italian pasta with cream sauce",
 *   "price": 12.99,
 *   "category": "507f1f77bcf86cd799439011",  // MongoDB ID
 *   "image": "https://...",
 *   "ingredients": ["pasta", "eggs", "bacon", "cheese"],
 *   "spicy": "low",
 *   "preparationTime": 20
 * }
 */
export const createMenuItemSchema = z.object({
    name: z
        .string()
        .min(1, 'Menu item name is required')
        .max(100, 'Name must be less than 100 characters')
        .trim(),
    description: z
        .string()
        .min(10, 'Description must be at least 10 characters')
        .max(500, 'Description must be less than 500 characters')
        .trim(),
    price: z.coerce.number().positive('Price must be greater than 0').max(9999.99, 'Price is too high'),
    category: mongoIdSchema,
    ingredients: z
        .preprocess(safeJsonParse, z.array(z.string()))
        .optional(),
    spicy: z
        .enum(['low', 'medium', 'high'])
        .optional(),
    isVegetarian: booleanSchema.default(false),
    preparationTime: z.coerce.number().int().positive().optional(),
    isAvailable: booleanSchema,
    featured: booleanSchema.default(false),
});

export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;

/**
 * Updating a menu item
 */
export const updateMenuItemSchema = createMenuItemSchema.partial();
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;

// ─── REVIEW SCHEMAS ─────────────────────────────────────────────────────
/**
 * Creating a review
 * 
 * @example
 * POST /api/reviews
 * {
 *   "menuItemId": "507f1f77bcf86cd799439011",
 *   "rating": 5,
 *   "review": "Best pasta I've ever had!"
 * }
 */
export const createReviewSchema = z.object({
    menuItemId: mongoIdSchema,
    rating: z
        .number()
        .int()
        .min(1, 'Rating must be at least 1')
        .max(5, 'Rating must be at most 5'),
    review: z
        .string()
        .min(2, 'Review must be at least 2 characters')
        .max(500, 'Review must be less than 500 characters')
        .trim(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

/**
 * Updating a review
 */
export const updateReviewSchema = createReviewSchema.partial();
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;

// ─── TABLE BOOKING SCHEMAS ──────────────────────────────────────────────
/**
 * Creating a table booking
 * 
 * @example
 * POST /api/bookings
 * {
 *   "name": "John Doe",
 *   "email": "john@example.com",
 *   "phone": "1234567890",
 *   "guests": 4,
 *   "date": "2024-03-15T19:00:00Z",
 *   "time": "19:00",
 *   "tableType": "window",
 *   "specialRequest": "Window seat please"
 * }
 */
export const createBookingSchema = z.object({
    name: z
        .string()
        .min(2, 'Name must be at least 2 characters')
        .max(100, 'Name must be less than 100 characters')
        .trim(),
    email: z
        .string()
        .email('Invalid email address')
        .toLowerCase()
        .trim(),
    phone: z
        .string()
        .regex(/^\d{10,15}$/, 'Phone must be 10-15 digits'),
    guests: z
        .number()
        .int()
        .min(1, 'Must book for at least 1 person')
        .max(20, 'Maximum 20 people per booking'),
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
    time: z
        .string()
        .regex(/^([01]\d|2[0-3]):?([0-5]\d)$/, 'Invalid time format (HH:mm)'),
    tableType: z
        .string()
        .optional(),
    tableId: mongoIdSchema.optional(),
    duration: z.coerce.number().int().positive().default(60).optional(),
    specialRequest: z
        .string()
        .max(500, 'Special request must be less than 500 characters')
        .trim()
        .optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

/**
 * Updating booking status
 */
export const updateBookingStatusSchema = z.object({
    status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
});

export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;

// ─── ORDER SCHEMAS ──────────────────────────────────────────────────────
/**
 * Creating an order
 * 
 * @example
 * POST /api/orders
 * {
 *   "items": [
 *     { "menuItemId": "507f...", "quantity": 2 },
 *     { "menuItemId": "507f...", "quantity": 1 }
 *   ],
 *   "deliveryAddress": "123 Main St, City, State 12345",
 *   "paymentMethod": "card",
 *   "orderCode": "ORD-123456"
 * }
 */
export const orderItemSchema = z.object({
    menuItemId: mongoIdSchema,
    quantity: z
        .number()
        .int()
        .min(1, 'Quantity must be at least 1')
        .max(100, 'Quantity must be at most 100'),
});

export const createOrderSchema = z.object({
    items: z
        .array(orderItemSchema)
        .min(1, 'Order must contain at least one item'),
    deliveryAddress: z
        .string()
        .min(5, 'Delivery address must be at least 5 characters')
        .max(500, 'Delivery address must be less than 500 characters'),
    paymentMethod: z
        .enum(['card', 'cash_on_delivery'])
        .default('card'),
    specialInstructions: z
        .string()
        .max(500, 'Special instructions must be less than 500 characters')
        .trim()
        .optional(),
    orderCode: z.string().min(1, 'Order code is required'),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

/**
 * Stripe checkout schema
 */
export const stripeCheckoutSchema = createOrderSchema.omit({ orderCode: true, paymentMethod: true });
export type StripeCheckoutInput = z.infer<typeof stripeCheckoutSchema>;

/**
 * Updating order status
 */
export const updateOrderStatusSchema = z.object({
    orderStatus: z.enum(['pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled']),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

// ─── CHEF SCHEMAS ────────────────────────────────────────────────────────
/**
 * Creating a chef
 */
export const createChefSchema = z.object({
    name: z.string().min(2).max(100),
    role: z.string().min(2).max(100),
    bio: z.string().min(10).max(1000).optional(),
    experience: z.string().optional(),
    specialties: z.preprocess((val) => (typeof val === 'string' ? JSON.parse(val) : val), z.array(z.string())).optional(),
    signatureDishes: z.preprocess((val) => (typeof val === 'string' ? JSON.parse(val) : val), z.array(z.any())).optional(),
    awards: z.preprocess((val) => (typeof val === 'string' ? JSON.parse(val) : val), z.array(z.string())).optional(),
    socialLinks: z.preprocess((val) => (typeof val === 'string' ? JSON.parse(val) : val), z.record(z.string(), z.string())).optional(),
    isActive: booleanSchema,
});

/**
 * Updating a chef
 */
export const updateChefSchema = createChefSchema.partial();

// ─── QUERY PAGINATION SCHEMAS ───────────────────────────────────────────
/**
 * For GET endpoints with pagination
 * 
 * @example
 * GET /api/menu?page=1&limit=10&sort=-createdAt&search=pasta
 */
export const paginationQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    sort: z.string().optional(),
    search: z.string().optional(),
    status: z.string().optional(),
});

export type PaginationQueryInput = z.infer<typeof paginationQuerySchema>;

// ─── ID PARAMETER SCHEMA ────────────────────────────────────────────────
/**
 * For routes with :id parameter
 * 
 * @example
 * router.get('/:id', validate(idParamSchema, ValidationSource.PARAMS), getById);
 */
export const idParamSchema = z.object({
    id: mongoIdSchema,
});

export type IdParamInput = z.infer<typeof idParamSchema>;

// ─── FILTER SCHEMAS ────────────────────────────────────────────────────
/**
 * Menu filter query
 * 
 * @example
 * GET /api/menu?category=507f...&spicy=high&vegetarian=true
 */
export const menuFilterQuerySchema = z.object({
    category: mongoIdSchema.optional(),
    spicy: z.enum(['low', 'medium', 'high']).optional(),
    vegetarian: z
        .string()
        .transform((val) => val === 'true')
        .optional(),
    minPrice: z
        .string()
        .regex(/^\d+\.?\d*$/, 'minPrice must be a number')
        .transform((val) => parseFloat(val))
        .optional(),
    maxPrice: z
        .string()
        .regex(/^\d+\.?\d*$/, 'maxPrice must be a number')
        .transform((val) => parseFloat(val))
        .optional(),
});

export type MenuFilterQueryInput = z.infer<typeof menuFilterQuerySchema>;

/**
 * Order filter query
 * 
 * @example
 * GET /api/orders?status=pending&startDate=2024-03-01&endDate=2024-03-10
 */
export const orderFilterQuerySchema = z.object({
    status: z.enum(['pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled']).optional(),
    startDate: z
        .string()
        .datetime()
        .optional(),
    endDate: z
        .string()
        .datetime()
        .optional(),
});

export type OrderFilterQueryInput = z.infer<typeof orderFilterQuerySchema>;

```

### server/src/schemas/authSchemas.ts

```typescript
import { z } from 'zod';

/**
 * Auth Validation Schemas using Zod
 *
 * These schemas provide:
 * ✅ Type-safe validation
 * ✅ XSS protection (Zod trims and sanitizes strings by default)
 * ✅ NoSQL injection prevention (explicitly validates field types)
 * ✅ Clear error messages
 * ✅ Automatic type inference for controllers
 */

// ─── Email Validation ──────────────────────────────────────────────────────────
const emailSchema = z
    .string()
    .min(1, 'Email is required')
    .email('Please provide a valid email address')
    .toLowerCase()
    .trim();

// ─── Password Validation ──────────────────────────────────────────────────────
const passwordSchema = z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number');

// ─── Name Validation ───────────────────────────────────────────────────────────
const nameSchema = z
    .string()
    .min(1, 'Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters')
    .trim()
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes');

// ─── Register Schema ──────────────────────────────────────────────────────────
/**
 * Validates user registration request body
 *
 * @example
 * router.post('/register', validate(registerSchema, ValidationSource.BODY), register);
 */
export const registerSchema = z.object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

// ─── Login Schema ─────────────────────────────────────────────────────────────
/**
 * Validates user login request body
 * Note: Password is intentionally not validated against complex rules here
 * to provide better UX for incorrect password attempts
 */
export const loginSchema = z.object({
    email: emailSchema,
    password: z
        .string()
        .min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ─── Email Verification Schema ────────────────────────────────────────────────
/**
 * Validates email verification request
 */
export const verifyEmailSchema = z.object({
    email: emailSchema,
    otp: z
        .string()
        .length(6, 'OTP must be exactly 6 digits')
        .regex(/^\d+$/, 'OTP must contain only numbers'),
});

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

// ─── Forgot Password Schema ───────────────────────────────────────────────────
/**
 * Validates forgot password request
 */
export const forgotPasswordSchema = z.object({
    email: emailSchema,
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ─── Reset Password Schema ───────────────────────────────────────────────────
/**
 * Validates password reset request
 */
export const resetPasswordSchema = z.object({
    email: emailSchema,
    otp: z
        .string()
        .length(6, 'OTP must be exactly 6 digits')
        .regex(/^\d+$/, 'OTP must contain only numbers'),
    newPassword: passwordSchema,
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ─── Update Profile Schema ───────────────────────────────────────────────────
/**
 * Validates profile update request
 */
export const updateProfileSchema = z.object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    phone: z
        .string()
        .regex(/^\d+$/, 'Phone must contain only numbers')
        .min(10, 'Phone must be at least 10 digits')
        .max(15, 'Phone must be at most 15 digits')
        .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// ─── Query Pagination Schema ─────────────────────────────────────────────────
/**
 * Validates common pagination query parameters
 * @example
 * router.get('/users', validate(paginationSchema, ValidationSource.QUERY), getUsers);
 */
export const paginationSchema = z.object({
    page: z
        .string()
        .regex(/^\d+$/, 'Page must be a number')
        .transform((val) => parseInt(val, 10))
        .refine((val) => val > 0, 'Page must be greater than 0')
        .optional()
        .transform((val) => val ? parseInt(val as any, 10) : 1),
    limit: z
        .string()
        .regex(/^\d+$/, 'Limit must be a number')
        .transform((val) => parseInt(val, 10))
        .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100')
        .optional()
        .transform((val) => val ? parseInt(val as any, 10) : 10),
    sort: z
        .string()
        .optional(),
    search: z
        .string()
        .trim()
        .optional(),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

// ─── Params ID Schema ─────────────────────────────────────────────────────────
/**
 * Validates MongoDB ObjectId in URL parameters
 * @example
 * router.get('/users/:id', validate(idParamSchema, ValidationSource.PARAMS), getUser);
 */
export const idParamSchema = z.object({
    id: z
        .string()
        .trim()
        .regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID'),
});

export type IdParamInput = z.infer<typeof idParamSchema>;

```

### server/src/server.ts

```typescript
import 'dotenv/config';
import { createApp } from './app';
import connectDb from './config/connectDb';

const PORT = process.env.PORT || 3000;

// ─── Create Express app ──────────────────────────────────────────────────────
const app = createApp();

// ─── Connect DB then start server ────────────────────────────────────────────
const startServer = async () => {
    try {
        await connectDb();
        app.listen(PORT, () => {
            console.log(`\n🍽️  Restaurant API running on http://localhost:${PORT}`);
            console.log(`🌍  Environment: ${process.env.NODE_ENV || 'development'}\n`);
        });
    } catch (error) {
        console.error('❌  Server startup failed:', error);
        process.exit(1);
    }
};

// ─── Graceful shutdown handlers ──────────────────────────────────────────────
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
    process.exit(0);
});

startServer();

```

### server/src/services/cloudinaryService.ts

```typescript
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import streamifier from 'streamifier';
import cloudinaryConfig from '../config/cloudinary';

// Initialize cloudinary with config
cloudinaryConfig;

export interface ICloudinaryResponse {
    url: string;
    public_id: string;
}

/**
 * Uploads a buffer to Cloudinary
 * @param buffer The file buffer (from multer)
 * @param folder The folder path in Cloudinary
 * @returns Object containing secure_url and public_id
 */
export const uploadImage = (buffer: Buffer, folder: string): Promise<ICloudinaryResponse> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder,
                use_filename: true,
                unique_filename: true,
                resource_type: 'auto',
            },
            (error, result: UploadApiResponse | undefined) => {
                if (error || !result) {
                    console.error('Cloudinary Upload Error:', error);
                    return reject(new Error('Cloudinary upload failed'));
                }
                resolve({
                    url: result.secure_url,
                    public_id: result.public_id,
                });
            }
        );

        streamifier.createReadStream(buffer).pipe(uploadStream);
    });
};

/**
 * Deletes an image from Cloudinary using its public_id
 * @param public_id The Cloudinary public_id
 * @returns Promise resolving to the deletion result
 */
export const deleteImage = async (public_id: string): Promise<any> => {
    if (!public_id) return null;
    try {
        const result = await cloudinary.uploader.destroy(public_id);
        if (result.result !== 'ok' && result.result !== 'not found') {
            console.warn(`Cloudinary Deletion Warning for ${public_id}:`, result);
        }
        return result;
    } catch (error) {
        console.error(`Cloudinary Deletion Error for ${public_id}:`, error);
        // We don't throw here to avoid crashing the controller logic, 
        // but we log the error for tracking.
        return null;
    }
};

```

### server/src/services/orderService.ts

```typescript
// import mongoose from 'mongoose';
// import OrderModel from '../models/Order';
// import MenuItemModel from '../models/MenuItem';
// import UserModel from '../models/User';
// import AppError from '../utils/AppError';

// export default class OrderService {
//     /**
//      * Creates an order inside an ACID Transaction.
//      * Prevents partial data saving if an error occurs mid-process.
//      */
//     static async createBulletproofOrder(payload: any) {
//         // 1. Start an ACID Transaction session
//         const session = await mongoose.startSession();
//         session.startTransaction();

//         try {
//             // 2. Validate items strictly against the Database
//             const validatedItems = await Promise.all(
//                 payload.items.map(async (item: { menuItemId: string; quantity: number }) => {
//                     // Fetch the live item inside the transaction
//                     const menuItem = await MenuItemModel.findById(item.menuItemId).session(session);

//                     if (!menuItem || !menuItem.isAvailable) {
//                         throw new AppError(`Menu item "${item.menuItemId}" is unavailable or invalid.`, 400);
//                     }

//                     return {
//                         menuItem: menuItem._id,
//                         name: menuItem.name,
//                         image: menuItem.image,
//                         quantity: item.quantity,
//                         price: menuItem.price, // Server validates price natively here
//                     };
//                 })
//             );

//             // 3. Financial calculations
//             const subTotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
//             const tax = parseFloat((subTotal * 0.08).toFixed(2));
//             const deliveryFee = subTotal >= 30 ? 0 : 3.99;
//             const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

//             // 4. Create Order inside the transaction
//             const [order] = await OrderModel.create([{
//                 user: payload.userId,
//                 orderCode: payload.orderCode,
//                 items: validatedItems,
//                 deliveryAddress: payload.deliveryAddress,
//                 paymentMethod: payload.paymentMethod,
//                 subTotal,
//                 tax,
//                 deliveryFee,
//                 totalAmount,
//                 paymentStatus: payload.paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending',
//                 orderStatus: 'pending',
//                 specialInstructions: payload.specialInstructions
//             }], { session });

//             // 5. Update user history inside the transaction
//             await UserModel.findByIdAndUpdate(
//                 payload.userId,
//                 { $push: { order_history: order._id } },
//                 { session }
//             );

//             // 6. Commit the transaction (Saves everything simultaneously)
//             await session.commitTransaction();
//             return order;

//         } catch (error) {
//             // 7. Atomic Rollback: If anything fails, revert the order and history updates
//             await session.abortTransaction();
//             throw error; // Pass the error back up to the controller
//         } finally {
//             session.endSession();
//         }
//     }

//     /**
//      * Strict State Machine for Order Transitions
//      */
//     static async updateOrderStatus(orderId: string, newStatus: string) {
//         // Define allowable state transitions
//         const validTransitions: Record<string, string[]> = {
//             'pending': ['preparing', 'cancelled'],
//             'preparing': ['ready', 'cancelled'],
//             'ready': ['out_for_delivery', 'delivered'],
//             'out_for_delivery': ['delivered'],
//             'delivered': [],
//             'cancelled': [] // Terminal state, no escape
//         };

//         const currentOrder = await OrderModel.findById(orderId);
//         if (!currentOrder) throw new AppError('Order not found.', 404);

//         const allowedNextStates = validTransitions[currentOrder.orderStatus];

//         if (!allowedNextStates || !allowedNextStates.includes(newStatus)) {
//             throw new AppError(`State Machine Error: Cannot transition order from '${currentOrder.orderStatus}' to '${newStatus}'.`, 400);
//         }

//         currentOrder.orderStatus = newStatus as typeof currentOrder.orderStatus;
//         await currentOrder.save();

//         return currentOrder;
//     }
// }

import mongoose from 'mongoose';
import OrderModel from '../models/Order';
import MenuItemModel from '../models/MenuItem';
import UserModel from '../models/User';
import AppError from '../utils/AppError';

export default class OrderService {
    /**
     * Creates an order inside an ACID Transaction with Atomic Stock Deduction.
     * Logic: If any item is out of stock or the user update fails, the whole process reverts.
     */
    static async createBulletproofOrder(payload: {
        userId: string;
        restaurantId: string;
        orderCode: string;
        items: Array<{ menuItemId: string; quantity: number }>;
        deliveryAddress: any;
        paymentMethod: string;
        specialInstructions?: string;
    }) {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            // 1. ATOMIC VALIDATION & STOCK DEDUCTION
            // We use findOneAndUpdate with a stock check to prevent race conditions.
            const validatedItems = await Promise.all(
                payload.items.map(async (item) => {
                    const updatedMenuItem = await MenuItemModel.findOneAndUpdate(
                        {
                            _id: item.menuItemId,
                            restaurantId: payload.restaurantId, // Tenant Isolation
                            isAvailable: true,
                            stock: { $gte: item.quantity } // Concurrency Check: Only deduct if stock is enough
                        },
                        { $inc: { stock: -item.quantity } }, // Atomic Deduction
                        { session, new: true }
                    );

                    if (!updatedMenuItem) {
                        throw new AppError(
                            `Item ${item.menuItemId} is unavailable, out of stock, or invalid for this restaurant.`,
                            400
                        );
                    }

                    return {
                        menuItem: updatedMenuItem._id,
                        name: updatedMenuItem.name,
                        image: updatedMenuItem.image,
                        quantity: item.quantity,
                        price: updatedMenuItem.price, // Trust the DB price, not the client
                    };
                })
            );

            // 2. FINANCIAL CALCULATIONS
            const subTotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
            const tax = parseFloat((subTotal * 0.08).toFixed(2));
            const deliveryFee = subTotal >= 30 ? 0 : 3.99;
            const totalAmount = parseFloat((subTotal + tax + deliveryFee).toFixed(2));

            // 3. CREATE ORDER RECORD
            const [order] = await OrderModel.create(
                [
                    {
                        user: payload.userId,
                        restaurantId: payload.restaurantId, // SaaS Scoping
                        orderCode: payload.orderCode,
                        items: validatedItems,
                        deliveryAddress: payload.deliveryAddress,
                        paymentMethod: payload.paymentMethod,
                        subTotal,
                        tax,
                        deliveryFee,
                        totalAmount,
                        paymentStatus: 'pending',
                        orderStatus: 'pending',
                        specialInstructions: payload.specialInstructions,
                    },
                ],
                { session }
            );

            // 4. UPDATE USER ORDER HISTORY
            await UserModel.findByIdAndUpdate(
                payload.userId,
                { $push: { order_history: order._id } },
                { session }
            );

            // 5. COMMIT TRANSACTION
            // If we reached here, everything succeeded. Save to DB.
            await session.commitTransaction();
            return order;

        } catch (error) {
            // 6. ATOMIC ROLLBACK
            // If any item was out of stock or a DB error occurred, 
            // all stock deductions and records are automatically reverted.
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }

    /**
     * Strict State Machine for Order Transitions with Tenant Isolation
     */
    static async updateOrderStatus(orderId: string, restaurantId: string, newStatus: string) {
        const validTransitions: Record<string, string[]> = {
            'pending': ['preparing', 'cancelled'],
            'preparing': ['ready', 'cancelled'],
            'ready': ['out_for_delivery', 'delivered'],
            'out_for_delivery': ['delivered'],
            'delivered': [],
            'cancelled': []
        };

        // Ensure we only find orders belonging to this specific restaurant owner
        const currentOrder = await OrderModel.findOne({ _id: orderId, restaurantId });

        if (!currentOrder) {
            throw new AppError('Order not found or you do not have permission.', 404);
        }

        const allowedNextStates = validTransitions[currentOrder.orderStatus];

        if (!allowedNextStates || !allowedNextStates.includes(newStatus)) {
            throw new AppError(
                `Invalid transition: Cannot move order from '${currentOrder.orderStatus}' to '${newStatus}'.`,
                400
            );
        }

        currentOrder.orderStatus = newStatus as any;
        await currentOrder.save();

        return currentOrder;
    }
}

```

### server/src/tmp_list_users.ts

```typescript
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const listUsers = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI not defined');
    
    await mongoose.connect(uri);
    console.log('Connected to DB');
    
    const User = mongoose.model('User', new mongoose.Schema({
      email: String,
      role: String,
      name: String
    }));
    
    const users = await User.find({ role: 'admin' });
    console.log('Admin Users:');
    users.forEach(u => console.log(`- ${u.name} (${u.email})`));
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

listUsers();

```

### server/src/types/express.d.ts

```typescript
import { IUser } from '../models/User';

declare global {
    namespace Express {
        interface Request {
            user?: IUser & { _id: import('mongoose').Types.ObjectId };
        }
    }
}

export { };

```

### server/src/utils/apiFeatures.ts

```typescript
import { Query } from 'mongoose';

interface QueryString {
    page?: string;
    sort?: string;
    limit?: string;
    fields?: string;
    search?: string;
    category?: string;
    [key: string]: string | undefined;
}

class ApiFeatures<T> {
    public query: Query<T[], T>;
    private queryString: QueryString;

    constructor(query: Query<T[], T>, queryString: QueryString) {
        this.query = query;
        this.queryString = queryString;
    }

    /** Full-text search on `name` and `description` fields */
    search(): this {
        if (this.queryString.search) {
            const regex = new RegExp(this.queryString.search, 'i');
            this.query = this.query.find({
                $or: [{ name: regex }, { description: regex }],
            } as Parameters<typeof this.query.find>[0]);
        }
        return this;
    }

    /** Filter by any field (excludes pagination/sort/fields) */
    filter(): this {
        const queryObj = { ...this.queryString };
        const excluded = ['page', 'sort', 'limit', 'fields', 'search'];
        excluded.forEach((el) => delete queryObj[el]);

        // Support advanced filtering: gte, gt, lte, lt → $gte, $gt …
        let queryStr = JSON.stringify(queryObj);
        queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

        this.query = this.query.find(JSON.parse(queryStr));
        return this;
    }

    sort(): this {
        if (this.queryString.sort) {
            const sortBy = this.queryString.sort.split(',').join(' ');
            this.query = this.query.sort(sortBy);
        } else {
            this.query = this.query.sort('-createdAt');
        }
        return this;
    }

    limitFields(): this {
        if (this.queryString.fields) {
            const fields = this.queryString.fields.split(',').join(' ');
            this.query = this.query.select(fields);
        } else {
            this.query = this.query.select('-__v');
        }
        return this;
    }

    paginate(): this {
        const page = parseInt(this.queryString.page || '1', 10);
        const limit = parseInt(this.queryString.limit || '12', 10);
        const skip = (page - 1) * limit;
        this.query = this.query.skip(skip).limit(limit);
        return this;
    }
}

export default ApiFeatures;

```

### server/src/utils/AppError.ts

```typescript
class AppError extends Error {
    public readonly statusCode: number;
    public readonly status: string;
    public readonly success: boolean = false;
    public readonly isOperational: boolean;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;

        // Capture stack trace (v8 only)
        Error.captureStackTrace(this, this.constructor);
    }
}

export default AppError;

```

### server/src/utils/asyncHandler.ts

```typescript
import { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncFn = (req: Request, res: Response, next: NextFunction) => Promise<void | Response>;

const asyncHandler = (fn: AsyncFn): RequestHandler => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

export default asyncHandler;

```

### server/src/utils/email.ts

```typescript
import nodemailer from 'nodemailer';

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export const sendEmail = async (options: EmailOptions): Promise<void> => {
    await transporter.sendMail({
        from: process.env.EMAIL_FROM || 'Restaurant App <no-reply@restaurant.com>',
        to: options.to,
        subject: options.subject,
        text: options.text || '',
        html: options.html,
    });
};

export const verifyEmailTemplate = (name: string, otp: string): string => `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 30px;">
  <div style="max-width: 480px; margin: auto; background: #fff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
    <h2 style="color: #e65100;">🍽️ Restaurant App – Email Verification</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>Use the OTP below to verify your email address. It expires in <strong>10 minutes</strong>.</p>
    <div style="text-align:center; margin: 30px 0;">
      <span style="font-size: 36px; letter-spacing: 8px; font-weight: bold; color: #e65100;">${otp}</span>
    </div>
    <p>If you didn't create an account, please ignore this email.</p>
    <p style="color:#888; font-size:12px;">© 2025 Restaurant App. All rights reserved.</p>
  </div>
</body>
</html>
`;

export const forgotPasswordTemplate = (name: string, otp: string): string => `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 30px;">
  <div style="max-width: 480px; margin: auto; background: #fff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
    <h2 style="color: #e65100;">🔐 Password Reset – Restaurant App</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>Use this OTP to reset your password. It expires in <strong>10 minutes</strong>.</p>
    <div style="text-align:center; margin: 30px 0;">
      <span style="font-size: 36px; letter-spacing: 8px; font-weight: bold; color: #e65100;">${otp}</span>
    </div>
    <p>If you did not request a password reset, ignore this email.</p>
    <p style="color:#888; font-size:12px;">© 2025 Restaurant App. All rights reserved.</p>
  </div>
</body>
</html>
`;

```

### server/src/utils/generateToken.ts

```typescript
import jwt from 'jsonwebtoken';

interface TokenPayload {
    id: string;
}

export const generateAccessToken = (userId: string): string => {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
    if (!secret) throw new Error('JWT_SECRET is not defined');
    return jwt.sign({ id: userId } as TokenPayload, secret, { expiresIn } as jwt.SignOptions);
};

export const generateRefreshToken = (userId: string): string => {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
    if (!secret) throw new Error('JWT_SECRET is not defined');
    return jwt.sign({ id: userId } as TokenPayload, secret, { expiresIn } as jwt.SignOptions);
};

export const verifyToken = (token: string): TokenPayload => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not defined');
    return jwt.verify(token, secret) as TokenPayload;
};

```

### server/src/verify_deletion.ts

```typescript
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const verifyDeletion = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI not defined');
    
    await mongoose.connect(uri);
    console.log('Connected to DB');
    
    // Check Menu Item (Spicy Beef Pizza)
    const MenuItem = mongoose.model('MenuItem', new mongoose.Schema({
        name: String,
        isAvailable: Boolean
    }, { collection: 'menuitems' }));
    
    const pizza = await MenuItem.findOne({ name: 'Spicy Beef Pizza' });
    if (!pizza) {
        console.log('✅ Spicy Beef Pizza: Record NOT FOUND (Permanently Deleted)');
    } else if (pizza.isAvailable === false) {
        console.log('✅ Spicy Beef Pizza: Record FOUND but isAvailable is FALSE (Soft Deleted)');
    } else {
        console.log('❌ Spicy Beef Pizza: Record FOUND and isAvailable is TRUE (Delete Failed)');
    }
    
    // Check Category (Admin Test)
    // Assuming Category also has a soft delete or is hard deleted.
    // I will check the model just in case.
    const Category = mongoose.model('Category', new mongoose.Schema({
        name: String,
        isActive: Boolean
    }));
    
    const category = await Category.findOne({ name: 'Admin Test' });
    if (!category) {
        console.log('✅ Admin Test Category: Record NOT FOUND (Permanently Deleted)');
    } else {
        console.log('❌ Admin Test Category: Record FOUND (Delete Failed)');
    }
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

verifyDeletion();

```

### server/tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "removeComments": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noImplicitReturns": false,
    "noFallthroughCasesInSwitch": true,
    "moduleResolution": "node",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}

```

### server/vercel.json

```json
{
    "version": 2,
    "buildCommand": "npm run build",
    "env": {
        "NODE_ENV": "production"
    },
    "builds": [
        {
            "src": "src/server.ts",
            "use": "@vercel/node",
            "config": {
                "nodeVersion": "20.x",
                "includeFiles": [
                    "dist/**",
                    "node_modules/**"
                ]
            }
        }
    ],
    "routes": [
        {
            "src": "/(.*)",
            "dest": "src/server.ts"
        }
    ]
}
```

### client/eslint.config.js

```javascript
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
])

```

### client/package.json

```json
{
  "name": "resturent-web",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.2.1",
    "@turf/turf": "^7.3.4",
    "@types/leaflet": "^1.9.21",
    "axios": "^1.13.6",
    "clsx": "^2.1.1",
    "framer-motion": "^12.35.0",
    "gsap": "^3.14.2",
    "leaflet": "^1.9.4",
    "lucide-react": "^0.577.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "react-hot-toast": "^2.6.0",
    "react-leaflet": "^5.0.0",
    "react-router-dom": "^7.13.1",
    "swiper": "^12.1.2",
    "tailwind-merge": "^3.5.0"
  },
  "devDependencies": {
    "@clerk/clerk-react": "^5.61.3",
    "@eslint/js": "^9.39.1",
    "@hookform/resolvers": "^5.2.2",
    "@tanstack/react-query": "^5.90.21",
    "@types/node": "^24.10.1",
    "@types/react": "^19.2.7",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^5.1.1",
    "autoprefixer": "^10.4.27",
    "eslint": "^9.39.1",
    "eslint-plugin-react-hooks": "^7.0.1",
    "eslint-plugin-react-refresh": "^0.4.24",
    "globals": "^16.5.0",
    "msw": "^2.12.10",
    "postcss": "^8.5.8",
    "react-hook-form": "^7.71.2",
    "tailwindcss": "^4.2.1",
    "typescript": "~5.9.3",
    "typescript-eslint": "^8.48.0",
    "uuid": "^13.0.0",
    "vite": "^7.3.1",
    "zod": "^4.3.6",
    "zustand": "^5.0.11"
  }
}

```

### client/src/App.tsx

```typescript
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { Hero } from '@/components/sections/hero';
import { Offers } from '@/components/sections/offers';
import { Menu } from '@/components/sections/menu';
import { About } from '@/components/sections/about';
import { Booking } from '@/components/sections/booking';
import { RootLayout } from "./layouts/root-layout";
import { UserProfile } from '@/pages/UserProfile';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrderTracking } from '@/pages/OrderTracking';
import { BookTablePage } from '@/pages/BookTablePage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { AboutPage } from '@/pages/AboutPage';
import { ChefsPage } from '@/pages/ChefsPage';
import { ChefDetailPage } from '@/pages/ChefDetailPage';
import { AuthProvider } from '@/context/AuthContext';

import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import AccountPage from '@/pages/AccountPage';
import VerifyEmailPage from '@/pages/VerifyEmailPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';

const queryClient = new QueryClient();

function Home() {
  return (
    <>
      <Hero />
      <Offers />
      <Menu />
      <About />
      <Booking />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Toaster position="top-center" reverseOrder={false} />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Main App Routes */}
            <Route
              path="/*"
              element={
                <RootLayout>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/chefs" element={<ChefsPage />} />
                    <Route path="/chefs/:id" element={<ChefDetailPage />} />
                    <Route path="/profile" element={<UserProfile />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/track/:id" element={<OrderTracking />} />
                    <Route path="/book-table" element={<BookTablePage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/account" element={<AccountPage />} />
                  </Routes>
                </RootLayout>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

```

### client/src/components/Checkout/OrderSummary.tsx

```typescript
import { useCartStore } from '@/stores/useCartStore';
import { useLocationStore } from '@/stores/useLocationStore';
import { Button } from '@/components/ui/button';
import { ArrowRight, Info } from 'lucide-react';

interface OrderSummaryProps {
    orderType: 'delivery' | 'dine-in';
    isSubmitting: boolean;
}

export function OrderSummary({ orderType, isSubmitting }: OrderSummaryProps) {
    const { items, calculatePricing } = useCartStore();
    const { distanceKm, deliveryFee } = useLocationStore();

    // Base pricing from cart (might have default delivery fee, we override if it's delivery)
    const basePricing = calculatePricing();

    // Recalculate total with dynamic delivery fee
    const currentDeliveryFee = orderType === 'delivery' ? deliveryFee : 0;
    const finalTotal = basePricing.subtotal + basePricing.tax - basePricing.discount + currentDeliveryFee;

    return (
        <div className="bg-secondary p-8 rounded-3xl shadow-2xl text-white sticky top-32">
            <h3 className="text-2xl font-heading mb-8">Order Summary</h3>

            <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm py-2 border-b border-white/10">
                        <span className="text-gray-300">{item.name} <span className="text-primary ml-1">x{item.quantity}</span></span>
                        <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                ))}
            </div>

            <div className="space-y-3 pt-4 border-t border-white/20">
                <div className="flex justify-between text-gray-400 text-sm">
                    <span>Subtotal</span>
                    <span>${basePricing.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-400 text-sm">
                    <span>Tax (15%)</span>
                    <span>${basePricing.tax.toFixed(2)}</span>
                </div>

                {orderType === 'delivery' && (
                    <>
                        <div className="flex justify-between text-gray-400 text-sm">
                            <span className="flex items-center gap-1.5">
                                Delivery Fee
                                {distanceKm > 0 && <span className="text-[10px] bg-white/10 px-1.5 rounded-md">({distanceKm.toFixed(1)} km)</span>}
                            </span>
                            <span className={currentDeliveryFee === 0 ? 'text-green-400' : ''}>
                                {currentDeliveryFee === 0 ? 'FREE' : `$${currentDeliveryFee.toFixed(2)}`}
                            </span>
                        </div>
                        {distanceKm > 0 && (
                            <div className="flex items-start gap-2 bg-white/5 p-3 rounded-xl border border-white/10 mt-2">
                                <Info size={14} className="text-primary mt-0.5" />
                                <p className="text-[11px] text-gray-400 leading-tight">
                                    Delivery fee is calculated based on your distance from our kitchen.
                                </p>
                            </div>
                        )}
                    </>
                )}

                {basePricing.discount > 0 && (
                    <div className="flex justify-between text-green-400 text-sm">
                        <span>Discount</span>
                        <span>-${basePricing.discount.toFixed(2)}</span>
                    </div>
                )}

                <div className="flex justify-between text-2xl font-bold pt-6 border-t border-white/10 mt-4">
                    <span>Total</span>
                    <span className="text-primary">${finalTotal.toFixed(2)}</span>
                </div>
            </div>

            <Button
                form="checkout-form"
                disabled={isSubmitting}
                className="w-full mt-10 py-6 text-lg rounded-xl flex items-center justify-center gap-2 group"
            >
                {isSubmitting ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                    </div>
                ) : (
                    <>
                        Place Order <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                    </>
                )}
            </Button>

            <p className="text-[10px] text-gray-500 mt-4 text-center">
                By confirming, you agree to our Terms of Service.
            </p>
        </div>
    );
}

```

### client/src/components/common/animated-content.tsx

```typescript
import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedContentProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    container?: Element | string | null;
    distance?: number;
    direction?: 'vertical' | 'horizontal';
    reverse?: boolean;
    duration?: number;
    ease?: string;
    initialOpacity?: number;
    animateOpacity?: boolean;
    scale?: number;
    threshold?: number;
    delay?: number;
    disappearAfter?: number;
    disappearDuration?: number;
    disappearEase?: string;
    onComplete?: () => void;
    onDisappearanceComplete?: () => void;
}

const AnimatedContent: React.FC<AnimatedContentProps> = ({
    children,
    container,
    distance = 100,
    direction = 'vertical',
    reverse = false,
    duration = 0.8,
    ease = 'power3.out',
    initialOpacity = 0,
    animateOpacity = true,
    scale = 1,
    threshold = 0.1,
    delay = 0,
    disappearAfter = 0,
    disappearDuration = 0.5,
    disappearEase = 'power3.in',
    onComplete,
    onDisappearanceComplete,
    className = '',
    ...props
}) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        let scrollerTarget: Element | string | null = container || document.getElementById('snap-main-container') || null;

        if (typeof scrollerTarget === 'string') {
            scrollerTarget = document.querySelector(scrollerTarget);
        }

        const axis = direction === 'horizontal' ? 'x' : 'y';
        const offset = reverse ? -distance : distance;
        const startPct = (1 - threshold) * 100;

        gsap.set(el, {
            [axis]: offset,
            scale,
            opacity: animateOpacity ? initialOpacity : 1,
            visibility: 'visible'
        });

        const tl = gsap.timeline({
            paused: true,
            delay,
            onComplete: () => {
                if (onComplete) onComplete();
                if (disappearAfter > 0) {
                    gsap.to(el, {
                        [axis]: reverse ? distance : -distance,
                        scale: 0.8,
                        opacity: animateOpacity ? initialOpacity : 0,
                        delay: disappearAfter,
                        duration: disappearDuration,
                        ease: disappearEase,
                        onComplete: () => onDisappearanceComplete?.()
                    });
                }
            }
        });

        tl.to(el, {
            [axis]: 0,
            scale: 1,
            opacity: 1,
            duration,
            ease
        });

        const st = ScrollTrigger.create({
            trigger: el,
            scroller: scrollerTarget || window,
            start: `top ${startPct}%`,
            once: true,
            onEnter: () => tl.play()
        });

        return () => {
            st.kill();
            tl.kill();
        };
    }, [
        container,
        distance,
        direction,
        reverse,
        duration,
        ease,
        initialOpacity,
        animateOpacity,
        scale,
        threshold,
        delay,
        disappearAfter,
        disappearDuration,
        disappearEase,
        onComplete,
        onDisappearanceComplete
    ]);

    return (
        <div ref={ref} className={`invisible ${className}`} {...props}>
            {children}
        </div>
    );
};

export default AnimatedContent;

```

### client/src/components/common/cart-drawer.tsx

```typescript
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

// Food images mapping (reusing paths)
import f1 from '@/assets/f1.png';
import f2 from '@/assets/f2.png';
import f3 from '@/assets/f3.png';
import f4 from '@/assets/f4.png';
import f5 from '@/assets/f5.png';
import f6 from '@/assets/f6.png';
import f7 from '@/assets/f7.png';
import f8 from '@/assets/f8.png';
import f9 from '@/assets/f9.png';

const foodImages: Record<string, string> = {
    'f1.png': f1, 'f2.png': f2, 'f3.png': f3,
    'f4.png': f4, 'f5.png': f5, 'f6.png': f6,
    'f7.png': f7, 'f8.png': f8, 'f9.png': f9,
};

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
    const { items, updateQuantity, removeItem, calculatePricing } = useCartStore();
    const pricing = calculatePricing();
    const drawerRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const handleGoToCheckout = () => {
        onClose();
        navigate('/checkout');
    };

    useEffect(() => {
        const drawer = drawerRef.current;
        const overlay = overlayRef.current;

        if (isOpen) {
            document.body.style.overflow = 'hidden';
            gsap.to(overlay, { opacity: 1, display: 'block', duration: 0.3 });
            gsap.to(drawer, { x: 0, duration: 0.5, ease: 'power3.out' });
        } else {
            document.body.style.overflow = 'unset';
            gsap.to(drawer, { x: '100%', duration: 0.5, ease: 'power3.in' });
            gsap.to(overlay, { opacity: 0, display: 'none', duration: 0.3 });
        }
    }, [isOpen]);

    return (
        <>
            <div
                ref={overlayRef}
                className="fixed inset-0 bg-black/60 z-[60] hidden opacity-0"
                onClick={onClose}
            />

            <div
                ref={drawerRef}
                className="fixed top-0 right-0 h-full w-full sm:w-[500px] bg-white z-[70] shadow-2xl flex flex-col translate-x-full"
            >
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-secondary text-white">
                    <div className="flex items-center gap-3">
                        <ShoppingBag className="text-primary" />
                        <span className="text-xl font-heading">Your Order</span>
                        <span className="bg-primary text-secondary text-xs font-bold px-2 py-1 rounded-full">
                            {items.length} Items
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                            <ShoppingBag size={80} strokeWidth={1} />
                            <p className="text-lg">Your cart is empty</p>
                            <Button variant="outline" onClick={onClose}>
                                Explore Menu
                            </Button>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.id} className="flex gap-6 items-center group">
                                <div className="w-24 h-24 bg-gray-50 rounded-2xl p-2 flex items-center justify-center overflow-hidden border border-gray-100">
                                    <img
                                        src={foodImages[item.image || '']}
                                        alt={item.name}
                                        className="w-full h-full object-contain"
                                    />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-secondary text-lg">{item.name}</h4>
                                    <p className="text-primary font-bold text-xl">
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </p>
                                    <div className="mt-4 flex items-center gap-4">
                                        <div className="flex items-center bg-gray-100 rounded-xl p-1 border border-gray-200">
                                            <button
                                                onClick={() => updateQuantity(item.id, -1)}
                                                className="w-10 h-10 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-primary hover:text-white transition-all text-secondary"
                                            >
                                                <Minus size={18} strokeWidth={3} />
                                            </button>
                                            <span className="w-12 text-center font-bold text-xl text-secondary">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => updateQuantity(item.id, 1)}
                                                className="w-10 h-10 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-primary hover:text-white transition-all text-secondary"
                                            >
                                                <Plus size={18} strokeWidth={3} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className="p-3 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all opacity-0 group-hover:opacity-100 border border-transparent hover:border-red-100"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="p-6 border-t border-gray-100 bg-gray-50 space-y-4">
                        <div className="space-y-3 pb-4">
                            <div className="flex justify-between text-gray-500 font-medium">
                                <span>Subtotal</span>
                                <span>${pricing.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-500 font-medium">
                                <span>Tax (15%)</span>
                                <span>${pricing.tax.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-2xl font-bold text-secondary pt-2">
                                <span>Grand Total</span>
                                <span className="text-primary">${pricing.total.toFixed(2)}</span>
                            </div>
                        </div>
                        <Button className="w-full py-6 text-xl rounded-2xl shadow-xl shadow-primary/20" size="md" onClick={handleGoToCheckout}>
                            Go to Checkout
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}

```

### client/src/components/common/footer.tsx

```typescript
import { MapPin, Phone, Mail, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';

export function Footer() {
    return (
        <footer className="bg-secondary text-white pt-20 pb-10">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                {/* Contact Info */}
                <div className="space-y-6">
                    <h3 className="text-2xl font-heading mb-6">Contact Us</h3>
                    <div className="flex flex-col items-center space-y-4">
                        <a href="#" className="group flex items-center space-x-3 hover:text-primary transition-colors">
                            <MapPin className="text-primary group-hover:scale-110 transition-transform" />
                            <span>Location</span>
                        </a>
                        <a href="tel:+011234567890" className="group flex items-center space-x-3 hover:text-primary transition-colors">
                            <Phone className="text-primary group-hover:scale-110 transition-transform" />
                            <span>Call +01 1234567890</span>
                        </a>
                        <a href="mailto:demo@gmail.com" className="group flex items-center space-x-3 hover:text-primary transition-colors">
                            <Mail className="text-primary group-hover:scale-110 transition-transform" />
                            <span>demo@gmail.com</span>
                        </a>
                    </div>
                </div>

                {/* Brand & Social */}
                <div className="space-y-6">
                    <a href="#" className="text-4xl font-heading text-white hover:text-primary transition-colors">
                        Feane
                    </a>
                    <p className="text-gray-400 max-w-sm mx-auto">
                        Necessary, making this the first true generator on the Internet. It uses a dictionary of over 200 Latin words, combined with
                    </p>
                    <div className="flex items-center justify-center space-x-4 pt-4">
                        <SocialIcon icon={<Facebook size={20} />} href="#" />
                        <SocialIcon icon={<Twitter size={20} />} href="#" />
                        <SocialIcon icon={<Linkedin size={20} />} href="#" />
                        <SocialIcon icon={<Instagram size={20} />} href="#" />
                    </div>
                </div>

                {/* Opening Hours */}
                <div className="space-y-6">
                    <h3 className="text-2xl font-heading mb-6">Opening Hours</h3>
                    <div className="space-y-2 text-gray-400">
                        <p>Everyday</p>
                        <p>10.00 Am -10.00 Pm</p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/10 text-center text-gray-400">
                <p>© {new Date().getFullYear()} All Rights Reserved By Free Html Templates</p>
            </div>
        </footer>
    );
}

function SocialIcon({ icon, href }: { icon: React.ReactNode; href: string }) {
    return (
        <a
            href={href}
            className="h-10 w-10 rounded-full bg-white text-secondary flex items-center justify-center hover:bg-primary hover:text-secondary transition-all hover:-translate-y-1"
        >
            {icon}
        </a>
    );
}

```

### client/src/components/common/FormField.tsx

```typescript
import React, { ChangeEvent, ReactNode } from 'react';

interface FormFieldProps {
  label?: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  error?: string;
  className?: string;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  icon,
  error,
  className = '',
}) => {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition disabled:opacity-50 disabled:cursor-not-allowed ${
            error ? 'border-red-500' : ''
          }`}
        />
        {icon && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
            {icon}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
    </div>
  );
};

export default FormField;

```

### client/src/components/common/navbar.tsx

```typescript
import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu as MenuIcon, X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AnimatedContent from '@/components/common/animated-content';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Menu', href: '/#menu' },
    { name: 'About', href: '/about' },
    { name: 'Book Table', href: '/book-table' },
];

const mobileNavLinks = [
    { name: 'Home', href: '/' },
    { name: 'Menu', href: '/#menu' },
    { name: 'About', href: '/about' },
    { name: 'Get Order', href: '/cart' },
    { name: 'Book Table', href: '/book-table' },
];

export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { items, toggleCart, isCartOpen } = useCartStore();
    const { user } = useAuthStore();
    const cartCount = items.length;
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isMobileMenuOpen]);

    // Close menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const handleMobileCartClick = () => {
        setIsMobileMenuOpen(false);
        if (!isCartOpen) toggleCart();
    };

    return (
        <nav
            className={cn(
                'fixed top-0 left-0 right-0 z-[60] transition-all duration-300 px-6 py-4',
                isScrolled ? 'bg-zinc-950/90 backdrop-blur-md shadow-lg border-b border-white/5' : 'bg-transparent'
            )}
        >
            <AnimatedContent direction="vertical" distance={-50} className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="text-3xl font-heading text-white hover:text-primary transition-colors z-50 relative">
                    Feane
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center space-x-8">
                    {navLinks.map((link) => (
                        <a
                            key={link.name}
                            href={link.href}
                            className="text-white hover:text-primary transition-colors uppercase tracking-widest text-sm font-medium"
                        >
                            {link.name}
                        </a>
                    ))}
                </div>

                {/* Action Icons (Desktop) */}
                <div className="hidden lg:flex items-center space-x-6">
                    <button className="text-white hover:text-primary transition-colors">
                        <Search size={20} />
                    </button>
                    <button
                        onClick={toggleCart}
                        className="text-white hover:text-primary transition-colors relative"
                    >
                        <ShoppingCart size={20} />
                        <AnimatePresence>
                            {cartCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    className="absolute -top-2 -right-2 bg-primary text-secondary text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(255,165,0,0.5)]"
                                >
                                    {cartCount}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                    {user ? (
                        <button
                            onClick={() => navigate('/profile')}
                            className="text-white hover:text-primary transition-colors flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/20"
                        >
                            <User size={18} />
                            <span className="text-xs font-bold uppercase">{user.name.split(' ')[0]}</span>
                        </button>
                    ) : (
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => navigate('/login')}
                        >
                            Login
                        </Button>
                    )}
                </div>

                {/* Mobile Right Section */}
                <div className="flex lg:hidden items-center space-x-5 z-[70] relative">
                    {/* Mobile Cart */}
                    <button
                        onClick={handleMobileCartClick}
                        className="text-white hover:text-primary transition-colors relative flex items-center justify-center active:scale-95"
                    >
                        <ShoppingCart size={24} />
                        <AnimatePresence>
                            {cartCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    className="absolute -top-2 -right-2 bg-primary text-secondary text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(255,165,0,0.5)] border border-zinc-950"
                                >
                                    {cartCount}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>

                    {/* Mobile Menu Button */}
                    <button
                        className="text-white hover:text-primary transition-colors active:scale-95"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        <motion.div
                            initial={false}
                            animate={{ rotate: isMobileMenuOpen ? 90 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            {isMobileMenuOpen ? <X size={28} /> : <MenuIcon size={28} />}
                        </motion.div>
                    </button>
                </div>
            </AnimatedContent>

            {/* Mobile Menu Drawer Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: '100dvh' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                        className="lg:hidden fixed top-0 left-0 w-full bg-zinc-950/98 backdrop-blur-3xl border-t border-white/5 shadow-2xl z-[50] overflow-hidden flex flex-col pt-20"
                    >
                        {/* Close Button inside Drawer */}
                        <div className="flex justify-end px-6 mb-2">
                            <button
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-all active:scale-95 flex items-center gap-2 border border-white/5 bg-white/5"
                            >
                                <span className="text-sm font-medium pr-1">Close</span>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 flex flex-col p-6 space-y-2 overflow-y-auto w-full max-w-md mx-auto relative z-10">
                            {mobileNavLinks.map((link, idx) => {
                                const isActionItem = link.name === 'Get Order';
                                return (
                                    <motion.div
                                        initial={{ opacity: 0, x: -30 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.1 + idx * 0.1, duration: 0.4 }}
                                        key={link.name}
                                    >
                                        {isActionItem ? (
                                            <button
                                                onClick={handleMobileCartClick}
                                                className="w-full flex items-center justify-between py-4 text-gray-200 hover:text-primary text-xl font-medium border-b border-white/5 active:bg-white/5 px-4 rounded-xl transition-all"
                                            >
                                                {link.name}
                                                <ChevronRight size={20} className="text-gray-500 opacity-50" />
                                            </button>
                                        ) : (
                                            <a
                                                href={link.href}
                                                className="flex items-center justify-between py-4 text-gray-200 hover:text-primary text-xl font-medium border-b border-white/5 active:bg-white/5 px-4 rounded-xl transition-all"
                                            >
                                                {link.name}
                                                <ChevronRight size={20} className="text-gray-500 opacity-50" />
                                            </a>
                                        )}
                                    </motion.div>
                                )
                            })}

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6, duration: 0.4 }}
                                className="pt-8 pb-4"
                            >
                                <Button
                                    className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 shadow-[0_0_20px_rgba(255,165,0,0.3)] rounded-xl border-0 text-white"
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        navigate('/book-table');
                                    }}
                                >
                                    Book a Table
                                </Button>
                            </motion.div>

                            {/* Mobile User Profile Link */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.7 }}
                                className="mt-8 pb-8 pt-6 border-t border-white/5 flex justify-center"
                            >
                                {user ? (
                                    <button
                                        onClick={() => { setIsMobileMenuOpen(false); navigate('/profile'); }}
                                        className="flex items-center gap-3 text-gray-400 hover:text-white"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                                            <User size={24} />
                                        </div>
                                        <div className="flex flex-col items-start leading-tight">
                                            <span className="text-xs text-primary font-bold tracking-widest uppercase">Verified</span>
                                            <span className="font-medium text-lg text-white">{user.name}</span>
                                        </div>
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => { setIsMobileMenuOpen(false); navigate('/login'); }}
                                        className="flex items-center gap-3 text-primary hover:text-primary/80 bg-primary/10 px-8 py-3 rounded-full border border-primary/20"
                                    >
                                        <User size={20} />
                                        <span className="font-bold text-lg">Sign In</span>
                                    </button>
                                )}
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}

```

### client/src/components/Map/DeliveryMap.tsx

```typescript
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocationStore } from '@/stores/useLocationStore';
import { LocationMarker } from './LocationMarker';
import { reverseGeocode } from '@/utils/reverseGeocode';
import { calculateDistance } from '@/utils/distanceCalculator';
import { calculateDeliveryFee } from '@/utils/deliveryFeeCalculator';
import { MapPin, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Restaurant fixed location (Faisalabad example)
const RESTAURANT_LOCATION = { lat: 31.4180, lng: 73.0791 };

// Helper component to center map
function ChangeView({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, 15);
    }, [center, map]);
    return null;
}

export function DeliveryMap() {
    const {
        selectedLocation,
        address,
        setLocation,
        setAddress,
        setDistanceKm,
        setDeliveryFee,
        setIsLoadingAddress,
        isLoadingAddress
    } = useLocationStore();

    const [mapCenter, setMapCenter] = useState<[number, number]>(
        selectedLocation ? [selectedLocation.lat, selectedLocation.lng] : [RESTAURANT_LOCATION.lat, RESTAURANT_LOCATION.lng]
    );

    // Initial default location if none set
    useEffect(() => {
        if (!selectedLocation) {
            handleLocationUpdate(RESTAURANT_LOCATION.lat, RESTAURANT_LOCATION.lng);
        }
    }, []);

    const handleLocationUpdate = async (lat: number, lng: number) => {
        setLocation(lat, lng);
        setMapCenter([lat, lng]);
        setIsLoadingAddress(true);

        try {
            // Log for simulation requirements
            console.log('[Map] Location Selection:', { latitude: lat, longitude: lng });

            // 1. Reverse Geocode
            const newAddress = await reverseGeocode(lat, lng);
            setAddress(newAddress);
            console.log('Selected Location:', { lat, lng, address: newAddress });

            // 2. Calculate Distance
            const distance = calculateDistance(RESTAURANT_LOCATION, { lat, lng });
            setDistanceKm(distance);
            console.log(`Delivery distance: ${distance.toFixed(2)} km`);

            // 3. Calculate Fee
            const fee = calculateDeliveryFee(distance);
            setDeliveryFee(fee);
            console.log(`Delivery Fee: ${fee} PKR`);

        } catch (error) {
            console.error('Failed to update location details:', error);
        } finally {
            setIsLoadingAddress(false);
        }
    };

    const handleUseCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        setIsLoadingAddress(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                handleLocationUpdate(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.error('Geolocation Error:', error);
                alert('Could not get your location. Please select it on the map.');
                setIsLoadingAddress(false);
            }
        );
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
                    <MapPin className="text-primary" /> Delivery Location
                </h3>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleUseCurrentLocation}
                    className="flex items-center gap-2"
                    disabled={isLoadingAddress}
                >
                    <Navigation size={16} /> Use My Location
                </Button>
            </div>

            <div className="relative w-full h-[400px] rounded-3xl overflow-hidden border-2 border-gray-100 shadow-inner group">
                <MapContainer
                    center={mapCenter}
                    zoom={15}
                    style={{ height: '100%', width: '100%', zIndex: 1 }}
                >
                    <ChangeView center={mapCenter} />
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {selectedLocation && (
                        <LocationMarker
                            position={selectedLocation}
                            address={address}
                            onLocationChange={handleLocationUpdate}
                        />
                    )}
                </MapContainer>

                {isLoadingAddress && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-[1000] flex items-center justify-center">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs font-bold text-secondary">Fetching Address...</span>
                        </div>
                    </div>
                )}
            </div>

            {address && (
                <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Selected Address</p>
                    <p className="text-sm font-medium text-secondary leading-relaxed">
                        {address}
                    </p>
                </div>
            )}
        </div>
    );
}

```

### client/src/components/Map/LocationMarker.tsx

```typescript
import { useMemo, useRef } from 'react';
import { Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for default marker icon in Leaflet + React
const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

interface LocationMarkerProps {
    position: { lat: number; lng: number };
    address: string;
    onLocationChange: (lat: number, lng: number) => void;
}

export function LocationMarker({ position, address, onLocationChange }: LocationMarkerProps) {
    const markerRef = useRef<L.Marker>(null);

    // Allow user to click anywhere on map to move marker
    useMapEvents({
        click(e) {
            onLocationChange(e.latlng.lat, e.latlng.lng);
        },
    });

    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker != null) {
                    const { lat, lng } = marker.getLatLng();
                    onLocationChange(lat, lng);
                }
            },
        }),
        [onLocationChange]
    );

    return (
        <Marker
            draggable={true}
            eventHandlers={eventHandlers}
            position={position}
            ref={markerRef}
            icon={DefaultIcon}
        >
            <Popup minWidth={90}>
                <div className="p-2">
                    <p className="font-bold text-secondary text-sm mb-1">Delivery point</p>
                    <p className="text-xs text-gray-500">{address || 'Drag to your exact location'}</p>
                </div>
            </Popup>
        </Marker>
    );
}

```

### client/src/components/ProductDetail/IngredientsList.tsx

```typescript
import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface IngredientsListProps {
    ingredients: string[];
}

export const IngredientsList: React.FC<IngredientsListProps> = ({ ingredients }) => {
    return (
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
            <h3 className="text-xl font-bold text-secondary mb-6">Ingredients</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ingredients.map((ingredient, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-50 hover:border-primary/20 transition-colors">
                        <CheckCircle2 size={18} className="text-primary" />
                        <span className="font-medium text-gray-600">{ingredient}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

```

### client/src/components/ProductDetail/ProductCarousel.tsx

```typescript
import React, { useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import gsap from 'gsap';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

interface ProductCarouselProps {
    images: string[];
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({ images }) => {
    const carouselRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (carouselRef.current) {
            gsap.fromTo(
                carouselRef.current,
                { opacity: 0, scale: 0.9, y: 20 },
                { opacity: 1, scale: 1, y: 0, duration: 1, ease: 'power3.out' }
            );
        }
    }, []);

    return (
        <div ref={carouselRef} className="w-full rounded-2xl overflow-hidden shadow-2xl bg-gray-100">
            <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                navigation
                pagination={{ clickable: true }}
                autoplay={{ delay: 3000, disableOnInteraction: false }}
                loop={true}
                className="w-full aspect-square md:aspect-video"
            >
                {images.map((img, index) => (
                    <SwiperSlide key={index}>
                        <img
                            src={img}
                            alt={`Product view ${index + 1}`}
                            className="w-full h-full object-cover"
                        />
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

```

### client/src/components/ProductDetail/ProductInfo.tsx

```typescript
import React from 'react';
import { ShoppingCart, Star, StarHalf } from 'lucide-react';
import { Product } from '@/utils/dummyProducts';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/stores/useCartStore';
import toast from 'react-hot-toast';

interface ProductInfoProps {
    product: Product;
}

export const ProductInfo: React.FC<ProductInfoProps> = ({ product }) => {
    // Use global cart store 
    const { addItem, setIsCartOpen } = useCartStore();

    const handleAddToCart = () => {
        // Map Product to CartItem format expected by the global store
        addItem({
            id: parseInt(product.id),
            name: product.name,
            price: product.price,
            image: product.images[0]?.split('/').pop() || 'default.png', // Fallback or extract filename
        });
        toast.success(`${product.name} added to cart!`);
        setIsCartOpen(false); // Open drawer as feedback
    };

    const renderStars = (rating: number) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<Star key={i} size={18} className="fill-yellow-400 text-yellow-400" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<StarHalf key={i} size={18} className="fill-yellow-400 text-yellow-400" />);
            } else {
                stars.push(<Star key={i} size={18} className="text-gray-300" />);
            }
        }
        return stars;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <span className="bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full">
                        {product.category}
                    </span>
                    {!product.availability && (
                        <span className="bg-red-100 text-red-500 text-[10px] font-black uppercase tracking-[2px] px-3 py-1 rounded-full">
                            Out of Stock
                        </span>
                    )}
                </div>
                <h1 className="text-4xl md:text-5xl font-heading text-secondary">{product.name}</h1>
                <div className="flex items-center gap-2">
                    <div className="flex">{renderStars(product.rating)}</div>
                    <span className="text-sm font-bold text-gray-500">
                        {product.rating} ({product.reviews.length} reviews)
                    </span>
                </div>
            </div>

            <p className="text-3xl font-heading text-primary">${product.price.toFixed(2)}</p>

            <div className="border-t border-b border-gray-100 py-6">
                {/* Updated: Added review count above description */}
                <div className="flex items-center gap-2 mb-2 text-primary font-bold">
                    <Star size={18} className="fill-primary" />
                    <span>User Reviews: {product.reviews.length}</span>
                </div>
                <h3 className="text-lg font-bold text-secondary mb-2 mt-4">Description</h3>
                <p className="text-gray-500 leading-relaxed">{product.description}</p>
            </div>

            <Button
                onClick={handleAddToCart}
                disabled={!product.availability}
                className="w-full py-8 text-xl rounded-2xl flex items-center justify-center gap-4 group overflow-hidden relative"
            >
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-[-20deg]" />
                <ShoppingCart size={24} />
                Add to Cart
            </Button>
        </div>
    );
};


```

### client/src/components/ProductDetail/RelatedProducts.tsx

```typescript
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DUMMY_PRODUCTS } from '@/utils/dummyProducts';
import { ChevronRight, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

interface RelatedProductsProps {
    currentProductId: string;
    category: string;
}

export const RelatedProducts: React.FC<RelatedProductsProps> = ({ currentProductId, category }) => {
    const [displayCount, setDisplayCount] = useState(5);
    const containerRef = useRef<HTMLDivElement>(null);

    const related = DUMMY_PRODUCTS.filter(
        (p) => p.id !== currentProductId && (p.category === category || p.category === 'trending')
    );

    const visibleProducts = related.slice(0, displayCount);

    useEffect(() => {
        if (containerRef.current) {
            const cards = containerRef.current.querySelectorAll('.product-card');
            gsap.fromTo(cards,
                { opacity: 0, y: 30 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    stagger: 0.1,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 80%',
                    }
                }
            );
        }
    }, [visibleProducts]);

    return (
        <div className="space-y-8 py-12 border-t border-gray-100">
            <div className="flex justify-between items-end">
                <div>
                    <h3 className="text-3xl font-heading text-secondary">You Might Also Like</h3>
                    <p className="text-gray-400">Delicious alternatives based on your preference</p>
                </div>
                {displayCount < related.length && (
                    <button
                        onClick={() => setDisplayCount(prev => prev + 5)}
                        className="text-primary font-bold flex items-center gap-1 hover:underline group"
                    >
                        Show More <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                )}
            </div>

            <div ref={containerRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {visibleProducts.map((product) => (
                    <Link
                        key={product.id}
                        to={`/product/${product.id}`}
                        className="product-card group block"
                        onClick={() => window.scrollTo(0, 0)}
                    >
                        <div className="relative aspect-square rounded-3xl overflow-hidden mb-4 shadow-sm group-hover:shadow-xl transition-all duration-500">
                            <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <motion.div
                                    whileHover={{ scale: 1.2 }}
                                    className="bg-primary text-white p-3 rounded-full"
                                >
                                    <Plus size={24} />
                                </motion.div>
                            </div>
                            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-secondary shadow-sm">
                                ${product.price}
                            </div>
                        </div>
                        <h4 className="font-bold text-secondary group-hover:text-primary transition-colors truncate">
                            {product.name}
                        </h4>
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest">{product.category}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

```

### client/src/components/ProductDetail/ReviewsList.tsx

```typescript
import React from 'react';
import { Star, MessageSquare } from 'lucide-react';
import { Review } from '@/utils/dummyProducts';

interface ReviewsListProps {
    reviews: Review[];
}

export const ReviewsList: React.FC<ReviewsListProps> = ({ reviews }) => {
    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-secondary flex items-center gap-2">
                <MessageSquare className="text-primary" size={24} />
                Customer Reviews ({reviews.length})
            </h3>

            {reviews.length === 0 ? (
                <div className="bg-gray-50 p-8 rounded-3xl text-center border-2 border-dashed border-gray-200">
                    <p className="text-gray-400">No reviews yet. Be the first to write one!</p>
                </div>
            ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {reviews.map((review, index) => (
                        <div key={index} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="font-bold text-secondary">{review.user}</p>
                                    <p className="text-[10px] text-gray-400">{review.date || 'Recently'}</p>
                                </div>
                                <div className="flex bg-yellow-50 px-2 py-1 rounded-full items-center gap-1">
                                    <Star size={12} className="fill-yellow-400 text-yellow-400" />
                                    <span className="text-xs font-bold text-yellow-700">{review.rating}</span>
                                </div>
                            </div>
                            <p className="text-gray-500 text-sm italic">"{review.comment}"</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

```

### client/src/components/ProductDetail/WriteReviewForm.tsx

```typescript
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Star, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProductStore } from '@/store/productStore';
import toast from 'react-hot-toast';

const reviewSchema = z.object({
    user: z.string().min(2, 'Name must be at least 2 characters'),
    comment: z.string().min(5, 'Comment must be at least 5 characters'),
    rating: z.number().min(1).max(5),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface WriteReviewFormProps {
    productId: string;
}

export const WriteReviewForm: React.FC<WriteReviewFormProps> = ({ productId }) => {
    const addReview = useProductStore((state) => state.addReview);

    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ReviewFormData>({
        resolver: zodResolver(reviewSchema),
        defaultValues: {
            rating: 5,
        }
    });

    const currentRating = watch('rating');

    const onSubmit = (data: ReviewFormData) => {
        addReview(productId, {
            ...data,
            date: new Date().toISOString().split('T')[0]
        });
        toast.success('Review submitted successfully!');
        reset();
    };

    return (
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
            <h3 className="text-xl font-bold text-secondary mb-6">Write a Review</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm font-bold text-gray-500">Your Rating:</span>
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setValue('rating', star)}
                                className="focus:outline-none transition-transform active:scale-90"
                            >
                                <Star
                                    size={24}
                                    className={`${star <= currentRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-1">
                    <input
                        {...register('user')}
                        placeholder="Your Name"
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all text-gray-700 placeholder:text-gray-400"
                    />
                    {errors.user && <p className="text-red-500 text-xs px-1">{errors.user.message}</p>}
                </div>

                <div className="space-y-1">
                    <textarea
                        {...register('comment')}
                        placeholder="Share your thoughts about this product..."
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all min-h-[120px] text-gray-700 placeholder:text-gray-400"
                    />
                    {errors.comment && <p className="text-red-500 text-xs px-1">{errors.comment.message}</p>}
                </div>

                <Button type="submit" className="w-full py-6 rounded-2xl flex items-center justify-center gap-2">
                    Submit Review <Send size={18} />
                </Button>
            </form>
        </div>
    );
};

```

### client/src/components/Reservation/PaymentSection.tsx

```typescript
import { motion } from 'framer-motion';
import { CreditCard, DollarSign, CheckCircle2, ShieldCheck, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReservationStore } from '@/stores/useReservationStore';

interface PaymentSectionProps {
    onConfirm: () => void;
    isSubmitting: boolean;
}

export function PaymentSection({ onConfirm, isSubmitting }: PaymentSectionProps) {
    const { reservationFee, paymentMethod, setPaymentMethod } = useReservationStore();

    return (
        <div className="space-y-8">
            <div className="bg-secondary p-8 rounded-3xl shadow-xl text-gray-200 relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Wallet className="text-primary" size={24} /> Reservation Summary
                    </h3>

                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between items-center py-2 border-b border-white/10">
                            <span className="text-gray-400">Reservation Type</span>
                            <span className="font-bold">Table Booking</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/10">
                            <span className="text-gray-400">Processing Fee</span>
                            <span className="text-primary font-bold">$0.00</span>
                        </div>
                        <div className="flex justify-between items-center pt-4">
                            <span className="text-lg font-bold">Total Deposit</span>
                            <div className="flex items-center gap-1 text-3xl font-heading text-primary">
                                <DollarSign size={24} className="mt-1" />
                                {reservationFee}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400 bg-white/5 p-4 rounded-2xl border border-white/10">
                        <ShieldCheck size={16} className="text-green-400 shrink-0" />
                        <p>Your payment is secure. This deposit will be credited to your final bill at the restaurant.</p>
                    </div>
                </div>

                {/* Decorative background circle */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
            </div>

            <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest pl-2">Select Payment Method</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(['cod', 'stripe', 'card'] as const).map((method) => (
                        <motion.button
                            key={method}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${paymentMethod === method
                                ? 'border-primary bg-primary/5 shadow-md shadow-primary/5'
                                : 'border-gray-100 bg-white hover:border-primary/30'
                                }`}
                        >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${paymentMethod === method ? 'bg-primary text-secondary' : 'bg-gray-50 text-gray-400'
                                }`}>
                                {method === 'cod' ? <CheckCircle2 size={20} /> : <CreditCard size={20} />}
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-tight text-secondary text-center">
                                {method === 'cod' ? 'Cash on Arrival' : method === 'stripe' ? 'Stripe Pay' : 'Credit Card'}
                            </span>
                        </motion.button>
                    ))}
                </div>
            </div>

            <Button
                type="button"
                onClick={onConfirm}
                disabled={isSubmitting}
                className="w-full py-8 text-xl rounded-2xl flex items-center justify-center gap-3 shadow-xl transition-all hover:scale-[1.02]"
            >
                {isSubmitting ? (
                    'Processing Payment...'
                ) : (
                    <>
                        <CheckCircle2 size={24} /> Pay & Confirm Reservation
                    </>
                )}
            </Button>
        </div>
    );
}

```

### client/src/components/Reservation/ReservationForm.tsx

```typescript
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ReservationData, useReservationStore } from '@/stores/useReservationStore';
import { User, Phone, Users, MessageSquare } from 'lucide-react';

const reservationSchema = z.object({
    customerName: z.string().min(2, 'Name is required'),
    email: z.string().email('Valid email is required'),
    phoneNumber: z.string().min(10, 'Valid phone number is required'),
    numberOfGuests: z.number().min(1).max(8, 'Maximum 8 guests allowed'),
    specialRequest: z.string().optional()
});

interface ReservationFormProps {
    onSubmit: SubmitHandler<ReservationData>;
}

export function ReservationForm({ onSubmit }: ReservationFormProps) {
    const { guestCount } = useReservationStore();

    const { register, handleSubmit, formState: { errors } } = useForm<ReservationData>({
        resolver: zodResolver(reservationSchema),
        defaultValues: {
            customerName: '',
            email: '',
            phoneNumber: '',
            numberOfGuests: guestCount,
            specialRequest: ''
        }
    });

    return (
        <form id="reservation-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <User size={14} className="text-primary" /> Full Name
                    </label>
                    <input
                        {...register('customerName')}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm text-gray-700 placeholder:text-gray-400"
                        placeholder="John Doe"
                    />
                    {errors.customerName && <p className="text-red-500 text-xs mt-1">{errors.customerName.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <Phone size={14} className="text-primary" /> Phone Number
                    </label>
                    <input
                        {...register('phoneNumber')}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm text-gray-700 placeholder:text-gray-400"
                        placeholder="+92 300 1234567"
                    />
                    {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <MessageSquare size={14} className="text-primary" /> Email Address
                    </label>
                    <input
                        type="email"
                        {...register('email')}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm text-gray-700 placeholder:text-gray-400"
                        placeholder="john@example.com"
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <Users size={14} className="text-primary" /> Number of Guests
                    </label>
                    <input
                        type="number"
                        {...register('numberOfGuests', { valueAsNumber: true })}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm text-gray-700 placeholder:text-gray-400"
                        placeholder="1"
                    />
                    {errors.numberOfGuests && <p className="text-red-500 text-xs mt-1">{errors.numberOfGuests.message}</p>}
                </div>

                <div className="md:col-span-2 space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <MessageSquare size={14} className="text-primary" /> Special Requests
                    </label>
                    <textarea
                        {...register('specialRequest')}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm min-h-[120px] text-gray-700 placeholder:text-gray-400"
                        placeholder="e.g. Birthday decoration, window seat, baby chair..."
                    />
                </div>
            </div>
        </form>
    );
}

```

### client/src/components/sections/about.tsx

```typescript
import { Button } from '@/components/ui/button';
import AnimatedContent from '@/components/common/animated-content';
import { motion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2, ChevronRight, Play } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';

export function About() {
    const sectionRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"]
    });

    // Subtle parallax effect based on scroll
    const yParallax = useTransform(scrollYProgress, [0, 1], [50, -50]);

    return (
        <section ref={sectionRef} id="about" className="py-24 bg-zinc-950 text-white overflow-hidden relative border-t border-white/5">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/5 rounded-full blur-[120px] -z-10 cursor-default pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-yellow-500/5 rounded-full blur-[100px] -z-10 cursor-default pointer-events-none" />

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

                    {/* 3D Image Column */}
                    <div className="w-full lg:w-1/2 relative h-[500px] lg:h-[600px] flex justify-center items-center">
                        <AnimatedContent direction="horizontal" distance={-80} duration={0.8} className="relative w-full h-full flex justify-center items-center">
                            {/* Ambient glow behind image */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-tr from-orange-500/20 to-amber-500/20 rounded-full blur-3xl -z-10 pointer-events-none" />

                            <motion.div
                                style={{ y: yParallax }}
                                className="relative rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 group aspect-[4/5] w-full max-w-md mx-auto"
                            >
                                <motion.img
                                    animate={{ scale: [1, 1.05, 1] }}
                                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                    src="https://images.unsplash.com/photo-1544025162-831e5e06acba?q=80&w=1500&auto=format&fit=crop"
                                    alt="Premium Culinary Experience"
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                />
                                {/* Glassmorphism overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent pointer-events-none" />

                                {/* Floating Play Button (Micro-interaction) */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 cursor-pointer hover:bg-white/20 hover:scale-110 transition-all duration-300 shadow-xl">
                                    <Play fill="white" size={24} className="ml-1 opacity-90" />
                                </div>

                                {/* Floating stats card */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.5 }}
                                    className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-white/10 shadow-2xl"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 drop-shadow-sm" style={{ fontFamily: "'Playfair Display', serif" }}>15+</div>
                                            <div className="text-sm text-gray-400 font-medium tracking-wide">Years Experience</div>
                                        </div>
                                        <div className="h-12 w-px bg-white/20" />
                                        <div>
                                            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 drop-shadow-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Master</div>
                                            <div className="text-sm text-gray-400 font-medium tracking-wide">Chefs Inside</div>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>

                            {/* Decorative floating ingredients/elements */}
                            <motion.div
                                animate={{ y: [-15, 15, -15], rotate: [0, 45, 0] }}
                                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute top-4 right-4 lg:-right-4 w-20 h-20 bg-white/5 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center z-10 shadow-xl"
                            >
                                <span className="text-3xl">🍅</span>
                            </motion.div>
                            <motion.div
                                animate={{ y: [15, -15, 15], rotate: [0, -45, 0] }}
                                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                className="absolute bottom-20 -left-6 lg:-left-12 w-16 h-16 bg-white/5 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center z-20 shadow-xl"
                            >
                                <span className="text-2xl">🍋</span>
                            </motion.div>
                        </AnimatedContent>
                    </div>

                    {/* Text Column */}
                    <AnimatedContent direction="horizontal" distance={80} duration={0.8} className="w-full lg:w-1/2 space-y-8">
                        <div>
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 mb-6">
                                <span className="text-sm font-bold uppercase tracking-widest">Our Story</span>
                            </div>
                            <h2 className="text-5xl lg:text-6xl font-bold mb-6 leading-[1.1]" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Where Taste Meets <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-amber-600 drop-shadow-sm">Perfection</span>
                            </h2>
                        </div>

                        <div className="space-y-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                            <p className="text-gray-300 leading-relaxed text-lg font-light">
                                Founded with a passion for exceptional culinary experiences, we bring you dishes crafted from the finest locally-sourced ingredients. Our master chefs combine traditional techniques with modern innovation to create bold, unforgettable flavors.
                            </p>
                            <p className="text-gray-300 leading-relaxed text-lg font-light">
                                Every meal is a masterpiece designed to delight your senses. We believe in quality, sustainability, and serving joy on every plate.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                            {[
                                'Premium Quality Ingredients',
                                'Award-Winning Master Chefs',
                                'Hygienic Kitchen Environment',
                                'Fast & Fresh Delivery'
                            ].map((feature, idx) => (
                                <motion.div
                                    key={idx}
                                    whileHover={{ x: 5 }}
                                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors cursor-default"
                                >
                                    <div className="min-w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400">
                                        <CheckCircle2 size={16} />
                                    </div>
                                    <span className="text-gray-200 font-medium text-sm">{feature}</span>
                                </motion.div>
                            ))}
                        </div>

                        <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                            <Link to="/about" className="w-full sm:w-auto">
                                <Button size="lg" className="h-14 w-full px-8 text-lg font-semibold bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all hover:scale-105 rounded-xl">
                                    Read More
                                </Button>
                            </Link>
                            <Link to="/chefs" className="mx-auto sm:mx-0 group flex items-center gap-2 text-yellow-500 hover:text-yellow-400 font-semibold transition-colors">
                                <span className="text-lg border-b border-yellow-500/30 pb-1 group-hover:border-yellow-400/80 transition-colors">View Our Chefs</span>
                                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </AnimatedContent>
                </div>
            </div>
        </section>
    );
}

```

### client/src/components/sections/booking.tsx

```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import AnimatedContent from '@/components/common/animated-content';

export function Booking() {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        persons: '',
        date: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('📅 Table Booking Received:', {
            ...formData,
            submittedAt: new Date().toLocaleString()
        });
        alert('Thank you! Your booking request has been logged. Check console for details.');
        // Reset form
        setFormData({
            name: '',
            phone: '',
            email: '',
            persons: '',
            date: ''
        });
    };

    return (
        <section id="book" className="py-24 bg-white">
            <div className="container mx-auto px-6">
                <AnimatedContent>
                    <h2 className="text-5xl font-heading text-secondary mb-16 text-left">Book A Table</h2>
                </AnimatedContent>

                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Form Column */}
                    <AnimatedContent distance={50} className="w-full lg:w-1/2 space-y-4">
                        <form className="space-y-4" onSubmit={handleSubmit}>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter Your Full Name (e.g. John Doe)"
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors"
                                required
                            />
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Phone Number (e.g. +1 234 567 890)"
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors"
                                required
                            />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Email Address (e.g. john@example.com)"
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors"
                                required
                            />
                            <select
                                name="persons"
                                value={formData.persons}
                                onChange={handleChange}
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors bg-white"
                                required
                            >
                                <option value="" disabled>Select number of persons</option>
                                <option value="1">1 Person</option>
                                <option value="2">2 Persons</option>
                                <option value="3">3 Persons</option>
                                <option value="4">4 Persons</option>
                                <option value="5">5+ Persons</option>
                            </select>
                            <input
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors"
                                required
                            />
                            <Button type="submit" className="w-48 py-4">Book Now</Button>
                        </form>
                    </AnimatedContent>

                    {/* Map Column */}
                    <AnimatedContent delay={0.2} distance={50} className="w-full lg:w-1/2 h-[400px] rounded-2xl overflow-hidden shadow-lg border-8 border-gray-50">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.6175402015094!2d-73.985428!3d40.748441!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1620000000000!5m2!1sen!2sus"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                        ></iframe>
                    </AnimatedContent>
                </div>
            </div>
        </section>
    );
}

```

### client/src/components/sections/hero.tsx

```typescript
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import AnimatedContent from '@/components/common/animated-content';
import { ArrowRight, UtensilsCrossed, CalendarDays } from 'lucide-react';

const HERO_IMAGES = [
    {
        url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1500&auto=format&fit=crop",
        alt: "Gourmet Burger",
    },
    {
        url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1500&auto=format&fit=crop",
        alt: "Wood-Fired Pizza",
    },
    {
        url: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?q=80&w=1500&auto=format&fit=crop",
        alt: "Crispy Fried Chicken",
    },
    {
        url: "https://images.unsplash.com/photo-1600891964092-4316c288032e?q=80&w=1500&auto=format&fit=crop",
        alt: "Premium Steak",
    }
];

export function Hero() {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
        }, 5500); // 5.5 seconds
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="relative min-h-screen flex items-center bg-zinc-950 overflow-hidden pt-20 pb-16">
            {/* Dark premium background with glassmorphism glow */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-1/4 -left-64 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
                <div className="absolute top-1/2 -right-64 w-[600px] h-[600px] bg-secondary/30 rounded-full blur-[150px]" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/10 rounded-full blur-[100px]" />
                {/* Noise overlay for texture */}
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

                    {/* Text Content */}
                    <div className="w-full lg:w-1/2 pt-10 lg:pt-0">
                        <AnimatedContent
                            direction="vertical"
                            distance={40}
                            duration={0.8}
                            className="text-white space-y-8"
                        >
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
                                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                <span className="text-sm font-medium tracking-wide text-gray-300">New Premium Menu Available</span>
                            </div>

                            <h1 className="text-5xl md:text-7xl font-heading leading-[1.1] tracking-tight">
                                Crafted for True <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
                                    Food Lovers
                                </span>
                            </h1>

                            <p className="text-lg md:text-xl text-gray-400 leading-relaxed max-w-xl font-light">
                                Experience a symphony of flavors crafted with passion. We blend premium ingredients with modern culinary artistry to deliver unforgettable dining moments.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                <a href="#menu" className="group">
                                    <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 shadow-[0_0_30px_rgba(255,165,0,0.3)] hover:shadow-[0_0_40px_rgba(255,165,0,0.5)] transition-all duration-300 border-0">
                                        Order Now
                                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </a>
                                <Link to="/book-table" className="group">
                                    <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold bg-white/5 border-white/10 hover:bg-white/10 hover:text-yellow-500 text-white backdrop-blur-md transition-all duration-300">
                                        <CalendarDays className="mr-2 w-5 h-5 text-primary" />
                                        Book a Table
                                    </Button>
                                </Link>
                                <a href="#menu" className="group hidden sm:block">
                                    <Button variant="ghost" size="lg" className="h-14 px-6 text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300">
                                        <UtensilsCrossed className="mr-2 w-5 h-5" />
                                        View Menu
                                    </Button>
                                </a>
                            </div>

                            {/* Trust badges / stats */}
                            <div className="pt-8 flex items-center gap-8 border-t border-white/10">
                                <div>
                                    <p className="text-3xl font-heading text-white">4.9<span className="text-primary text-xl">★</span></p>
                                    <p className="text-sm text-gray-500">2k+ Reviews</p>
                                </div>
                                <div className="w-px h-10 bg-white/10" />
                                <div>
                                    <p className="text-3xl font-heading text-white">50<span className="text-primary">+</span></p>
                                    <p className="text-sm text-gray-500">Signature Dishes</p>
                                </div>
                                <div className="w-px h-10 hidden sm:block bg-white/10" />
                                <div className="hidden sm:block">
                                    <p className="text-3xl font-heading text-white">100<span className="text-primary">%</span></p>
                                    <p className="text-sm text-gray-500">Fresh Ingredients</p>
                                </div>
                            </div>
                        </AnimatedContent>
                    </div>

                    {/* 3D Image Content */}
                    <div className="w-full lg:w-1/2 relative h-[500px] lg:h-[650px] flex items-center justify-center">
                        {/* Glowing backing for the image */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[450px] md:h-[450px] bg-gradient-to-tr from-primary/30 to-orange-500/10 rounded-full blur-3xl z-0" />

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentImageIndex}
                                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                                animate={{
                                    opacity: 1,
                                    scale: 1,
                                    y: [0, -20, 0] // Floating animation
                                }}
                                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.5 } }}
                                transition={{
                                    opacity: { duration: 0.8 },
                                    scale: { duration: 0.8, type: "spring", bounce: 0.4 },
                                    y: { duration: 6, repeat: Infinity, ease: "easeInOut" }
                                }}
                                className="relative z-10 w-full max-w-[600px] h-full flex items-center justify-center"
                            >
                                {/* Premium floating object image - using a high-q isolated transparent burger image */}
                                <img
                                    src={HERO_IMAGES[currentImageIndex].url}
                                    alt={HERO_IMAGES[currentImageIndex].alt}
                                    className="w-[80%] md:w-full object-cover drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)] rounded-full border-4 border-white/5 shadow-2xl aspect-square"
                                    style={{
                                        maskImage: "radial-gradient(circle, black 60%, transparent 100%)",
                                        WebkitMaskImage: "radial-gradient(circle, black 60%, transparent 100%)"
                                    }}
                                />

                                {/* Floating decorative elements representing 3D nature */}
                                <motion.div
                                    animate={{ y: [0, 15, 0], rotate: [0, 10, 0] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                    className="absolute top-1/4 -right-4 w-16 h-16 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center shadow-xl rotate-12"
                                >
                                    <span className="text-2xl">🌿</span>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [0, -20, 0], rotate: [0, -15, 0] }}
                                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                                    className="absolute bottom-1/4 -left-8 w-20 h-20 bg-white/5 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center shadow-xl -rotate-12"
                                >
                                    <span className="text-3xl">🔥</span>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [0, 10, 0], scale: [1, 1.05, 1] }}
                                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                                    className="absolute top-10 left-10 px-4 py-2 bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-xl shadow-xl flex items-center gap-2"
                                >
                                    <div className="text-primary font-bold">100%</div>
                                    <div className="text-xs text-gray-300 leading-tight">Premium<br />Beef</div>
                                </motion.div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                </div>
            </div>
        </section>
    );
}

```

### client/src/components/sections/menu.tsx

```typescript
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { menuItems } from '@/data/menu';
import AnimatedContent from '@/components/common/animated-content';
import { useCartStore } from '@/stores/useCartStore';
import toast from 'react-hot-toast';

// Import all food images
import f1 from '@/assets/f1.png';
import f2 from '@/assets/f2.png';
import f3 from '@/assets/f3.png';
import f4 from '@/assets/f4.png';
import f5 from '@/assets/f5.png';
import f6 from '@/assets/f6.png';
import f7 from '@/assets/f7.png';
import f8 from '@/assets/f8.png';
import f9 from '@/assets/f9.png';

const images: Record<string, string> = {
    'f1.png': f1, 'f2.png': f2, 'f3.png': f3,
    'f4.png': f4, 'f5.png': f5, 'f6.png': f6,
    'f7.png': f7, 'f8.png': f8, 'f9.png': f9,
};

const categories = ['All', 'Burger', 'Pizza', 'Pasta', 'Fries'] as const;

export function Menu() {
    const [activeCategory, setActiveCategory] = useState<typeof categories[number]>('All');
    const [visibleCount, setVisibleCount] = useState(6);
    const { addItem, setIsCartOpen } = useCartStore();

    const filteredItems = activeCategory === 'All'
        ? menuItems
        : menuItems.filter(item => item.category === activeCategory);

    const displayItems = filteredItems.slice(0, visibleCount);

    const handleAddToCart = (item: typeof menuItems[0]) => {
        addItem(item);
        toast.success(`${item.name} added to cart!`);
        setIsCartOpen(false);
    };

    return (
        <section id="menu" className="py-20 bg-white">
            <div className="container mx-auto px-6 text-center">
                <AnimatedContent threshold={0.2}>
                    <h2 className="text-5xl font-heading text-secondary mb-12">Our Menu</h2>
                </AnimatedContent>

                {/* Category Filters */}
                <div className="flex flex-wrap justify-center gap-4 mb-16">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => {
                                setActiveCategory(cat);
                                setVisibleCount(6); // Reset count on category change
                            }}
                            className={`px-8 py-2 rounded-full transition-all tracking-wider ${activeCategory === cat
                                ? 'bg-secondary text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Menu Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {displayItems.map((item, index) => (
                        <AnimatedContent
                            key={item.id}
                            distance={30}
                            delay={(index % 3) * 0.1}
                            className="bg-secondary rounded-2xl overflow-hidden group shadow-xl relative"
                        >
                            <Link to={`/product/${item.id}`} className="block">
                                <div className="bg-[#f1f2f3] p-8 h-64 flex items-center justify-center overflow-hidden">
                                    <img
                                        src={images[item.image]}
                                        alt={item.name}
                                        className="h-full object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-110"
                                    />
                                </div>
                                <div className="p-6 text-left text-white">
                                    <h4 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{item.name}</h4>
                                    <p className="text-gray-400 text-sm mb-6 line-clamp-2">
                                        {item.description}
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xl font-bold">${item.price}</span>
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleAddToCart(item);
                                            }}
                                            className="bg-primary text-secondary p-2 rounded-full hover:bg-orange-400 transition-colors z-10 relative"
                                        >
                                            <ShoppingCart size={20} />
                                        </button>
                                    </div>
                                </div>
                            </Link>
                        </AnimatedContent>
                    ))}
                </div>

                {visibleCount < filteredItems.length && (
                    <div className="mt-16">
                        <Button
                            variant="primary"
                            size="lg"
                            onClick={() => setVisibleCount(prev => prev + 3)}
                        >
                            View More
                        </Button>
                    </div>
                )}
            </div>
        </section>
    );
}

```

### client/src/components/sections/offers.tsx

```typescript
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { offers } from '@/data/menu';
import AnimatedContent from '@/components/common/animated-content';
import o1 from '@/assets/o1.jpg';
import o2 from '@/assets/o2.jpg';

const images: Record<string, string> = {
    'o1.jpg': o1,
    'o2.jpg': o2,
};

export function Offers() {
    return (
        <section className="py-20 bg-white">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {offers.map((offer, index) => (
                        <AnimatedContent
                            key={offer.id}
                            direction="horizontal"
                            reverse={index % 2 !== 0}
                            distance={50}
                            delay={index * 0.2}
                            className="relative bg-secondary rounded-2xl overflow-hidden flex items-center p-6 min-h-[250px] group transition-all"
                        >
                            <div className="relative z-10 w-1/2 text-white">
                                <h3 className="text-3xl font-heading mb-2">{offer.title}</h3>
                                <div className="text-4xl font-bold text-primary mb-4">
                                    {offer.discount}
                                </div>
                                <a href="#menu">
                                    <Button size="md" className="group-hover:bg-orange-400">
                                        Order Now <ShoppingCart className="ml-2 w-4 h-4" />
                                    </Button>
                                </a>
                            </div>
                            <div className="absolute right-0 top-0 bottom-0 w-1/2 overflow-hidden">
                                <img
                                    src={images[offer.image]}
                                    alt={offer.title}
                                    className="h-full w-full object-cover rounded-l-full border-4 border-primary transition-transform duration-500 group-hover:scale-110"
                                />
                            </div>
                        </AnimatedContent>
                    ))}
                </div>
            </div>
        </section>
    );
}

```

### client/src/components/TableCategory/CategoryCard.tsx

```typescript
import { motion } from 'framer-motion';
import { Users, DollarSign } from 'lucide-react';
import { CategoryInfo } from '@/utils/reservationFeeLogic';

interface CategoryCardProps {
    category: CategoryInfo;
    isSelected: boolean;
    isSuggested: boolean;
    onSelect: (id: string) => void;
}

export function CategoryCard({ category, isSelected, isSuggested, onSelect }: CategoryCardProps) {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(category.id)}
            className={`cursor-pointer p-6 rounded-3xl border-2 transition-all relative ${isSelected
                ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                : 'border-gray-100 bg-white hover:border-primary/50'
                }`}
        >
            {isSuggested && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-secondary text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Recommended
                </div>
            )}

            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${isSelected ? 'bg-primary text-secondary' : 'bg-gray-50 text-gray-400'
                }`}>
                <Users size={24} />
            </div>

            <h3 className="text-lg font-bold text-secondary mb-1">{category.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{category.seats} Seats Available</p>

            <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-1 text-primary font-bold">
                    <DollarSign size={16} />
                    <span>{category.reservationFee} Fee</span>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-primary' : 'border-gray-200'
                    }`}>
                    {isSelected && <div className="w-3 h-3 bg-primary rounded-full" />}
                </div>
            </div>
        </motion.div>
    );
}

```

### client/src/components/TableLayout/TableCard.tsx

```typescript
import { motion } from 'framer-motion';
import { Table, TableStatus } from '@/stores/useReservationStore';

interface TableCardProps {
    table: Table;
    isSelected: boolean;
    onSelect: (table: Table) => void;
}

const statusColors: Record<TableStatus, string> = {
    available: 'bg-green-500',
    booked: 'bg-red-500'
};

export function TableCard({ table, isSelected, onSelect }: TableCardProps) {
    const isAvailable = table.status === 'available';

    return (
        <motion.div
            whileHover={isAvailable ? { scale: 1.05 } : {}}
            whileTap={isAvailable ? { scale: 0.95 } : {}}
            onClick={() => isAvailable && onSelect(table)}
            className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all aspect-square ${isSelected
                ? 'border-primary bg-primary/10'
                : isAvailable
                    ? 'border-gray-100 bg-white cursor-pointer hover:border-primary/30'
                    : 'border-gray-50 bg-gray-50 opacity-60 cursor-not-allowed'
                }`}
        >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2 font-bold text-lg ${isSelected ? 'text-secondary' : 'text-gray-600'
                }`}>
                T{table.tableNumber}
            </div>

            <div className="flex items-center gap-1.5 mt-1">
                <div className={`w-2 h-2 rounded-full ${statusColors[table.status]}`} />
                <span className="text-[10px] uppercase font-bold tracking-tighter text-gray-400">
                    {table.status}
                </span>
            </div>

            <div className="absolute -top-2 -right-2 bg-secondary text-gray-300 text-[9px] font-bold px-1.5 py-0.5 rounded-md min-w-[20px] text-center">
                {table.capacity}S
            </div>
        </motion.div>
    );
}

```

### client/src/components/TableLayout/TableGrid.tsx

```typescript
import { Table, TableCategory } from '@/stores/useReservationStore';
import { TableCard } from './TableCard';

interface TableGridProps {
    tables: Table[];
    selectedTableId: string | null;
    selectedCategory: TableCategory | null;
    onTableSelect: (table: Table) => void;
}

export function TableGrid({ tables, selectedTableId, selectedCategory, onTableSelect }: TableGridProps) {
    // Filter tables by category if selected
    const filteredTables = selectedCategory
        ? tables.filter(t => t.type === selectedCategory)
        : tables;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-secondary">
                    {selectedCategory ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Tables` : 'Restaurant Floor Map'}
                </h3>
                <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider">
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-green-500" /> <span>Available</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-500" /> <span>Reserved</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-yellow-500" /> <span>Occupied</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 p-8 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                {filteredTables.map((table) => (
                    <TableCard
                        key={table._id}
                        table={table}
                        isSelected={selectedTableId === table._id}
                        onSelect={onTableSelect}
                    />
                ))}
            </div>

            <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 text-center">
                <p className="text-xs font-medium text-secondary">
                    Select a <span className="text-green-600 font-bold uppercase">Green</span> table to proceed. Tables are subject to 15-minute hold.
                </p>
            </div>
        </div>
    );
}

```

### client/src/components/ui/Alert.tsx

```typescript
import React from 'react';

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  className?: string;
}

const Alert: React.FC<AlertProps> = ({ type, message, className = '' }) => {
  const typeStyles = {
    success: 'bg-green-500/20 border-green-500/50 text-green-300',
    error: 'bg-red-500/20 border-red-500/50 text-red-300',
    warning: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300',
    info: 'bg-blue-500/20 border-blue-500/50 text-blue-300',
  };

  const icons = {
    success: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 13l4 4L19 7"
        />
      </svg>
    ),
    error: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    ),
    warning: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4v2m0 0v2"
        />
      </svg>
    ),
    info: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  };

  return (
    <div
      className={`flex items-gap-3 rounded-lg border px-4 py-3 ${typeStyles[type]} ${className}`}
    >
      <div className="flex-shrink-0">{icons[type]}</div>
      <div className="ml-3">
        <p className="text-sm font-medium">{message}</p>
      </div>
    </div>
  );
};

export default Alert;

```

### client/src/components/ui/button.tsx

```typescript
import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
        const variants = {
            primary: 'bg-primary text-secondary hover:bg-orange-400 font-bold',
            secondary: 'bg-white text-secondary hover:bg-gray-100 font-bold',
            outline: 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-secondary',
            ghost: 'bg-transparent text-white hover:bg-white/10',
        };

        const sizes = {
            sm: 'px-4 py-2 text-sm rounded-full',
            md: 'px-8 py-3 text-base rounded-full',
            lg: 'px-10 py-4 text-lg rounded-full',
        };

        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center transition-all duration-300 active:scale-95 hover:scale-105 disabled:opacity-50 disabled:pointer-events-none uppercase tracking-wider',
                    variants[variant],
                    sizes[size],
                    className
                )}
                disabled={isLoading || disabled}
                {...props}
            >
                {isLoading ? (
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : null}
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';

export { Button };

```

### client/src/config/api.ts

```typescript
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';

const baseURL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000';

const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

// Request interceptor: Add access token to headers
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Handle token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // If error is 401 and it's not a retry
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers && token) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          // No refresh token, redirect to login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const response = await axios.post(`${baseURL}/api/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);

        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export const getAvailableTables = (params: { date: string; startTime?: string; duration?: number }) =>
  api.get('/api/tables/status', { params });

export const createBooking = (data: any) => api.post('/api/bookings', data);
export const getChefs = () => api.get('/api/chefs');
export const getChefById = (id: string) => api.get(`/api/chefs/${id}`);

export default api;

// import axios from 'axios'

// const api = axios.create({
//   baseURL: import.meta.env.VITE_BASE_URL || 'http://localhost:3000',
//   withCredentials: true
// })
// export default api;
```

### client/src/context/AuthContext.tsx

```typescript
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import api from '../config/api';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: {
    url: string;
    public_id: string;
  };
  role: 'user' | 'admin';
  status: 'Active' | 'Inactive' | 'Suspended';
  verify_email: boolean;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AuthContextType {
  user: IUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => Promise<void>;
  googleLogin: (name: string, email: string, avatar?: string) => Promise<void>;
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  updateAvatar: (file: File) => Promise<void>;
  setUser: (user: IUser | null) => void;
  setAccessToken: (token: string | null) => void;
  refreshAccessToken: () => Promise<void>;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface UpdateProfileData {
  name?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
}

const defaultContextValue: AuthContextType = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  accessToken: null,
  refreshToken: null,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  googleLogin: async () => {},
  updateProfile: async () => {},
  updateAvatar: async () => {},
  setUser: () => {},
  setAccessToken: () => {},
  refreshAccessToken: async () => {},
};

export const AuthContext = createContext<AuthContextType>(defaultContextValue);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);

  // Load tokens from localStorage on mount
  useEffect(() => {
    const storedAccessToken = localStorage.getItem('accessToken');
    const storedRefreshToken = localStorage.getItem('refreshToken');

    if (storedAccessToken && storedRefreshToken) {
      setAccessToken(storedAccessToken);
      setRefreshToken(storedRefreshToken);
      fetchUserData(storedAccessToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchUserData = async (token: string) => {
    try {
      const response = await api.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data.data);
      setIsAuthenticated(true);
    } catch (error) {
      // Token might be invalid, clear storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setAccessToken(null);
      setRefreshToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', { email, password });
    const { accessToken: newAccessToken, refreshToken: newRefreshToken, data } = response.data;

    localStorage.setItem('accessToken', newAccessToken);
    localStorage.setItem('refreshToken', newRefreshToken);
    localStorage.setItem('currentUser', JSON.stringify(data));
    setAccessToken(newAccessToken);
    setRefreshToken(newRefreshToken);
    setUser(data);
    setIsAuthenticated(true);
  };

  const signup = async (data: SignupData) => {
    const response = await api.post('/api/auth/register', data);
    const { accessToken: newAccessToken, refreshToken: newRefreshToken, data: userData } = response.data;

    localStorage.setItem('accessToken', newAccessToken);
    localStorage.setItem('refreshToken', newRefreshToken);
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setAccessToken(newAccessToken);
    setRefreshToken(newRefreshToken);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout', {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (error) {
      console.error('Logout error:', error);
    }

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const googleLogin = async (name: string, email: string, avatar?: string) => {
    const response = await api.post('/api/auth/google', { name, email, avatar });
    const { accessToken: newAccessToken, refreshToken: newRefreshToken, data } = response.data;

    localStorage.setItem('accessToken', newAccessToken);
    localStorage.setItem('refreshToken', newRefreshToken);
    localStorage.setItem('currentUser', JSON.stringify(data));
    setAccessToken(newAccessToken);
    setRefreshToken(newRefreshToken);
    setUser(data);
    setIsAuthenticated(true);
  };

  const refreshAccessToken = async () => {
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await api.post('/api/auth/refresh-token', { refreshToken });
    const { accessToken: newAccessToken } = response.data;

    localStorage.setItem('accessToken', newAccessToken);
    setAccessToken(newAccessToken);
  };

  const updateProfile = async (data: UpdateProfileData) => {
    const response = await api.patch('/api/auth/update-profile', data, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    setUser(response.data.data);
    localStorage.setItem('currentUser', JSON.stringify(response.data.data));
  };

  const updateAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);

    const response = await api.patch('/api/auth/update-avatar', formData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    
    if (user) {
      const updatedUser = { ...user, avatar: response.data.avatar };
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  const setUserWithStorage = (newUser: IUser | null) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('currentUser', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('currentUser');
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    accessToken,
    refreshToken,
    login,
    signup,
    logout,
    googleLogin,
    updateProfile,
    updateAvatar,
    setUser: setUserWithStorage,
    setAccessToken,
    refreshAccessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

```

### client/src/context/CartContext.tsx

```typescript
import { createContext, useContext, useState, ReactNode } from 'react';
import toast from 'react-hot-toast';

interface CartItem {
    id: number;
    name: string;
    price: number;
    image: string;
    category: string;
    quantity: number;
}

interface CartContextType {
    cartItems: CartItem[];
    addToCart: (item: Omit<CartItem, 'quantity'>) => void;
    removeFromCart: (id: number) => void;
    updateQuantity: (id: number, delta: number) => void;
    clearCart: () => void;
    cartCount: number;
    isCartOpen: boolean;
    setIsCartOpen: (isOpen: boolean) => void;
    toggleCart: () => void;
    cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);

    const addToCart = (item: Omit<CartItem, 'quantity'>) => {
        setCartItems(prev => {
            const existingItem = prev.find(i => i.id === item.id);
            if (existingItem) {
                toast.error('Product already added! Manage quantity in cart.');
                return prev;
            }
            toast.success(`${item.name} added to cart!`);
            return [...prev, { ...item, quantity: 1 }];
        });
    };

    const removeFromCart = (id: number) => {
        setCartItems(prev => prev.filter(item => item.id !== id));
    };

    const updateQuantity = (id: number, delta: number) => {
        setCartItems(prev => prev.map(item => {
            if (item.id === id) {
                const newQuantity = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQuantity };
            }
            return item;
        }));
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const toggleCart = () => setIsCartOpen(prev => !prev);

    const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            cartCount,
            isCartOpen,
            setIsCartOpen,
            toggleCart,
            cartTotal
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}

```

### client/src/data/menu.ts

```typescript
export interface MenuItem {
    id: number;
    name: string;
    description: string;
    price: number;
    category: 'Burger' | 'Pizza' | 'Pasta' | 'Fries';
    image: string;
}

export interface Offer {
    id: number;
    title: string;
    discount: string;
    image: string;
}

export const menuItems: MenuItem[] = [
    { id: 1, name: 'Delicious Pizza', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 20, category: 'Pizza', image: 'f1.png' },
    { id: 2, name: 'Delicious Burger', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 15, category: 'Burger', image: 'f2.png' },
    { id: 3, name: 'Delicious Pizza', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 17, category: 'Pizza', image: 'f3.png' },
    { id: 4, name: 'Delicious Pasta', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 18, category: 'Pasta', image: 'f4.png' },
    { id: 5, name: 'French Fries', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 10, category: 'Fries', image: 'f5.png' },
    { id: 6, name: 'Delicious Pizza', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 15, category: 'Pizza', image: 'f6.png' },
    { id: 7, name: 'Tasty Burger', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 12, category: 'Burger', image: 'f7.png' },
    { id: 8, name: 'Tasty Burger', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 14, category: 'Burger', image: 'f8.png' },
    { id: 9, name: 'Delicious Pasta', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 10, category: 'Pasta', image: 'f9.png' },
];

export const offers: Offer[] = [
    { id: 1, title: 'Tasty Thursdays', discount: '20% Off', image: 'o1.jpg' },
    { id: 2, title: 'Pizza Days', discount: '15% Off', image: 'o2.jpg' },
];

```

### client/src/hooks/useAuth.ts

```typescript
import { useContext } from 'react';
import { AuthContext, AuthContextType } from '../context/AuthContext';

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

```

### client/src/index.css

```css
@import "tailwindcss";

@theme {
  --color-primary: #ffbe33;
  --color-secondary: #222831;
  --color-accent: #ff6b6b;
  --color-dark: #101217;
  --color-light: #ffffff;
  
  --font-heading: "Dancing Script", cursive;
  --font-body: "Open Sans", sans-serif;
}

:root {
  --foreground: #ffffff;
  --background: #222831;
}

@layer base {
  body {
    @apply bg-secondary text-white font-body antialiased;
  }
  
  h1, h2, h3, h4, h5, h6 {
    @apply font-heading;
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  @apply bg-secondary;
}

::-webkit-scrollbar-thumb {
  @apply bg-primary rounded-full;
}

::-webkit-scrollbar-thumb:hover {
  @apply bg-orange-500;
}

```

### client/src/layouts/root-layout.tsx

```typescript
import React from 'react';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { CartDrawer } from '@/components/common/cart-drawer';
import { useCartStore } from '@/stores/useCartStore';

interface RootLayoutProps {
    children: React.ReactNode;
}

export function RootLayout({ children }: RootLayoutProps) {
    const { isCartOpen, setIsCartOpen } = useCartStore();

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
            <main className="flex-grow">
                {children}
            </main>
            <Footer />
        </div>
    );
}

```

### client/src/lib/utils.ts

```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

```

### client/src/main.tsx

```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

```

### client/src/pages/AboutPage.tsx

```typescript
import { motion } from 'framer-motion';
import { ArrowLeft, ChefHat } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import AnimatedContent from '@/components/common/animated-content';

export function AboutPage() {
    return (
        <div className="bg-zinc-950 min-h-screen text-white pt-24 pb-20">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-orange-500/5 rounded-full blur-[150px]" />
                <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[120px]" />
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                {/* Header Navigation */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="font-medium tracking-wide">Back to Home</span>
                    </Link>
                </motion.div>

                {/* Hero Banner Section */}
                <AnimatedContent direction="vertical" distance={40} className="mb-24">
                    <div className="relative h-[400px] lg:h-[500px] rounded-[3rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 group">
                        <img
                            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2000&auto=format&fit=crop"
                            alt="Premium Restaurant Interior"
                            className="w-full h-full object-cover transform scale-105 group-hover:scale-[1.02] transition-transform duration-1000"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

                        <div className="absolute bottom-0 left-0 right-0 p-10 md:p-16">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-400 mb-6 backdrop-blur-md">
                                <span className="text-sm font-bold tracking-widest uppercase">Our Heritage</span>
                            </div>
                            <h1 className="text-5xl md:text-7xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Discover Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Story</span>
                            </h1>
                            <p className="text-xl text-gray-300 max-w-2xl font-light">
                                A legacy of culinary perfection, bringing extraordinary flavors to your table since 1998.
                            </p>
                        </div>
                    </div>
                </AnimatedContent>

                {/* Story & Vision Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 mb-32 items-center">
                    <AnimatedContent direction="horizontal" distance={-60} className="space-y-8">
                        <h2 className="text-4xl lg:text-5xl font-bold leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                            Redefining the <br /> Modern <span className="text-amber-500">Dining Experience</span>
                        </h2>

                        <div className="space-y-6 text-gray-300 font-light text-lg leading-relaxed font-sans">
                            <p>
                                What started as a humble family kitchen has grown into a premier culinary destination. Our philosophy is simple: source the absolute finest ingredients, respect the cooking process, and serve every dish with uncompromising passion.
                            </p>
                            <p>
                                We believe that dining is more than just eating—it's an event. From the ambiance of our carefully designed interior to the dramatic presentation of our signature plates, every element is orchestrated to create unforgettable memories.
                            </p>
                            <p>
                                Our master chefs train globally to bring innovative techniques back to our kitchen, ensuring our menu remains at the forefront of modern gastronomy while honoring classic flavor profiles.
                            </p>
                        </div>

                        <div className="pt-6">
                            <Link to="/chefs">
                                <Button size="lg" className="h-14 px-8 text-lg font-semibold bg-white text-zinc-950 hover:bg-gray-200 shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all hover:scale-105 rounded-xl">
                                    <ChefHat className="mr-2" size={20} /> Meet Our Chefs
                                </Button>
                            </Link>
                        </div>
                    </AnimatedContent>

                    <AnimatedContent direction="horizontal" distance={60} className="relative">
                        <div className="absolute inset-0 bg-amber-500/10 blur-[100px] rounded-full" />
                        <div className="grid grid-cols-2 gap-6 relative z-10">
                            <motion.img
                                whileHover={{ y: -10 }}
                                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1000&auto=format&fit=crop"
                                className="w-full h-64 object-cover rounded-3xl shadow-2xl mt-12 border border-white/5"
                                alt="Chef cooking"
                            />
                            <motion.img
                                whileHover={{ y: -10 }}
                                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop"
                                className="w-full h-64 object-cover rounded-3xl shadow-2xl border border-white/5"
                                alt="Gourmet dish"
                            />
                        </div>
                    </AnimatedContent>
                </div>

                {/* Highlights Grid */}
                <div className="mb-32">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                            Why Choose <span className="text-amber-500">Us</span>
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">The pillars of our restaurant that ensure an exceptional visit every single time.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { title: "Fresh Ingredients", icon: "🥬", desc: "Farm-to-table vegetables and premium halal meats sourced daily." },
                            { title: "Expert Chefs", icon: "👨‍🍳", desc: "Award-winning culinary professionals with decades of experience." },
                            { title: "Premium Dining", icon: "✨", desc: "A luxurious, ambient environment perfect for any special occasion." },
                            { title: "Fast Service", icon: "⚡", desc: "Streamlined kitchen operations ensuring your food arrives hot and fast." }
                        ].map((item, i) => (
                            <AnimatedContent key={i} direction="vertical" distance={30} delay={i * 0.1}>
                                <motion.div
                                    whileHover={{ y: -8 }}
                                    className="h-full p-8 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-amber-500/50 transition-colors group"
                                >
                                    <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
                                        {item.icon}
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3 tracking-wide">{item.title}</h3>
                                    <p className="text-gray-400 leading-relaxed font-light">{item.desc}</p>
                                </motion.div>
                            </AnimatedContent>
                        ))}
                    </div>
                </div>

                {/* Bottom Info Banner */}
                <AnimatedContent direction="vertical" distance={40}>
                    <div className="rounded-[3rem] bg-gradient-to-r from-amber-500/20 to-orange-600/20 border border-amber-500/30 p-10 lg:p-16 flex flex-col md:flex-row items-center justify-between gap-10 relative overflow-hidden">
                        {/* Decorative glow */}
                        <div className="absolute right-0 top-0 w-64 h-64 bg-amber-500/30 blur-[80px] rounded-full" />

                        <div className="space-y-4 relative z-10">
                            <h2 className="text-3xl lg:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Ready for an unforgettable meal?
                            </h2>
                            <p className="text-orange-200/80 text-lg">Reserve your table now or order online for delivery.</p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 relative z-10 w-full md:w-auto">
                            <Link to="/book-table">
                                <Button size="lg" className="w-full h-14 px-8 text-lg font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.4)]">
                                    Book a Table
                                </Button>
                            </Link>
                            <Link to="/">
                                <Button variant="outline" size="lg" className="w-full h-14 px-8 text-lg font-bold bg-zinc-900/50 hover:bg-zinc-800 text-white border-white/20 rounded-xl backdrop-blur-md">
                                    View Menu
                                </Button>
                            </Link>
                        </div>
                    </div>
                </AnimatedContent>

            </div >
        </div >
    );
}

```

### client/src/pages/AccountPage.tsx

```typescript
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import Alert from '../components/ui/Alert';
import FormField from '../components/common/FormField';

interface ProfileFormData {
  name: string;
  email: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
}

interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const AccountPage: React.FC = () => {
  const { user, updateProfile, updateAvatar } = useAuth();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [profileData, setProfileData] = useState<ProfileFormData>({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || {},
  });
  const [passwordData, setPasswordData] = useState<PasswordChangeData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar?.url);

  const handleProfileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const addressKey = name.split('.')[1] as keyof typeof profileData.address;
      setProfileData((prev) => ({
        ...prev,
        address: { ...prev.address, [addressKey]: value },
      }));
    } else {
      setProfileData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      await updateProfile(profileData);
      setSuccess('Profile updated successfully!');
      setIsEditingProfile(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        setError('New passwords do not match');
        setIsLoading(false);
        return;
      }

      if (passwordData.newPassword.length < 8) {
        setError('New password must be at least 8 characters long');
        setIsLoading(false);
        return;
      }

      // Call password change endpoint
      // await changePassword(passwordData);
      setSuccess('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setIsChangingPassword(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      setIsLoading(true);
      try {
        await updateAvatar(file);
        setSuccess('Avatar updated successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to update avatar');
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0F19]">
        <p className="text-gray-400">Please log in to view your account</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] via-[#0F1628] to-[#1a1f3a] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Account Settings
          </h1>
          <p className="text-gray-400 mt-2">Manage your profile and account preferences</p>
        </div>

        {/* Alerts */}
        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        {/* Avatar Card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">Profile Picture</h2>
          <div className="flex items-center gap-8">
            <div className="relative">
              <img
                src={
                  avatarPreview ||
                  user?.avatar?.url ||
                  `https://avatar.vercel.sh/${user?.email}`
                }
                alt={user?.name}
                className="w-24 h-24 rounded-full object-cover border-2 border-indigo-500"
              />
              <label className="absolute bottom-0 right-0 bg-indigo-600 hover:bg-indigo-700 rounded-full p-2 cursor-pointer transition">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  disabled={isLoading}
                />
              </label>
            </div>
            <div>
              <p className="text-white font-semibold">{user?.name}</p>
              <p className="text-gray-400 text-sm">{user?.email}</p>
              <p className="text-gray-500 text-xs mt-4">
                {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} Account
              </p>
            </div>
          </div>
        </div>

        {/* Profile Information Card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Profile Information</h2>
            {!isEditingProfile && (
              <button
                onClick={() => setIsEditingProfile(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
              >
                Edit Profile
              </button>
            )}
          </div>

          {isEditingProfile ? (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <FormField
                label="Full Name"
                name="name"
                type="text"
                value={profileData.name}
                onChange={handleProfileChange}
              />
              <FormField
                label="Email"
                name="email"
                type="email"
                value={profileData.email}
                onChange={handleProfileChange}
                disabled
              />
              <FormField
                label="Phone"
                name="phone"
                type="tel"
                value={profileData.phone || ''}
                onChange={handleProfileChange}
              />

              <div className="border-t border-white/20 pt-4 mt-6">
                <h3 className="text-white font-semibold mb-4">Address</h3>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Street"
                    name="address.street"
                    type="text"
                    value={profileData.address?.street || ''}
                    onChange={handleProfileChange}
                  />
                  <FormField
                    label="City"
                    name="address.city"
                    type="text"
                    value={profileData.address?.city || ''}
                    onChange={handleProfileChange}
                  />
                  <FormField
                    label="State"
                    name="address.state"
                    type="text"
                    value={profileData.address?.state || ''}
                    onChange={handleProfileChange}
                  />
                  <FormField
                    label="ZIP Code"
                    name="address.zipCode"
                    type="text"
                    value={profileData.address?.zipCode || ''}
                    onChange={handleProfileChange}
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-semibold transition"
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingProfile(false);
                    setProfileData({
                      name: user?.name || '',
                      email: user?.email || '',
                      phone: user?.phone || '',
                      address: user?.address || {},
                    });
                  }}
                  className="flex-1 py-3 border border-white/20 hover:bg-white/5 text-white rounded-lg font-semibold transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-sm">Name</p>
                <p className="text-white font-semibold">{user?.name}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Email</p>
                <p className="text-white font-semibold">{user?.email}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Phone</p>
                <p className="text-white font-semibold">{user?.phone || 'Not provided'}</p>
              </div>
              {user?.address && Object.values(user.address).some(v => v) && (
                <div>
                  <p className="text-gray-400 text-sm">Address</p>
                  <p className="text-white font-semibold">
                    {[user.address.street, user.address.city, user.address.state, user.address.zipCode]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Change Password Card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Security</h2>
            {!isChangingPassword && (
              <button
                onClick={() => setIsChangingPassword(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
              >
                Change Password
              </button>
            )}
          </div>

          {isChangingPassword ? (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <FormField
                label="Current Password"
                name="currentPassword"
                type="password"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                required
              />
              <FormField
                label="New Password"
                name="newPassword"
                type="password"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                required
              />
              <FormField
                label="Confirm New Password"
                name="confirmPassword"
                type="password"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
              />

              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-semibold transition"
                >
                  {isLoading ? 'Updating...' : 'Update Password'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsChangingPassword(false);
                    setPasswordData({
                      currentPassword: '',
                      newPassword: '',
                      confirmPassword: '',
                    });
                  }}
                  className="flex-1 py-3 border border-white/20 hover:bg-white/5 text-white rounded-lg font-semibold transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p className="text-gray-400">
              For your security, please change your password regularly.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountPage;

```

### client/src/pages/BookTablePage.tsx

```typescript
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, ChevronRight, ChevronLeft, Table as TableIcon, CreditCard, CheckCircle, Info, Loader2, AlertCircle } from 'lucide-react';
import { useReservationStore, Table } from '@/stores/useReservationStore';
import { CATEGORIES, getSuggestedCategory, getReservationFee } from '@/utils/reservationFeeLogic';
import { CategoryCard } from '@/components/TableCategory/CategoryCard';
import { TableGrid } from '@/components/TableLayout/TableGrid';
import { ReservationForm } from '@/components/Reservation/ReservationForm';
import { PaymentSection } from '@/components/Reservation/PaymentSection';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { getAvailableTables, createBooking } from '@/config/api';

export function BookTablePage() {
    const navigate = useNavigate();
    const {
        selectedCategory, selectedTable, guestCount, reservationDate, reservationTime,
        setCategory, setTable, setGuestCount, setDateTime, setReservationData,
        setReservationFee, reset, reservationFee, paymentMethod,
        availableTables, setAvailableTables, isLoading, setLoading, error, setError
    } = useReservationStore();

    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [duration] = useState(60); // Default 60 mins
    const refreshInterval = useRef<NodeJS.Timeout | null>(null);

    const suggestedCategory = getSuggestedCategory(guestCount);

    const fetchTables = useCallback(async (showLoading = true) => {
        if (!reservationDate) return;

        if (showLoading) setLoading(true);
        try {
            const response = await getAvailableTables({
                date: reservationDate,
                startTime: reservationTime || undefined,
                duration
            });
            setAvailableTables(response.data.data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch table availability');
            toast.error('Could not load tables. Please try again.');
        } finally {
            if (showLoading) setLoading(false);
        }
    }, [reservationDate, reservationTime, duration, setLoading, setAvailableTables, setError]);

    // Initial fetch and real-time refresh (5 mins)
    useEffect(() => {
        fetchTables();

        refreshInterval.current = setInterval(() => {
            fetchTables(false);
        }, 5 * 60 * 1000);

        return () => {
            if (refreshInterval.current) clearInterval(refreshInterval.current);
        };
    }, [fetchTables]);


    const handleCategorySelect = (id: any) => {
        setCategory(id);
        const fee = getReservationFee(id);
        setReservationFee(fee);
        setTable(null); // Reset table selection on category change
    };

    const handleConfirmBooking = async () => {
        setIsSubmitting(true);

        try {
            // 7. RECHECK AVAILABILITY BEFORE BOOKING
            const response = await getAvailableTables({
                date: reservationDate,
                startTime: reservationTime,
                duration
            });

            const currentTables: Table[] = response.data.data;
            const currentTable = currentTables.find(t => t._id === selectedTable?._id);

            if (!currentTable || currentTable.status !== 'available') {
                toast.error('This table was just booked. Please select another.');
                setAvailableTables(currentTables);
                setTable(null);
                setStep(2);
                setIsSubmitting(false);
                return;
            }

            const reservationData = useReservationStore.getState().reservationData;

            // Clean phone number (keep only digits)
            const cleanPhone = reservationData?.phoneNumber.replace(/\D/g, '') || '';

            // Final Payload Builder
            const reservationPayload = {
                tableId: selectedTable?._id,
                tableType: selectedCategory,
                guests: guestCount,
                date: reservationDate,
                time: reservationTime,
                name: reservationData?.customerName,
                email: reservationData?.email,
                phone: cleanPhone,
                specialRequest: reservationData?.specialRequest,
                duration,
                status: paymentMethod === 'cod' ? 'pending' : 'confirmed',
                paymentMethod: paymentMethod,
                paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid'
            };

            const bookingRes = await createBooking(reservationPayload);

            if (bookingRes.data.success) {
                toast.success('Table booked successfully!');
                reset();
                navigate('/');
            }
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const nextStep = () => {
        if (step === 1) {
            if (!reservationDate || !reservationTime) {
                toast.error('Please select a date and time');
                return;
            }
            fetchTables();
        }
        if (step === 2 && !selectedTable) {
            toast.error('Please select a table');
            return;
        }
        setStep(s => s + 1);
    };

    const prevStep = () => setStep(s => s - 1);

    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-5xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-block bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
                    >
                        Reservation System
                    </motion.div>
                    <h1 className="text-5xl font-heading text-secondary mb-4">Book Your Table</h1>
                    <p className="text-gray-500 max-w-xl mx-auto">
                        Experience exceptional dining with our seamless reservation system. Select your preferred spot and time.
                    </p>
                </div>

                {/* Progress Tracker */}
                <div className="flex items-center justify-between max-w-3xl mx-auto mb-16 relative">
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 -translate-y-1/2" />
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${step >= i ? 'bg-primary text-secondary scale-110 shadow-lg shadow-primary/20' : 'bg-white border-2 border-gray-200 text-gray-400'}`}>
                            {i}
                        </div>
                    ))}
                    <div
                        className="absolute top-1/2 left-0 h-1 bg-primary transition-all duration-500 -z-10 -translate-y-1/2"
                        style={{ width: `${((step - 1) / 3) * 100}%` }}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                        <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                                            <Calendar className="text-primary" /> Select Date & Time
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-500">Reservation Date</label>
                                                <input
                                                    type="date"
                                                    value={reservationDate}
                                                    min={today}
                                                    onChange={(e) => setDateTime(e.target.value, reservationTime)}
                                                    className="w-full p-4 text-gray-500 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-500">Reservation Time</label>
                                                <select
                                                    value={reservationTime}
                                                    onChange={(e) => setDateTime(reservationDate, e.target.value)}
                                                    className="w-full p-4 text-gray-500 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none bg-white font-medium"
                                                >
                                                    <option value="">Select Time</option>
                                                    <option value="18:00">6:00 PM</option>
                                                    <option value="18:30">6:30 PM</option>
                                                    <option value="19:00">7:00 PM</option>
                                                    <option value="19:30">7:30 PM</option>
                                                    <option value="20:00">8:00 PM</option>
                                                    <option value="20:30">8:30 PM</option>
                                                    <option value="21:00">9:00 PM</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                        <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                                            <Users className="text-primary" /> Guest Count & Category
                                        </h3>

                                        <div className="mb-8">
                                            <label className="text-sm font-bold text-gray-500 mb-2 block">How many guests?</label>
                                            <div className="flex items-center gap-4">
                                                {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                                                    <button
                                                        key={n}
                                                        onClick={() => setGuestCount(n)}
                                                        className={`w-10 h-10 rounded-full border-2 transition-all font-bold ${guestCount === n ? 'bg-primary border-primary text-secondary' : 'border-gray-100 text-gray-400 hover:border-primary/50'}`}
                                                    >
                                                        {n}
                                                    </button>
                                                ))}
                                            </div>
                                            <p className="text-[10px] text-gray-400 mt-2 italic flex items-center gap-1">
                                                <Info size={12} /> Minimum 1 guest, Maximum 8 guests per reservation.
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {CATEGORIES.map((cat) => (
                                                <CategoryCard
                                                    key={cat.id}
                                                    category={cat}
                                                    isSelected={selectedCategory === cat.id}
                                                    isSuggested={suggestedCategory === cat.id}
                                                    onSelect={handleCategorySelect}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <Button
                                        onClick={nextStep}
                                        disabled={isLoading}
                                        className="w-full py-6 text-lg rounded-2xl flex items-center justify-center gap-2"
                                    >
                                        {isLoading ? <Loader2 className="animate-spin" /> : 'Select Table'} <ChevronRight size={20} />
                                    </Button>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 relative">
                                        {isLoading && (
                                            <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center rounded-3xl">
                                                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                            </div>
                                        )}
                                        {error ? (
                                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                                                <h4 className="text-lg font-bold text-secondary mb-2">Unavailable</h4>
                                                <p className="text-gray-500 max-w-xs">{error}</p>
                                                <Button variant="outline" onClick={() => fetchTables()} className="mt-6">Try Again</Button>
                                            </div>
                                        ) : availableTables.length === 0 && !isLoading ? (
                                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                                <TableIcon className="w-12 h-12 text-gray-300 mb-4" />
                                                <h4 className="text-lg font-bold text-secondary mb-2">No Tables Found</h4>
                                                <p className="text-gray-500 max-w-xs">We couldn't find any tables for your selection. Try a different time or guest count.</p>
                                            </div>
                                        ) : (
                                            <TableGrid
                                                tables={availableTables}
                                                selectedTableId={selectedTable?._id ?? null}
                                                selectedCategory={selectedCategory}
                                                onTableSelect={setTable}
                                            />
                                        )}
                                    </div>
                                    <div className="flex gap-4">
                                        <Button variant="outline" onClick={prevStep} className="flex-1 py-6 rounded-2xl">
                                            <ChevronLeft size={20} /> Back
                                        </Button>
                                        <Button onClick={nextStep} className="flex-[2] py-6 rounded-2xl flex items-center justify-center gap-2">
                                            Customer Details <ChevronRight size={20} />
                                        </Button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                        <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                                            <TableIcon className="text-primary" /> Provide Your Details
                                        </h3>
                                        <ReservationForm onSubmit={(data) => {
                                            setReservationData(data);
                                            nextStep();
                                        }} />
                                    </div>
                                    <div className="flex gap-4">
                                        <Button variant="outline" onClick={prevStep} className="flex-1 py-6 rounded-2xl">
                                            <ChevronLeft size={20} /> Back
                                        </Button>
                                        <Button
                                            form="reservation-form"
                                            disabled={isSubmitting}
                                            className="flex-[2] py-6 rounded-2xl flex items-center justify-center gap-2"
                                        >
                                            Proceed to Payment <ChevronRight size={20} />
                                        </Button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 4 && (
                                <motion.div
                                    key="step4"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    <PaymentSection
                                        isSubmitting={isSubmitting}
                                        onConfirm={handleConfirmBooking}
                                    />
                                    <Button variant="outline" onClick={prevStep} className="w-full py-4 text-gray-400 border-none hover:bg-transparent">
                                        <ChevronLeft size={16} /> Edit Details
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Sidebar Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-32">
                            <h4 className="text-lg font-bold text-secondary mb-8 pb-4 border-b border-gray-50">Booking Overview</h4>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                                        <Calendar size={18} className="text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date & Time</p>
                                        <p className="font-bold text-secondary">{reservationDate || 'Not selected'} {reservationTime && `@ ${reservationTime}`}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                                        <Users size={18} className="text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Guests</p>
                                        <p className="font-bold text-secondary">{guestCount} {guestCount === 1 ? 'Person' : 'People'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                                        <TableIcon size={18} className="text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Table Details</p>
                                        <p className="font-bold text-secondary">
                                            {selectedTable ? `Table #${(selectedTable as any).tableNumber} (${(selectedTable as any).capacity} Seats)` : 'Selection Required'}
                                        </p>
                                    </div>
                                </div>

                                {reservationFee > 0 && (
                                    <div className="flex items-start gap-4 pt-4 border-t border-gray-50">
                                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                                            <CreditCard size={18} className="text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Deposit Fee</p>
                                            <p className="text-2xl font-heading text-primary">${reservationFee.toFixed(2)}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {step < 4 && (
                                <div className="mt-12 flex items-center gap-2 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                    <CheckCircle size={16} className="text-green-500" />
                                    <p className="text-[10px] text-gray-500 leading-tight">Prices include all applicable taxes and fees.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

```

### client/src/pages/CheckoutPage.tsx

```typescript
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import axios from 'axios';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLocationStore } from '@/stores/useLocationStore';
import { OrderType } from '@/types/order';
import { Button } from '@/components/ui/button';
import { Home, Utensils, CreditCard, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import AnimatedContent from '@/components/common/animated-content';
import { useNavigate } from 'react-router-dom';
import { DeliveryMap } from '@/components/Map/DeliveryMap';
import { OrderSummary } from '@/components/Checkout/OrderSummary';
import { v4 as uuidv4 } from 'uuid';

const checkoutSchema = z.object({
    type: z.enum(['dine-in', 'delivery']),
    // Delivery fields
    receiverName: z.string().min(2, 'Name is required'),
    phoneNumber: z.string().min(10, 'Valid phone is required'),
    addressNotes: z.string().optional(),
    // Dine-in fields
    tableNumber: z.string().min(1, 'Table number is required').optional(),
    numberOfGuests: z.number().min(1).max(20).optional(),
    couponCode: z.string().optional(),
    paymentMethod: z.enum(['cod', 'stripe', 'bank_transfer'])
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
    const { items, clearCart } = useCartStore();
    const { selectedLocation, address, distanceKm, reset: resetLocation } = useLocationStore();

    const [orderType, setOrderType] = useState<OrderType>('delivery');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<CheckoutFormData>({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            type: 'delivery',
            paymentMethod: 'cod',
            numberOfGuests: 1
        }
    });

    // Sync order type with form
    useEffect(() => {
        setValue('type', orderType);
    }, [orderType, setValue]);

    const onSubmit = async (data: CheckoutFormData) => {
        if (orderType === 'delivery' && !selectedLocation) {
            toast.error('Please select a delivery location on the map');
            return;
        }

        setIsSubmitting(true);

        const orderId = `ORD-${uuidv4().substring(0, 8).toUpperCase()}`;

        // Build the order payload for backend
        const orderPayload = {
            orderCode: orderId,
            items: items.map(item => ({
                menuItemId: item.id,
                quantity: item.quantity
            })),
            deliveryAddress: {
                street: orderType === 'delivery' ? address : `Table ${data.tableNumber}`,
                city: '',
                state: '',
                zipCode: '',
                country: '',
                lat: selectedLocation?.lat || 0,
                lng: selectedLocation?.lng || 0,
                notes: data.addressNotes
            },
            paymentMethod: data.paymentMethod === 'cod' ? 'cash_on_delivery' : data.paymentMethod,
            specialInstructions: `Customer: ${data.receiverName}, Phone: ${data.phoneNumber}${distanceKm ? `, Distance: ${distanceKm}km` : ''}`,
        };

        console.log('[Checkout] Creating order with code:', orderId);
        console.log('[Checkout] Order payload:', orderPayload);

        try {
            const { token } = useAuthStore.getState();
            const authToken = token || localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
            const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
            
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/orders`,
                orderPayload,
                { headers }
            );
            
            console.log('[Checkout] Order created successfully:', response.data);
            toast.success('Order placed successfully!');

            clearCart();
            resetLocation();
            setIsSubmitting(false);
            navigate(`/track/${orderId}`);
        } catch (error: any) {
            console.error('[Checkout] Order creation failed:', error);
            const errorMessage = error?.response?.data?.message || 'Failed to place order';
            toast.error(errorMessage);
            setIsSubmitting(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="pt-32 pb-20 text-center">
                <h2 className="text-2xl font-bold text-secondary">Your cart is empty</h2>
                <Button className="mt-4" onClick={() => navigate('/')}>Return to Menu</Button>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-6xl">
                <h1 className="text-4xl font-heading text-secondary mb-12 text-center">Checkout</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left: Forms */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Order Type Toggle */}
                        <div className="bg-white p-2 rounded-2xl shadow-md flex">
                            <button
                                type="button"
                                onClick={() => setOrderType('delivery')}
                                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl transition-all ${orderType === 'delivery' ? 'bg-primary text-secondary font-bold' : 'text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                <Home size={20} /> Home Delivery
                            </button>
                            <button
                                type="button"
                                onClick={() => setOrderType('dine-in')}
                                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl transition-all ${orderType === 'dine-in' ? 'bg-primary text-secondary font-bold' : 'text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                <Utensils size={20} /> Dine-In (Table)
                            </button>
                        </div>

                        <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                            {/* Contact Details */}
                            <AnimatedContent direction="vertical" className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                                    <Info className="text-primary" /> Contact Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500">Full Name</label>
                                        <input {...register('receiverName')} className="w-full text-black p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="John Doe" />
                                        {errors.receiverName && <p className="text-red-500 text-xs">{errors.receiverName.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500">Phone Number</label>
                                        <input {...register('phoneNumber')} className="w-full text-black p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="+92 300 1234567" />
                                        {errors.phoneNumber && <p className="text-red-500 text-xs">{errors.phoneNumber.message}</p>}
                                    </div>
                                </div>
                            </AnimatedContent>

                            {/* Location Section */}
                            <AnimatedContent delay={0.1} direction="vertical" distance={20} className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                {orderType === 'delivery' ? (
                                    <div className="space-y-6">
                                        <DeliveryMap />
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Order Notes / Address Details</label>
                                            <textarea
                                                {...register('addressNotes')}
                                                className="w-full p-4 bg-gray-50 text-black border border-gray-100 rounded-xl focus:border-primary focus:outline-none min-h-[100px]"
                                                placeholder="e.g. Near Blue Mosque, 2nd floor, Apartment 4B..."
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Table Number</label>
                                            <input {...register('tableNumber')} className="w-full p-4 bg-gray-50 text-gray-500 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="T-01" />
                                            {errors.tableNumber && <p className="text-red-500 text-xs">{errors.tableNumber.message}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Guests</label>
                                            <input type="number" {...register('numberOfGuests', { valueAsNumber: true })} className="w-full text-gray-500 p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Coupon Code</label>
                                            <input {...register('couponCode')} className="w-full p-4 bg-gray-50 text-gray-500 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="OPTIONAL" />
                                        </div>
                                    </div>
                                )}
                            </AnimatedContent>

                            {/* Payment Selector */}
                            <AnimatedContent delay={0.2} direction="vertical" distance={20} className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                                    <CreditCard className="text-primary" /> Payment Method
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {(['cod', 'stripe', 'bank_transfer'] as const).map((method) => (
                                        <label
                                            key={method}
                                            className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${watch('paymentMethod') === method ? 'border-primary bg-primary/5' : 'border-gray-100'
                                                }`}
                                        >
                                            <input type="radio" {...register('paymentMethod')} value={method} className="hidden" />
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${watch('paymentMethod') === method ? 'border-primary' : 'border-gray-200'}`}>
                                                {watch('paymentMethod') === method && <div className="w-3 h-3 bg-primary rounded-full" />}
                                            </div>
                                            <span className="font-bold text-secondary uppercase text-[10px] text-center">
                                                {method === 'cod' ? 'Cash on Delivery' : method === 'stripe' ? 'Card (Stripe)' : 'Bank Transfer'}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </AnimatedContent>
                        </form>
                    </div>

                    {/* Right: Summary */}
                    <div className="lg:col-span-1">
                        <OrderSummary orderType={orderType} isSubmitting={isSubmitting} />
                    </div>
                </div>
            </div>
        </div>
    );
}

```

### client/src/pages/ChefDetailPage.tsx

```typescript
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Award, ChefHat, Star, Clock, Instagram, Twitter, Linkedin, Loader2, AlertCircle } from 'lucide-react';
import AnimatedContent from '@/components/common/animated-content';
import { getChefById } from '@/config/api';

export function ChefDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [chef, setChef] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchChef = async () => {
            if (!id) return;
            try {
                setIsLoading(true);
                const response = await getChefById(id);
                if (response.data.success) {
                    setChef(response.data.data);
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to fetch chef details');
            } finally {
                setIsLoading(false);
            }
        };

        fetchChef();
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white flex-col space-y-6">
                <Loader2 size={64} className="text-amber-500 animate-spin mb-4" />
                <p className="text-gray-400 animate-pulse">Loading culinary master...</p>
            </div>
        );
    }

    if (error || !chef) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white flex-col space-y-6 px-6 text-center">
                {error ? <AlertCircle size={64} className="text-red-500 mb-4" /> : <ChefHat size={64} className="text-amber-500 opacity-50 mb-4" />}
                <h1 className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                    {error ? 'Error Loading Chef' : 'Chef Not Found'}
                </h1>
                <p className="text-gray-400 max-md">{error || 'The culinary expert you are looking for could not be found.'}</p>
                <button
                    onClick={() => navigate('/chefs')}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                >
                    Return to Chefs Directory
                </button>
            </div>
        );
    }

    return (
        <div className="bg-zinc-950 min-h-screen text-white pt-24 pb-20 overflow-hidden">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-amber-500/5 rounded-full blur-[150px]" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[120px]" />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                {/* Header Navigation */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-8"
                >
                    <Link to="/chefs" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="font-medium tracking-wide">Back to All Chefs</span>
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">

                    {/* Left Column: Image & Quick Stats */}
                    <div className="lg:col-span-5 space-y-8">
                        <AnimatedContent direction="horizontal" distance={-40}>
                            <div className="relative rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 aspect-[4/5] group">
                                <img
                                    src={(typeof chef.image === 'object' ? chef.image.url : chef.image) || 'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=1500&auto=format&fit=crop'}
                                    alt={chef.name}
                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

                                <div className="absolute bottom-6 left-6 right-6">
                                    <div className="inline-block px-3 py-1 rounded-full bg-amber-500 border border-amber-400 text-zinc-950 text-xs font-bold tracking-widest uppercase mb-4 shadow-[0_0_15px_rgba(245,158,11,0.5)]">
                                        {chef.role}
                                    </div>
                                    <h1 className="text-4xl lg:text-5xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                                        {chef.name}
                                    </h1>
                                </div>
                            </div>
                        </AnimatedContent>

                        <AnimatedContent direction="vertical" distance={20} delay={0.2} className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center hover:bg-white/10 transition-colors">
                                <Clock className="text-amber-500 mb-2" size={24} />
                                <span className="text-2xl font-bold font-heading">{chef.experienceYears || '10+'} Years</span>
                                <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">Experience</span>
                            </div>
                            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center hover:bg-white/10 transition-colors">
                                <Star className="text-amber-500 mb-2" size={24} />
                                <span className="text-2xl font-bold font-heading">Master</span>
                                <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">{chef.specialty?.split(' ')[0] || 'Culinary'} Specialist</span>
                            </div>
                        </AnimatedContent>

                        {/* Social Links */}
                        <AnimatedContent direction="vertical" distance={20} delay={0.3} className="flex justify-center gap-4">
                            {chef.socialLinks?.instagram && (
                                <motion.a
                                    href={chef.socialLinks.instagram}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ y: -5, scale: 1.1 }}
                                    className="p-4 bg-white/5 border border-white/10 rounded-full hover:bg-amber-500 hover:text-zinc-950 text-gray-400 transition-colors shadow-lg"
                                >
                                    <Instagram size={20} />
                                </motion.a>
                            )}
                            {chef.socialLinks?.twitter && (
                                <motion.a
                                    href={chef.socialLinks.twitter}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ y: -5, scale: 1.1 }}
                                    className="p-4 bg-white/5 border border-white/10 rounded-full hover:bg-amber-500 hover:text-zinc-950 text-gray-400 transition-colors shadow-lg"
                                >
                                    <Twitter size={20} />
                                </motion.a>
                            )}
                            {chef.socialLinks?.linkedin && (
                                <motion.a
                                    href={chef.socialLinks.linkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ y: -5, scale: 1.1 }}
                                    className="p-4 bg-white/5 border border-white/10 rounded-full hover:bg-amber-500 hover:text-zinc-950 text-gray-400 transition-colors shadow-lg"
                                >
                                    <Linkedin size={20} />
                                </motion.a>
                            )}
                        </AnimatedContent>
                    </div>

                    {/* Right Column: Bio & Details */}
                    <div className="lg:col-span-7 space-y-12 lg:pt-8">

                        {(chef.quote || chef.bio) && (
                            <AnimatedContent direction="horizontal" distance={40} delay={0.2}>
                                <div className="relative">
                                    <div className="absolute -left-4 -top-4 text-7xl text-amber-500/20 font-serif leading-none">"</div>
                                    <p className="text-2xl lg:text-3xl text-amber-500 font-light italic leading-snug" style={{ fontFamily: "'Playfair Display', serif" }}>
                                        {chef.quote || `Cooking is an art, but all art requires a foundation of technique and respect for the ingredients.`}
                                    </p>
                                </div>
                            </AnimatedContent>
                        )}

                        {chef.bio && (
                            <AnimatedContent direction="horizontal" distance={40} delay={0.3} className="space-y-6">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-4">Biography</h3>
                                <div className="space-y-4 text-gray-300 font-light text-lg leading-relaxed whitespace-pre-line" style={{ fontFamily: "'Inter', sans-serif" }}>
                                    {chef.bio}
                                </div>
                            </AnimatedContent>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
                            {chef.signatureDishes && chef.signatureDishes.length > 0 && (
                                <AnimatedContent direction="vertical" distance={30} delay={0.4} className="space-y-6">
                                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-2">
                                        <ChefHat size={16} /> Signature Dishes
                                    </h3>
                                    <div className="space-y-6">
                                        {chef.signatureDishes.map((dish: any, idx: number) => (
                                            <div key={idx} className="group cursor-default">
                                                <h4 className="text-xl font-bold text-white mb-2 group-hover:text-amber-500 transition-colors" style={{ fontFamily: "'Playfair Display', serif" }}>{dish.name}</h4>
                                                <p className="text-sm text-gray-400 leading-relaxed font-light">{dish.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </AnimatedContent>
                            )}

                            {chef.awards && chef.awards.length > 0 && (
                                <AnimatedContent direction="vertical" distance={30} delay={0.5} className="space-y-6">
                                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-2">
                                        <Award size={16} /> Awards & Accolades
                                    </h3>
                                    <ul className="space-y-4">
                                        {chef.awards.map((award: string, idx: number) => (
                                            <li key={idx} className="flex items-start gap-3">
                                                <div className="mt-1 w-2 h-2 rounded-full bg-amber-500 shrink-0 shadow-[0_0_10px_rgba(245,158,11,0.8)]" />
                                                <span className="text-gray-300 font-medium">{award}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </AnimatedContent>
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

```

### client/src/pages/ChefsPage.tsx

```typescript
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChefHat, Instagram, Twitter, Linkedin, Loader2, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AnimatedContent from '@/components/common/animated-content';
import { getChefs } from '@/config/api';

export function ChefsPage() {
    const navigate = useNavigate();
    const [chefs, setChefs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchChefs = async () => {
            try {
                setIsLoading(true);
                const response = await getChefs();
                if (response.data.success) {
                    setChefs(response.data.data.chefs);
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to fetch culinary masters');
            } finally {
                setIsLoading(false);
            }
        };

        fetchChefs();
    }, []);

    return (
        <div className="bg-zinc-950 min-h-screen text-white pt-24 pb-20">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-yellow-500/5 rounded-full blur-[100px]" />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                {/* Header Navigation */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12 flex items-center justify-between"
                >
                    <Link to="/about" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="font-medium tracking-wide">Back to About</span>
                    </Link>
                </motion.div>

                {/* Page Title */}
                <AnimatedContent direction="vertical" distance={30} className="text-center mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 mb-6 font-semibold tracking-widest uppercase">
                        <ChefHat size={16} /> Culinary Masters
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
                        Meet Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Expert Chefs</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto font-light">
                        The brilliant minds and passionate hearts behind every extraordinary dish served at our tables.
                    </p>
                </AnimatedContent>

                {/* States: Loading, Error, Empty */}
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-12 h-12 text-amber-500 animate-spin mb-4" />
                        <p className="text-gray-400 animate-pulse">Loading our culinary experts...</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/10 text-center px-6">
                        <AlertCircle className="w-16 h-16 text-red-500 mb-6" />
                        <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
                        <p className="text-gray-400 max-w-md">{error}</p>
                    </div>
                ) : chefs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/10 text-center px-6">
                        <ChefHat className="w-16 h-16 text-gray-600 mb-6" />
                        <h2 className="text-2xl font-bold mb-2">No Chefs Found</h2>
                        <p className="text-gray-400 max-w-md">Our kitchen is currently preparing something special. Please check back later.</p>
                    </div>
                ) : (
                    /* Chef Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
                        {chefs.map((chef, idx) => (
                            <AnimatedContent key={chef._id} direction="vertical" distance={40} delay={idx * 0.1}>
                                <motion.div
                                    onClick={() => navigate(`/chefs/${chef._id}`)}
                                    whileHover={{ y: -10, scale: 1.02 }}
                                    className="group cursor-pointer bg-white/5 rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl hover:shadow-[0_20px_50px_rgba(245,158,11,0.15)] hover:border-amber-500/30 transition-all duration-500"
                                >
                                    <div className="flex flex-col xl:flex-row h-full gap-5">
                                        {/* Image Side */}
                                        <div className="w-full xl:w-2/5 h-[300px] xl:h-auto relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent z-10 xl:hidden" />
                                            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 to-transparent z-10 hidden xl:block" />
                                            <img
                                                src={(typeof chef.image === 'object' ? chef.image.url : chef.image) || 'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=1000&auto=format&fit=crop'}
                                                alt={chef.name}
                                                loading="lazy"
                                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                            />

                                            {/* Floating Socials on Hover */}
                                            <div className="absolute bottom-4 left-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                                                {chef.socialLinks?.instagram && (
                                                    <a href={chef.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="p-2 bg-zinc-900/80 backdrop-blur-md rounded-full hover:bg-amber-500 text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                                                        <Instagram size={16} />
                                                    </a>
                                                )}
                                                {chef.socialLinks?.twitter && (
                                                    <a href={chef.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="p-2 bg-zinc-900/80 backdrop-blur-md rounded-full hover:bg-amber-500 text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                                                        <Twitter size={16} />
                                                    </a>
                                                )}
                                                {chef.socialLinks?.linkedin && (
                                                    <a href={chef.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 bg-zinc-900/80 backdrop-blur-md rounded-full hover:bg-amber-500 text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                                                        <Linkedin size={16} />
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                        {/* Content Side */}
                                        <div className="w-full xl:w-3/5 p-8 lg:p-10 flex flex-col justify-center relative z-20 xl:-ml-10">
                                            <div className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold tracking-widest uppercase mb-4 w-fit">
                                                {chef.role}
                                            </div>
                                            <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                                                {chef.name}
                                            </h2>
                                            {chef.specialty && (
                                                <p className="text-amber-400 font-medium mb-4 text-sm tracking-wide">
                                                    Specialty: {chef.specialty}
                                                </p>
                                            )}
                                            <p className="text-gray-400 font-light leading-relaxed mb-6 line-clamp-3">
                                                {chef.bio || chef.quote || 'Experienced culinary expert dedicated to providing an exceptional dining experience.'}
                                            </p>

                                            <div className="mt-auto inline-flex items-center text-sm font-bold text-white group-hover:text-amber-400 transition-colors uppercase tracking-widest">
                                                <span className="border-b border-transparent group-hover:border-amber-400 pb-1">View Full Profile</span>
                                                <ArrowLeft className="ml-2 rotate-180 w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatedContent>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}


```

### client/src/pages/ForgotPasswordPage.tsx

```typescript
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../config/api';
import Alert from '../components/ui/Alert';
import FormField from '../components/common/FormField';

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (!email) {
        setError('Please enter your email address');
        setIsLoading(false);
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setError('Please enter a valid email address');
        setIsLoading(false);
        return;
      }

      await api.post('/api/auth/forgot-password', { email });
      setSuccess('Password reset instructions have been sent to your email');
      setEmailSent(true);
      setEmail('');
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Failed to send reset instructions. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] via-[#0F1628] to-[#1a1f3a] flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Glass card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Forgot Password
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Enter your email address and we'll send you instructions to reset your password
            </p>
          </div>

          {/* Alert */}
          {error && <Alert type="error" message={error} className="mb-6" />}
          {success && <Alert type="success" message={success} className="mb-6" />}

          {!emailSent ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <FormField
                label="Email Address"
                name="email"
                type="email"
                value={email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 transform hover:scale-105"
              >
                {isLoading ? 'Sending...' : 'Send Reset Instructions'}
              </button>

              <p className="text-center text-gray-400 text-sm">
                Remember your password?{' '}
                <Link
                  to="/login"
                  className="text-indigo-400 hover:text-indigo-300 font-semibold transition"
                >
                  Back to login
                </Link>
              </p>
            </form>
          ) : (
            <div className="space-y-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 border border-green-500/50 rounded-full">
                <svg
                  className="w-8 h-8 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div>
                <p className="text-white font-semibold mb-2">Check your email</p>
                <p className="text-gray-400 text-sm">
                  We've sent password reset instructions to your email address. Please check your inbox and follow the link to reset your password.
                </p>
              </div>
              <button
                onClick={() => navigate('/login')}
                className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-lg transition duration-200"
              >
                Back to Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

```

### client/src/pages/LoginPage.tsx

```typescript
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/common/FormField';
import Alert from '../components/ui/Alert';

interface LoginFormData {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Validate inputs
      if (!formData.email || !formData.password) {
        setError('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError('Please enter a valid email address');
        setIsLoading(false);
        return;
      }

      await login(formData.email, formData.password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    // For full implementation, integrate @react-oauth/google library
    // For now, show a message to implement Google OAuth
    setError('Google login integration required. Install @react-oauth/google and configure Google API credentials.');
    
    // Alternatively, you can redirect to backend OAuth endpoint:
    // window.location.href = `${import.meta.env.VITE_BASE_URL}/auth/google`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] via-[#0F1628] to-[#1a1f3a] flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Glass card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Welcome Back
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Sign in to your account to continue
            </p>
          </div>

          {/* Alert */}
          {error && <Alert type="error" message={error} className="mb-6" />}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <FormField
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />

            {/* Password Field */}
            <FormField
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              icon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-300 transition"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              }
            />

            {/* Remember & Forgot */}
            <div className="flex justify-between items-center text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded accent-indigo-500" />
                <span className="text-gray-400 hover:text-gray-300">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-indigo-400 hover:text-indigo-300 transition"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 transform hover:scale-105"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#0B0F19] text-gray-400">Or continue with</span>
            </div>
          </div>

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-3 px-4 border border-white/20 rounded-lg hover:bg-white/5 transition duration-200 flex items-center justify-center gap-2 text-gray-300"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Google
          </button>

          {/* Sign Up Link */}
          <p className="text-center text-gray-400 text-sm mt-6">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="text-indigo-400 hover:text-indigo-300 font-semibold transition"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

```

### client/src/pages/OrderTracking.tsx

```typescript
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderStatusPoller } from '@/services/orderStatusPoller';
import { OrderStatus } from '@/types/order';
import { CheckCircle2, Package, Truck, Utensils, Clock, ChevronLeft } from 'lucide-react';
import AnimatedContent from '@/components/common/animated-content';

const statusSteps: { status: OrderStatus; label: string; icon: any }[] = [
    { status: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
    { status: 'preparing', label: 'Preparing', icon: Utensils },
    { status: 'ready', label: 'Ready', icon: Package },
    { status: 'out-for-delivery', label: 'On the Way', icon: Truck },
    { status: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export function OrderTracking() {
    const { id } = useParams<{ id: string }>();
    const [status, setStatus] = useState<OrderStatus>('pending');
    const navigate = useNavigate();

    useEffect(() => {
        if (id) {
            // Start polling for order status updates
            orderStatusPoller.startPolling(id, (newStatus) => {
                console.log('Order status updated:', newStatus);
                setStatus(newStatus);
            });
        }

        return () => {
            // Stop polling when component unmounts to prevent memory leaks
            orderStatusPoller.stopPolling();
        };
    }, [id]);

    const currentStep = statusSteps.findIndex((s) => s.status === status);

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-4xl">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-8"
                >
                    <ChevronLeft size={20} /> Back to Home
                </button>

                <AnimatedContent direction="vertical" className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 text-center">
                    <Clock className="mx-auto text-primary mb-6" size={48} />
                    <h1 className="text-3xl font-heading text-secondary mb-2">Track Your Order</h1>
                    <p className="text-gray-500 mb-12 uppercase tracking-widest text-sm font-bold">Order ID: {id}</p>

                    <div className="relative flex justify-between items-start max-w-2xl mx-auto">
                        {/* Progress Line */}
                        <div className="absolute top-7 left-0 w-full h-1 bg-gray-100 -z-10" />
                        <div
                            className="absolute top-7 left-0 h-1 bg-primary transition-all duration-500 -z-10"
                            style={{ width: `${currentStep >= 0 && currentStep < statusSteps.length ? (currentStep / (statusSteps.length - 1)) * 100 : 0}%` }}
                        />

                        {statusSteps.map((step, index) => {
                            const Icon = step.icon;
                            const isCompleted = index <= currentStep;
                            const isActive = index === currentStep;

                            return (
                                <div key={step.status} className="flex flex-col items-center flex-1">
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${isCompleted ? 'bg-primary border-primary text-secondary scale-110 shadow-lg shadow-primary/20' : 'bg-white border-gray-100 text-gray-300'
                                        }`}>
                                        <Icon size={24} />
                                    </div>
                                    <span className={`mt-4 text-xs font-bold uppercase tracking-tighter ${isCompleted ? 'text-secondary' : 'text-gray-400'
                                        } ${isActive ? 'text-primary' : ''}`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-16 p-6 bg-primary/5 rounded-2xl border border-primary/10">
                        <p className="text-secondary font-medium">
                            {status === 'pending' && 'We are processing your order...'}
                            {status === 'confirmed' && 'Your order has been confirmed!'}
                            {status === 'preparing' && 'Our chefs are working their magic...'}
                            {status === 'ready' && 'Your order is ready for pickup/delivery!'}
                            {status === 'out-for-delivery' && 'Your food is on its way to you!'}
                            {status === 'delivered' && 'Enjoy your meal! Bonus points if you leave a review.'}
                            {status === 'cancelled' && 'This order has been cancelled.'}
                        </p>
                    </div>
                </AnimatedContent>
            </div>
        </div>
    );
}

```

### client/src/pages/ProductDetailPage.tsx

```typescript
import React, { useEffect, useRef, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import { DUMMY_PRODUCTS } from '@/utils/dummyProducts';
import { useProductStore } from '@/store/productStore';
import { ProductCarousel } from '@/components/ProductDetail/ProductCarousel';
import { ProductInfo } from '@/components/ProductDetail/ProductInfo';
import { IngredientsList } from '@/components/ProductDetail/IngredientsList';
import { ReviewsList } from '@/components/ProductDetail/ReviewsList';
import { WriteReviewForm } from '@/components/ProductDetail/WriteReviewForm';
import { RelatedProducts } from '@/components/ProductDetail/RelatedProducts';
import { ArrowLeft } from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { setSelectedProduct, selectedProduct } = useProductStore();
    const pageRef = useRef<HTMLDivElement>(null);
    const [activeTab, setActiveTab] = useState<'ingredients' | 'reviews' | 'writeReview'>('ingredients');

    const product = DUMMY_PRODUCTS.find((p) => p.id === id);

    useEffect(() => {
        if (product) {
            setSelectedProduct(product);
            window.scrollTo(0, 0);
        }
    }, [id, product, setSelectedProduct]);

    // Use selectedProduct for the UI, fallback to local product only if store hasn't updated yet
    const displayProduct = selectedProduct?.id === id ? selectedProduct : product;

    useEffect(() => {
        if (pageRef.current) {
            gsap.fromTo(pageRef.current,
                { opacity: 0 },
                { opacity: 1, duration: 0.8, ease: 'power2.inOut' }
            );
        }
    }, [id]);

    if (!displayProduct) {
        return <Navigate to="/" replace />;
    }

    return (
        <div ref={pageRef} className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6">
                {/* Back Button */}
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-8 font-bold group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Menu
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
                    {/* Left Column: Carousel */}
                    <div>
                        <ProductCarousel images={displayProduct.images} />
                    </div>

                    {/* Right Column: Info Only */}
                    <div>
                        <ProductInfo product={displayProduct} />
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="mb-20">
                    <div className="flex flex-wrap border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab('ingredients')}
                            className={`py-4 px-6 text-lg font-bold transition-colors border-b-2 outline-none ${activeTab === 'ingredients'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            Ingredients
                        </button>
                        <button
                            onClick={() => setActiveTab('reviews')}
                            className={`py-4 px-6 text-lg font-bold transition-colors border-b-2 outline-none ${activeTab === 'reviews'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            User Reviews ({displayProduct.reviews.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('writeReview')}
                            className={`py-4 px-6 text-lg font-bold transition-colors border-b-2 outline-none ${activeTab === 'writeReview'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            Write a Review
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="py-8 min-h-[300px]">
                        {activeTab === 'ingredients' && (
                            <div className="animate-in fade-in duration-500">
                                <IngredientsList ingredients={displayProduct.ingredients} />
                            </div>
                        )}
                        {activeTab === 'reviews' && (
                            <div className="animate-in fade-in duration-500">
                                <ReviewsList reviews={displayProduct.reviews} />
                            </div>
                        )}
                        {activeTab === 'writeReview' && (
                            <div className="animate-in fade-in duration-500 max-w-2xl">
                                <WriteReviewForm productId={displayProduct.id} />
                            </div>
                        )}
                    </div>
                </div>

                <RelatedProducts
                    currentProductId={displayProduct.id}
                    category={displayProduct.category}
                />
            </div>
        </div>
    );
};

```

### client/src/pages/ResetPasswordPage.tsx

```typescript
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../config/api';
import Alert from '../components/ui/Alert';
import FormField from '../components/common/FormField';

interface ResetPasswordData {
  password: string;
  confirmPassword: string;
}

const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('token');

  const [formData, setFormData] = useState<ResetPasswordData>({
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (!resetToken) {
        setError('Invalid reset link. Please request a new password reset.');
        setIsLoading(false);
        return;
      }

      if (!formData.password || !formData.confirmPassword) {
        setError('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long');
        setIsLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        setIsLoading(false);
        return;
      }

      await api.post('/api/auth/reset-password', {
        resetToken,
        password: formData.password,
      });

      setSuccess('Password reset successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Failed to reset password. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!resetToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] via-[#0F1628] to-[#1a1f3a] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <h1 className="text-2xl font-bold text-red-400 mb-4">Invalid Reset Link</h1>
            <p className="text-gray-400 mb-6">
              The password reset link is invalid or has expired.
            </p>
            <Link
              to="/forgot-password"
              className="inline-block px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
            >
              Request New Reset Link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] via-[#0F1628] to-[#1a1f3a] flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Glass card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Reset Password
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Enter your new password below
            </p>
          </div>

          {/* Alert */}
          {error && <Alert type="error" message={error} className="mb-6" />}
          {success && <Alert type="success" message={success} className="mb-6" />}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="New Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              icon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-300 transition"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              }
            />

            <FormField
              label="Confirm Password"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 transform hover:scale-105"
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>

            <p className="text-center text-gray-400 text-sm">
              <Link
                to="/login"
                className="text-indigo-400 hover:text-indigo-300 font-semibold transition"
              >
                Back to login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;

```

### client/src/pages/SignupPage.tsx

```typescript
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/common/FormField';
import Alert from '../components/ui/Alert';

interface SignupFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  agreeToTerms: boolean;
}

interface PasswordStrength {
  score: number;
  feedback: string;
  color: string;
}

const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState<SignupFormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    agreeToTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength | null>(null);

  const calculatePasswordStrength = (password: string): PasswordStrength => {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z\d]/.test(password)) score++;

    const strengths: PasswordStrength[] = [
      { score: 0, feedback: 'Too weak', color: 'text-red-500' },
      { score: 1, feedback: 'Weak', color: 'text-red-500' },
      { score: 2, feedback: 'Fair', color: 'text-yellow-500' },
      { score: 3, feedback: 'Good', color: 'text-blue-500' },
      { score: 4, feedback: 'Strong', color: 'text-green-500' },
      { score: 5, feedback: 'Very Strong', color: 'text-green-600' },
    ];

    return strengths[Math.min(score, 5)];
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const finalValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));

    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Validation
      if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError('Please enter a valid email address');
        setIsLoading(false);
        return;
      }

      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long');
        setIsLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        setIsLoading(false);
        return;
      }

      if (!formData.agreeToTerms) {
        setError('Please agree to the Terms of Service');
        setIsLoading(false);
        return;
      }

      await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone ? formData.phone : undefined,
      });

      // If signup succeeds, user is already logged in
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    // For full implementation, integrate @react-oauth/google library
    // For now, show a message to implement Google OAuth
    setError('Google signup integration required. Install @react-oauth/google and configure Google API credentials.');
    
    // Alternatively, you can redirect to backend OAuth endpoint:
    // window.location.href = `${import.meta.env.VITE_BASE_URL}/auth/google`;
  };

  const strengthBars = Array.from({ length: 5 }).map((_, i) => {
    const isFilled = passwordStrength && i < passwordStrength.score;
    return (
      <div
        key={i}
        className={`h-1 rounded-full transition-colors ${
          isFilled ? passwordStrength?.color.replace('text-', 'bg-') : 'bg-gray-700'
        }`}
      />
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] via-[#0F1628] to-[#1a1f3a] flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Glass card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Create Account
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Join us to start ordering delicious food
            </p>
          </div>

          {/* Alert */}
          {error && <Alert type="error" message={error} className="mb-6" />}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field */}
            <FormField
              label="Full Name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              required
            />

            {/* Email Field */}
            <FormField
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />

            {/* Phone Field */}
            <FormField
              label="Phone Number (Optional)"
              name="phone"
              type="tel"
              value={formData.phone || ''}
              onChange={handleChange}
              placeholder="+1 (555) 123-4567"
            />

            {/* Password Field */}
            <div>
              <FormField
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                icon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-300 transition"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </button>
                }
              />
              {formData.password && (
                <div className="mt-2 space-y-2">
                  <div className="flex gap-1">{strengthBars}</div>
                  <p className={`text-xs ${passwordStrength?.color}`}>
                    Password strength: {passwordStrength?.feedback}
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <FormField
              label="Confirm Password"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />

            {/* Terms Checkbox */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleChange}
                className="rounded accent-indigo-500"
              />
              <span className="text-gray-400 text-sm">
                I agree to the{' '}
                <a href="#" className="text-indigo-400 hover:text-indigo-300">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-indigo-400 hover:text-indigo-300">
                  Privacy Policy
                </a>
              </span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 transform hover:scale-105"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#0B0F19] text-gray-400">Or continue with</span>
            </div>
          </div>

          {/* Google Signup */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            className="w-full py-3 px-4 border border-white/20 rounded-lg hover:bg-white/5 transition duration-200 flex items-center justify-center gap-2 text-gray-300"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign up with Google
          </button>

          {/* Sign In Link */}
          <p className="text-center text-gray-400 text-sm mt-6">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-indigo-400 hover:text-indigo-300 font-semibold transition"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;

```

### client/src/pages/UserProfile.tsx

```typescript
import { useState, useRef } from 'react';
import { User, Mail, Phone, MapPin, Camera, Save, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import AnimatedContent from '@/components/common/animated-content';

export function UserProfile() {
    const [userInfo, setUserInfo] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        location: '',
        image: null as string | null
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUserInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUserInfo(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('👤 User Profile Updated:', {
            ...userInfo,
            updatedAt: new Date().toLocaleString()
        });
        toast.success('Profile saved successfully! Check console for details.');
    };

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-4xl">
                <AnimatedContent direction="vertical" distance={20}>
                    <div className="flex items-center gap-4 mb-12">
                        <Link to="/" className="p-2 hover:bg-gray-200 rounded-full transition-colors text-secondary">
                            <ArrowLeft size={24} />
                        </Link>
                        <h1 className="text-4xl font-heading text-secondary">Your Profile</h1>
                    </div>
                </AnimatedContent>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row">
                    {/* Sidebar / Image Upload */}
                    <div className="md:w-1/3 bg-secondary p-12 text-center flex flex-col items-center justify-center">
                        <AnimatedContent delay={0.1}>
                            <div className="relative group">
                                <div className="w-40 h-40 rounded-full border-4 border-primary overflow-hidden bg-gray-200">
                                    {userInfo.image ? (
                                        <img src={userInfo.image} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={80} className="text-gray-400 mt-6 mx-auto" />
                                    )}
                                </div>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-2 right-2 p-3 bg-primary text-secondary rounded-full border-4 border-secondary group-hover:scale-110 transition-transform shadow-lg"
                                >
                                    <Camera size={20} />
                                </button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleImageUpload}
                                    className="hidden"
                                    accept="image/*"
                                />
                            </div>
                            <h2 className="text-white mt-6 font-bold text-xl">{userInfo.name || 'Your Name'}</h2>
                            <p className="text-gray-400 text-sm mt-1">{userInfo.email || 'your@email.com'}</p>
                        </AnimatedContent>
                    </div>

                    {/* Form */}
                    <div className="flex-1 p-12">
                        <form onSubmit={handleSave} className="space-y-6">
                            <AnimatedContent delay={0.2} distance={30}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <User size={14} className="text-primary" /> Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={userInfo.name}
                                            onChange={handleChange}
                                            placeholder="John Doe"
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <Mail size={14} className="text-primary" /> Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={userInfo.email}
                                            onChange={handleChange}
                                            placeholder="john@example.com"
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <Phone size={14} className="text-primary" /> Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={userInfo.phone}
                                            onChange={handleChange}
                                            placeholder="+1 234 567 890"
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <MapPin size={14} className="text-primary" /> Location
                                        </label>
                                        <input
                                            type="text"
                                            name="location"
                                            value={userInfo.location}
                                            onChange={handleChange}
                                            placeholder="City, Country"
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                        />
                                    </div>
                                </div>
                                <div className="mt-6 space-y-2">
                                    <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                        <MapPin size={14} className="text-primary" /> Full Address
                                    </label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={userInfo.address}
                                        onChange={handleChange}
                                        placeholder="123 Street Name, Area"
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                    />
                                </div>

                                <div className="mt-12 flex justify-end">
                                    <Button type="submit" size="lg" className="px-12 py-6 text-lg gap-2">
                                        <Save size={20} /> Save Changes
                                    </Button>
                                </div>
                            </AnimatedContent>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

```

### client/src/pages/VerifyEmailPage.tsx

```typescript
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../config/api';
import Alert from '../components/ui/Alert';


const VerifyEmailPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^\d]/g, '').slice(0, 6);
    setOtp(value);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (!otp || otp.length !== 6) {
        setError('Please enter a valid 6-digit code');
        setIsLoading(false);
        return;
      }

      await api.post('/api/auth/verify-email', { otp });
      setSuccess('Email verified successfully!');
      setTimeout(() => {
        navigate('/admin');
      }, 2000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Failed to verify email. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      await api.post('/api/auth/resend-otp', { email: user?.email });
      setSuccess('OTP sent to your email');
      setResendCooldown(60);
      const interval = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Failed to resend OTP. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] via-[#0F1628] to-[#1a1f3a] flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Glass card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Verify Email
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Enter the 6-digit code sent to {user?.email}
            </p>
          </div>

          {/* Alert */}
          {error && <Alert type="error" message={error} className="mb-6" />}
          {success && <Alert type="success" message={success} className="mb-6" />}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* OTP Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Verification Code
              </label>
              <input
                type="text"
                value={otp}
                onChange={handleChange}
                placeholder="000000"
                maxLength={6}
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition text-center text-2xl tracking-widest font-mono"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 transform hover:scale-105"
            >
              {isLoading ? 'Verifying...' : 'Verify Email'}
            </button>

            {/* Resend OTP */}
            <div className="text-center">
              <p className="text-gray-400 text-sm mb-2">Didn't receive the code?</p>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || isLoading}
                className="text-indigo-400 hover:text-indigo-300 disabled:text-gray-500 disabled:cursor-not-allowed font-semibold transition"
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
              </button>
            </div>
          </form>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
            <p className="text-indigo-300 text-sm">
              💡 Check your spam folder if you don't see the email in your inbox.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;

```

### client/src/routes/ProtectedRoute.tsx

```typescript
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'user' | 'admin';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0F19]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500" />
          <p className="mt-4 text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

```

### client/src/services/apiSimulator.ts

```typescript
import { OrderPayload } from '@/types/order';
import { v4 as uuidv4 } from 'uuid';

/**
 * Simulates a server API call with delay and detailed console logging.
 */
export const simulateApi = async <T>(endpoint: string, payload: any): Promise<T> => {
    const delay = 1500;

    console.log(`[API Request] POST ${endpoint}`);
    console.log('  Payload:', JSON.stringify(payload, null, 2));

    return new Promise((resolve) => {
        setTimeout(() => {
            const response = {
                success: true,
                message: 'Request processed successfully',
                timestamp: new Date().toISOString(),
                data: payload
            } as unknown as T;

            console.log(`[API Response] 200 OK from ${endpoint}`);
            console.log('  Response:', JSON.stringify(response, null, 2));
            resolve(response);
        }, delay);
    });
};

/**
 * Builds a production-ready order payload.
 */
export const buildOrderPayload = (params: Omit<OrderPayload, 'orderId' | 'timestamp' | 'status'>): OrderPayload => {
    const payload: OrderPayload = {
        ...params,
        orderId: uuidv4(),
        timestamp: new Date().toISOString(),
        status: 'pending'
    };

    console.log('[OrderPayload] Composition complete:', payload.orderId);
    return payload;
};

```

### client/src/services/orderStatusPoller.ts

```typescript
import axios, { AxiosInstance } from 'axios';
import { OrderStatus } from '@/types/order';

const API_BASE_URL = 
// process.env.REACT_APP_API_URL || 
'http://localhost:3000/api';

interface OrderStatusResponse {
    status: 'success' | 'error';
    data?: {
        orderId: string;
        orderStatus: OrderStatus;
        updatedAt: string;
    };
    message?: string;
}

/**
 * OrderStatusPoller - REST API polling for order status updates
 * Replaces Socket.IO with setInterval-based polling
 *
 * Usage:
 * const poller = new OrderStatusPoller();
 * poller.startPolling(orderId, (status) => {
 *   console.log('Order status:', status);
 * });
 *
 * // Stop when done
 * poller.stopPolling();
 */
class OrderStatusPoller {
    private pollingInterval: NodeJS.Timeout | null = null;
    private currentOrderId: string | null = null;
    private onStatusChange: ((status: OrderStatus) => void) | null = null;
    private axiosInstance: AxiosInstance;
    private lastStatus: OrderStatus | null = null;
    private pollCount: number = 0;
    private readonly POLL_INTERVAL = 5000; // 5 seconds
    private readonly MAX_POLLS = 288; // 24 hours at 5-second intervals

    constructor() {
        this.axiosInstance = axios.create({
            baseURL: API_BASE_URL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Add auth token to requests if available
        this.axiosInstance.interceptors.request.use((config) => {
            const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
    }

    /**
     * Start polling for order status updates
     */
    startPolling(orderId: string, onStatusChange: (status: OrderStatus) => void) {
        if (this.pollingInterval) {
            console.warn('[OrderPoller] Polling already in progress. Stopping previous polling.');
            this.stopPolling();
        }

        this.currentOrderId = orderId;
        this.onStatusChange = onStatusChange;
        this.pollCount = 0;

        console.log(`[OrderPoller] Starting polling for Order: ${orderId}`);

        // Poll immediately on first call
        this.poll();

        // Then set up interval for subsequent polls
        this.pollingInterval = setInterval(() => {
            this.poll();
        }, this.POLL_INTERVAL);
    }

    /**
     * Single poll operation
     */
    private async poll() {
        if (!this.currentOrderId) return;

        try {
            this.pollCount++;
            const response = await this.axiosInstance.get<OrderStatusResponse>(
                `/orders/${this.currentOrderId}/status`
            );

            if (response.data.status === 'success' && response.data.data) {
                const { orderStatus } = response.data.data;

                // Only trigger callback if status has changed
                if (orderStatus !== this.lastStatus) {
                    console.log(`[OrderPoller] Order ${this.currentOrderId} status changed: ${this.lastStatus} → ${orderStatus}`);
                    this.lastStatus = orderStatus;
                    if (this.onStatusChange) {
                        this.onStatusChange(orderStatus);
                    }
                }

                // Stop polling if order reaches a final state
                if (orderStatus === 'delivered' || orderStatus === 'cancelled') {
                    console.log(`[OrderPoller] Order reached final status: ${orderStatus}. Stopping polling.`);
                    this.stopPolling();
                }

                // Safety check: stop after MAX_POLLS to prevent infinite polling
                if (this.pollCount >= this.MAX_POLLS) {
                    console.warn(`[OrderPoller] Reached max polling attempts (${this.MAX_POLLS}). Stopping.`);
                    this.stopPolling();
                }
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 404) {
                    console.error(`[OrderPoller] Order not found (${this.currentOrderId})`);
                    this.stopPolling();
                } else if (error.response?.status === 403) {
                    console.error(`[OrderPoller] Permission denied to view order (${this.currentOrderId})`);
                    this.stopPolling();
                } else {
                    console.warn(`[OrderPoller] Poll attempt ${this.pollCount} failed:`, error.message);
                }
            } else {
                console.warn(`[OrderPoller] Unexpected error during polling:`, error);
            }
        }
    }

    /**
     * Stop polling and clean up resources
     */
    stopPolling() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
        console.log(`[OrderPoller] Polling stopped (${this.pollCount} polls completed)`);
        this.currentOrderId = null;
        this.onStatusChange = null;
        this.lastStatus = null;
        this.pollCount = 0;
    }

    /**
     * Check if polling is currently active
     */
    isPolling(): boolean {
        return this.pollingInterval !== null;
    }

    /**
     * Get the number of polls completed
     */
    getPollCount(): number {
        return this.pollCount;
    }
}

export const orderStatusPoller = new OrderStatusPoller();

```

### client/src/store/cartStore.ts

```typescript
import { create } from 'zustand';
import { Product } from '../utils/dummyProducts';

interface CartItem extends Product {
    quantity: number;
}

interface CartState {
    cart: CartItem[];
    addToCart: (product: Product) => void;
    removeFromCart: (productId: string) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getTotalPrice: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
    cart: [],
    addToCart: (product) => {
        console.log('Adding to cart:', product.name);
        set((state) => {
            const existingItem = state.cart.find((item) => item.id === product.id);
            if (existingItem) {
                return {
                    cart: state.cart.map((item) =>
                        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                    ),
                };
            }
            return { cart: [...state.cart, { ...product, quantity: 1 }] };
        });
    },
    removeFromCart: (productId) => {
        set((state) => ({
            cart: state.cart.filter((item) => item.id !== productId),
        }));
    },
    clearCart: () => set({ cart: [] }),
    getTotalItems: () => get().cart.reduce((total, item) => total + item.quantity, 0),
    getTotalPrice: () => get().cart.reduce((total, item) => total + item.price * item.quantity, 0),
}));

```

### client/src/store/productStore.ts

```typescript
import { create } from 'zustand';
import { Product, Review } from '../utils/dummyProducts';

interface ProductState {
    selectedProduct: Product | null;
    setSelectedProduct: (product: Product | null) => void;
    addReview: (productId: string, review: Review) => void;
}

export const useProductStore = create<ProductState>((set) => ({
    selectedProduct: null,
    setSelectedProduct: (product) => set({ selectedProduct: product }),
    addReview: (productId, review) => {
        console.log(`Submitting review for product ${productId}:`, review);
        set((state) => {
            if (state.selectedProduct?.id === productId) {
                return {
                    selectedProduct: {
                        ...state.selectedProduct,
                        reviews: [review, ...state.selectedProduct.reviews],
                    },
                };
            }
            return state;
        });
    },
}));

```

### client/src/stores/useAuthStore.ts

```typescript
import { create } from 'zustand';
import { User } from '@/types/order';

interface AuthStore {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (user: User, token: string) => void;
    logout: () => void;
    getMockUser: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,

    login: (user, token) => {
        console.log('[Auth] User logged in:', user.email);
        console.log('[Auth] Attaching Mock JWT to headers: Bearer', token.substring(0, 10) + '...');
        set({ user, token, isAuthenticated: true });
    },

    logout: () => {
        console.log('[Auth] User logged out');
        set({ user: null, token: null, isAuthenticated: false });
    },

    getMockUser: () => {
        const mockUser: User = {
            id: 'user_mock_123',
            name: 'John Guest',
            email: 'guest@example.com',
            phone: '+1 234 567 890',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'
        };
        const mockToken = 'mock_jwt_token_for_simulated_requests';

        console.log('[Auth] Clerk not detected, using mock flow');
        useAuthStore.getState().login(mockUser, mockToken);
    }
}));

```

### client/src/stores/useCartStore.ts

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, PricingBreakdown } from '@/types/order';

interface CartStore {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'quantity'>) => void;
    removeItem: (id: number) => void;
    updateQuantity: (id: number, delta: number) => void;
    clearCart: () => void;
    calculatePricing: () => PricingBreakdown;
    isCartOpen: boolean;
    setIsCartOpen: (isOpen: boolean) => void;
    toggleCart: () => void;
}

const TAX_RATE = 0.15; // 15%
const DELIVERY_FEE = 5.00;

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (item) => {
                set((state) => {
                    const existing = state.items.find((i) => i.id === item.id);
                    if (existing) {
                        return {
                            items: state.items.map((i) =>
                                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                            ),
                        };
                    }
                    return {
                        items: [...state.items, { ...item, quantity: 1 }],
                    };
                });
            },

            removeItem: (id) => {
                set((state) => ({
                    items: state.items.filter((i) => i.id !== id),
                }));
            },

            updateQuantity: (id, delta) => {
                set((state) => ({
                    items: state.items.map((i) =>
                        i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i
                    ),
                }));
            },

            clearCart: () => set({ items: [] }),

            calculatePricing: () => {
                const items = get().items;
                const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
                const tax = subtotal * TAX_RATE;
                const discount = 0; // Logic for coupons can be added here
                const total = subtotal + tax + DELIVERY_FEE - discount;

                console.log('[Pricing] Intermediate Steps:', {
                    subtotal,
                    tax: tax.toFixed(2),
                    delivery: DELIVERY_FEE,
                    discount,
                    grandTotal: total.toFixed(2)
                });

                return {
                    subtotal,
                    tax,
                    deliveryFee: DELIVERY_FEE,
                    discount,
                    total
                };
            },
            isCartOpen: false,
            setIsCartOpen: (isOpen) => set({ isCartOpen: isOpen }),
            toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
        }),
        {
            name: 'restaurant-cart-storage',
        }
    )
);

```

### client/src/stores/useLocationStore.ts

```typescript
import { create } from 'zustand';

interface LocationState {
    selectedLocation: { lat: number; lng: number } | null;
    address: string;
    distanceKm: number;
    deliveryFee: number;
    isLoadingAddress: boolean;

    // Actions
    setLocation: (lat: number, lng: number) => void;
    setAddress: (address: string) => void;
    setDistanceKm: (distance: number) => void;
    setDeliveryFee: (fee: number) => void;
    setIsLoadingAddress: (loading: boolean) => void;
    reset: () => void;
}

export const useLocationStore = create<LocationState>((set) => ({
    selectedLocation: null,
    address: '',
    distanceKm: 0,
    deliveryFee: 0,
    isLoadingAddress: false,

    setLocation: (lat, lng) => set({ selectedLocation: { lat, lng } }),
    setAddress: (address) => set({ address }),
    setDistanceKm: (distanceKm) => set({ distanceKm }),
    setDeliveryFee: (deliveryFee) => set({ deliveryFee }),
    setIsLoadingAddress: (isLoadingAddress) => set({ isLoadingAddress }),
    reset: () => set({
        selectedLocation: null,
        address: '',
        distanceKm: 0,
        deliveryFee: 0,
        isLoadingAddress: false
    }),
}));

```

### client/src/stores/useReservationStore.ts

```typescript
import { create } from 'zustand';

export type TableCategory = 'couple' | 'friends' | 'family' | 'business';
export type TableStatus = 'available' | 'booked';

export interface Table {
    _id: string;
    tableNumber: number;
    capacity: number;
    type: TableCategory;
    status: TableStatus;
}

export interface ReservationData {
    customerName: string;
    phoneNumber: string;
    numberOfGuests: number;
    specialRequest?: string;
    email: string;
}

interface ReservationState {
    selectedCategory: TableCategory | null;
    selectedTable: Table | null;
    guestCount: number;
    reservationDate: string;
    reservationTime: string;
    reservationFee: number;
    paymentMethod: 'cod' | 'stripe' | 'card';
    reservationData: ReservationData | null;
    availableTables: Table[];
    isLoading: boolean;
    error: string | null;

    // Actions
    setCategory: (category: TableCategory) => void;
    setTable: (table: Table | null) => void;
    setGuestCount: (count: number) => void;
    setDateTime: (date: string, time: string) => void;
    setPaymentMethod: (method: 'cod' | 'stripe' | 'card') => void;
    setReservationData: (data: ReservationData) => void;
    setReservationFee: (fee: number) => void;
    setAvailableTables: (tables: Table[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

export const useReservationStore = create<ReservationState>((set) => ({
    selectedCategory: 'couple',
    selectedTable: null,
    guestCount: 1,
    reservationDate: '',
    reservationTime: '',
    reservationFee: 5,
    paymentMethod: 'cod',
    reservationData: null,
    availableTables: [],
    isLoading: false,
    error: null,

    setCategory: (selectedCategory) => set({ selectedCategory }),
    setTable: (selectedTable) => set({ selectedTable }),
    setGuestCount: (guestCount) => set({ guestCount }),
    setDateTime: (reservationDate, reservationTime) => set({ reservationDate, reservationTime }),
    setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
    setReservationData: (reservationData) => set({ reservationData }),
    setReservationFee: (reservationFee) => set({ reservationFee }),
    setAvailableTables: (availableTables) => set({ availableTables }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),
    reset: () => set({
        selectedCategory: 'couple',
        selectedTable: null,
        guestCount: 1,
        reservationDate: '',
        reservationTime: '',
        reservationFee: 5,
        paymentMethod: 'cod',
        reservationData: null,
        availableTables: [],
        isLoading: false,
        error: null
    }),
}));

```

### client/src/swiper.d.ts

```typescript
declare module 'swiper/css';
declare module 'swiper/css/navigation';
declare module 'swiper/css/pagination';

```

### client/src/types/order.ts

```typescript
export type OrderType = 'dine-in' | 'delivery';

export type PaymentMethod = 'cod' | 'stripe' | 'bank_transfer';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out-for-delivery' | 'delivered' | 'cancelled';

export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface CartItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image?: string;
}

export interface DineInDetails {
    tableNumber: string;
    numberOfGuests: number;
    couponCode?: string;
}

export interface DeliveryDetails {
    receiverName: string;
    phoneNumber: string;
    fullAddress: string;
    city: string;
    postalCode: string;
    instructions?: string;
    coordinates?: {
        lat: number;
        lng: number;
    };
}

export interface OrderPayload {
    orderId: string;
    userId?: string;
    type: OrderType;
    items: CartItem[];
    pricing: {
        subtotal: number;
        tax: number;
        deliveryFee: number;
        discount: number;
        total: number;
    };
    details: DineInDetails | DeliveryDetails;
    payment: {
        method: PaymentMethod;
        status: PaymentStatus;
        transactionId?: string;
    };
    status: OrderStatus;
    timestamp: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: {
        url: string;
        public_id: string;
    };
}

export interface PricingBreakdown {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
}

```

### client/src/utils/deliveryFeeCalculator.ts

```typescript
/**
 * Simple delivery fee calculation logic
 * 0–3 km → Free delivery
 * 3–6 km → 200 PKR
 * 6+ km → 400 PKR
 */
export function calculateDeliveryFee(distanceKm: number): number {
    if (distanceKm <= 3) return 0;
    if (distanceKm <= 6) return 200;
    return 400;
}

```

### client/src/utils/distanceCalculator.ts

```typescript
import * as turf from '@turf/turf';

/**
 * Calculates distance between two coordinates in kilometers using Turf.js
 */
export function calculateDistance(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number }
): number {
    const point1 = turf.point([from.lng, from.lat]);
    const point2 = turf.point([to.lng, to.lat]);

    return turf.distance(point1, point2, { units: 'kilometers' });
}

```

### client/src/utils/dummyProducts.ts

```typescript
export interface Review {
    user: string;
    comment: string;
    rating: number;
    date?: string;
}

export interface Product {
    id: string;
    name: string;
    images: string[];
    price: number;
    description: string;
    ingredients: string[];
    rating: number;
    reviews: Review[];
    availability: boolean;
    category: string;
}

export const DUMMY_PRODUCTS: Product[] = [
    {
        id: "1",
        name: "Cheese Pizza",
        images: [
            "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80",
            "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?w=800&q=80",
            "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=800&q=80"
        ],
        price: 12,
        description: "Delicious cheese pizza made with fresh mozzarella, tangy tomato sauce, and a perfectly crispy crust. Topped with fresh basil for an authentic Italian taste.",
        ingredients: ["Mozzarella Cheese", "Tomato Sauce", "Wheat Dough", "Fresh Basil", "Olive Oil"],
        rating: 4.5,
        reviews: [
            { user: "Ali", comment: "The best cheese pizza in town! Truly authentic.", rating: 5, date: "2024-03-01" },
            { user: "Sara", comment: "Good but a bit salty for my taste. Crust is amazing though.", rating: 4, date: "2024-02-28" }
        ],
        availability: true,
        category: "pizza"
    },
    {
        id: "2",
        name: "Beef Burger",
        images: [
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
            "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80",
            "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&q=80"
        ],
        price: 8,
        description: "Juicy flame-grilled beef patty served with melted cheddar cheese, crisp lettuce, ripe tomatoes, and our secret house sauce in a toasted brioche bun.",
        ingredients: ["Prime Beef", "Cheddar Cheese", "Brioche Bun", "Lettuce", "Tomato", "Special Sauce"],
        rating: 4.8,
        reviews: [
            { user: "Hamza", comment: "Juicy and flavorful. The sauce is incredible!", rating: 5, date: "2024-03-05" }
        ],
        availability: true,
        category: "burger"
    },
    {
        id: "3",
        name: "Pasta Carbonara",
        images: [
            "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800&q=80",
            "https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=800&q=80",
            "https://images.unsplash.com/photo-1626700051175-6518a4993f47?w=800&q=80"
        ],
        price: 15,
        description: "Classic Italian pasta dish made with eggs, hard cheese, cured pork, and black pepper. Creamy without the cream, just like in Rome.",
        ingredients: ["Spaghetti", "Eggs", "Pecorino Romano", "Guanciale", "Black Pepper"],
        rating: 4.7,
        reviews: [
            { user: "Zain", comment: "Proper carbonara! No cream in sight. Perfection.", rating: 5, date: "2024-03-02" }
        ],
        availability: true,
        category: "pasta"
    },
    {
        id: "4",
        name: "Chicken Burger",
        images: [
            "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&q=80",
            "https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?w=800&q=80",
            "https://images.unsplash.com/photo-1521305916504-4a1121188589?w=800&q=80"
        ],
        price: 7,
        description: "Crispy fried chicken breast with spicy mayo, pickles, and slaw. The ultimate comfort food burger.",
        ingredients: ["Chicken Breast", "Spicy Mayo", "Pickles", "Coleslaw", "Bun"],
        rating: 4.3,
        reviews: [],
        availability: true,
        category: "burger"
    },
    {
        id: "5",
        name: "Pepperoni Pizza",
        images: [
            "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80",
            "https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?w=800&q=80",
            "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80"
        ],
        price: 14,
        description: "Spicy pepperoni slices and melted mozzarella over our signature tomato sauce. A classic favorite for a reason.",
        ingredients: ["Pepperoni", "Mozzarella", "Tomato Sauce", "Dough"],
        rating: 4.9,
        reviews: [
            { user: "Amina", comment: "Generous pepperoni topping! Will order again.", rating: 5, date: "2024-03-04" }
        ],
        availability: true,
        category: "pizza"
    },
    {
        id: "6",
        name: "Pasta Bolognese",
        images: [
            "https://images.unsplash.com/photo-1598866594230-a7c12756260f?w=800&q=80",
            "https://images.unsplash.com/photo-1621510456681-23a02bb70f89?w=800&q=80"
        ],
        price: 13,
        description: "Hearty pasta with a rich, slow-cooked meat sauce and freshly grated parmesan.",
        ingredients: ["Tagliatelle", "Ground Beef", "Tomato", "Carrots", "Parmesan"],
        rating: 4.6,
        reviews: [],
        availability: true,
        category: "pasta"
    },
    {
        id: "7",
        name: "Chicken Wings",
        images: [
            "https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=800&q=80",
            "https://images.unsplash.com/photo-1567622646636-f487a7b1fb1b?w=800&q=80"
        ],
        price: 10,
        description: "Buffalo-style spicy chicken wings served with celery sticks and blue cheese dip.",
        ingredients: ["Chicken Wings", "Buffalo Sauce", "Butter", "Blue Cheese", "Celery"],
        rating: 4.4,
        reviews: [],
        availability: true,
        category: "sides"
    },
    {
        id: "8",
        name: "Tasty Burger",
        images: [
            "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80",
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80"
        ],
        price: 14,
        description: "A very tasty burger with extra cheese and a perfectly grilled patty.",
        ingredients: ["Beef Patty", "Cheese", "Lettuce", "Tomato", "Bun"],
        rating: 4.6,
        reviews: [],
        availability: true,
        category: "burger"
    },
    {
        id: "9",
        name: "Delicious Pasta",
        images: [
            "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80",
            "https://images.unsplash.com/photo-1621510456681-23a02bb70f89?w=800&q=80"
        ],
        price: 10,
        description: "Delicious pasta served in a rich tomato and basil sauce.",
        ingredients: ["Pasta", "Tomato Sauce", "Basil", "Olive Oil", "Garlic"],
        rating: 4.7,
        reviews: [],
        availability: true,
        category: "pasta"
    }
];

```

### client/src/utils/reservationFeeLogic.ts

```typescript
import { TableCategory } from '../stores/useReservationStore';

export interface CategoryInfo {
    id: TableCategory;
    name: string;
    seats: string;
    reservationFee: number;
    minGuests: number;
    maxGuests: number;
}

export const CATEGORIES: CategoryInfo[] = [
    {
        id: 'couple',
        name: 'Couple Seating',
        seats: '2',
        reservationFee: 5,
        minGuests: 1,
        maxGuests: 2
    },
    {
        id: 'friends',
        name: 'Friends Seating',
        seats: '4',
        reservationFee: 10,
        minGuests: 3,
        maxGuests: 4
    },
    {
        id: 'family',
        name: 'Family Seating',
        seats: '6–8',
        reservationFee: 15,
        minGuests: 5,
        maxGuests: 8
    }
];

export function getSuggestedCategory(guests: number): TableCategory {
    if (guests <= 2) return 'couple';
    if (guests <= 4) return 'friends';
    return 'family';
}

export function getReservationFee(category: TableCategory): number {
    const cat = CATEGORIES.find(c => c.id === category);
    return cat ? cat.reservationFee : 0;
}

```

### client/src/utils/reverseGeocode.ts

```typescript
/**
 * Reverse geocoding using Nominatim (OpenStreetMap)
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            {
                headers: {
                    'Accept-Language': 'en',
                    'User-Agent': 'Restaurant-Web-App-Delivery-System'
                }
            }
        );

        if (!response.ok) throw new Error('Failed to fetch address');

        const data = await response.json();
        return data.display_name || 'Unknown Location';
    } catch (error) {
        console.error('Reverse Geocoding Error:', error);
        return 'Could not determine address';
    }
}

```

### client/src/vite-env.d.ts

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_STRIPE_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

```

### client/tsconfig.app.json

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "types": [
      "vite/client",
      "node"
    ],
    "skipLibCheck": true,
    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    /* Paths */
    "baseUrl": ".",
    "paths": {
      "@/*": [
        "./src/*"
      ]
    },
    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": [
    "src"
  ]
}
```

### client/tsconfig.json

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}

```

### client/tsconfig.node.json

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["vite.config.ts"]
}

```

### client/vite.config.ts

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

```

### admin/package.json

```json
{
  "name": "restaurant-admin",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tanstack/react-query": "^5.95.2",
    "axios": "^1.13.6",
    "lucide-react": "^0.460.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-hot-toast": "^2.6.0",
    "react-router-dom": "^7.13.1",
    "recharts": "^2.8.0"
  },
  "devDependencies": {
    "@types/node": "^25.4.0",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^5.1.4",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.0.0",
    "vite": "^5.0.0"
  }
}

```

### admin/src/App.tsx

```typescript

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppContext } from './store/AppContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { ViewState } from './types';
import { Sidebar } from './layouts/Sidebar';
import { TopNav } from './layouts/TopNav';
import { DashboardView } from './pages/DashboardView';
import { OrdersView } from './pages/OrdersView';
import { ProductsView } from './pages/ProductsView';
import { AnalyticsView } from './pages/AnalyticsView';
import { ChefsView } from './pages/ChefsView';
import { CategoriesView } from './pages/CategoriesView';
import { BookingsView } from './pages/BookingsView';
import { BookingManagementView } from './pages/BookingManagementView';
import { CustomersView } from './pages/CustomersView';
import { ReviewsView } from './pages/ReviewsView';
import { GenericConstructionView } from './pages/PlaceholderViews';
import SignupPage from './pages/SignupPage';
import AccountPage from './pages/AccountPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import { Grid, CalendarDays, Users, Star, Settings } from 'lucide-react';
import LoginPage from './pages/LoginPage';
import { Toaster } from 'react-hot-toast';

// Dashboard Layout Component
const DashboardLayout = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on route change in mobile
  useEffect(() => {
    setSidebarOpen(false);
  }, [currentView]);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView />;
      case 'orders': return <OrdersView />;
      case 'products': return <ProductsView />;
      case 'analytics': return <AnalyticsView />;
      case 'chefs': return <ChefsView />;
      case 'categories': return <CategoriesView />;
      case 'bookings': return <BookingsView />;
      case 'booking-management': return <BookingManagementView />;
      case 'customers': return <CustomersView />;
      case 'reviews': return <ReviewsView />;
      case 'settings': return <GenericConstructionView title="Settings" icon={Settings} description="Configure restaurant hours, payment gateways, tax rates, and administrative roles." />;
      default: return <DashboardView />;
    }
  };

  return (
    <AppContext.Provider value={{ currentView, setCurrentView, isSidebarOpen, setSidebarOpen, theme: 'dark' }}>
      <div className="min-h-screen bg-[#0B0F19] text-slate-200 font-sans selection:bg-indigo-500/30 overflow-hidden flex">
        {/* Abstract Background Elements for SaaS Premium feel */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

        <Sidebar />

        <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 lg:ml-64">
          <TopNav />

          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar">
            <div className="max-w-7xl mx-auto">
              {renderView()}
            </div>
          </main>
        </div>
      </div>

      {/* Global Styles injected for custom scrollbar to maintain clean single file */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}} />
    </AppContext.Provider>
  );
};

export default function App() {
  return (
    <>
      <Toaster />
      <Router>
        <AuthProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <AccountPage />
                </ProtectedRoute>
              }
            />

            {/* Catch all - redirect to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </Router>
    </>
  );
}

```

### admin/src/components/Alert.tsx

```typescript
import React from 'react';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

interface AlertProps {
  type: 'error' | 'success' | 'info';
  title?: string;
  message: string;
  onClose?: () => void;
}

export const Alert: React.FC<AlertProps> = ({ type, title, message, onClose }) => {
  const baseClasses = 'p-4 rounded-lg border flex items-start gap-3';

  const typeStyles = {
    error: 'bg-red-500/10 border-red-500/20 text-red-400',
    success: 'bg-green-500/10 border-green-500/20 text-green-400',
    info: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
  };

  const icons = {
    error: <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />,
    success: <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />,
    info: <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />,
  };

  return (
    <div className={`${baseClasses} ${typeStyles[type]} animate-in fade-in slide-in-from-top duration-300`}>
      {icons[type]}
      <div className="flex-1">
        {title && <p className="font-semibold mb-1">{title}</p>}
        <p className="text-sm">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-2xl leading-none hover:opacity-70 transition-opacity ml-2"
        >
          ×
        </button>
      )}
    </div>
  );
};

interface ToastProps {
  message: string;
  type: 'error' | 'success' | 'info';
  duration?: number;
}

let toastQueue: React.ReactNode[] = [];

export const useToast = () => {
  const [toasts, setToasts] = React.useState<(ToastProps & { id: string })[]>([]);

  const addToast = (toast: ToastProps) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    if (toast.duration !== 0) {
      setTimeout(() => {
        removeToast(id);
      }, toast.duration || 3000);
    }

    return id;
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, addToast, removeToast };
};

```

### admin/src/components/CanAccess.tsx

```typescript
import React from 'react';
import { useAuth } from '../hooks/useAuth';

interface CanAccessProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user' | ('admin' | 'user')[];
  fallback?: React.ReactNode;
}

/**
 * CanAccess component to conditionally render UI elements based on user role
 */
export const CanAccess: React.FC<CanAccessProps> = ({ 
  children, 
  requiredRole = 'admin', 
  fallback = null 
}) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  if (roles.includes(user.role)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};

export default CanAccess;

```

### admin/src/components/Filters.tsx

```typescript
import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchFilterProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export const SearchFilter: React.FC<SearchFilterProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
}) => {
  return (
    <div className="relative flex-1">
      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all text-sm"
      />
      {value && (
        <button
          onClick={() => {
            onChange('');
            onClear?.();
          }}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
}

export const FilterSelect: React.FC<FilterSelectProps> = ({ label, value, onChange, options }) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-gray-400 uppercase">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
      >
        <option className='text-[#161B28] font-semibold ' value="">All</option>
        {options.map((opt) => (
          <option className='text-[#161B28] font-semibold ' key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

```

### admin/src/components/FormField.tsx

```typescript
import React from 'react';

interface FormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'number' | 'textarea' | 'select' | 'file' | 'date' | 'time';
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  options?: { label: string; value: string | number }[];
  rows?: number;
  min?: number;
  max?: number;
  accept?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required,
  error,
  options,
  rows = 4,
  min,
  max,
  accept,
}) => {
  return (
    <div className="mb-6">
      <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {type === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
        />
      ) : type === 'select' ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
        >
          <option value="">Select {label.toLowerCase()}</option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          min={min}
          max={max}
          accept={accept}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
        />
      )}

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  );
};

interface FormFieldsProps {
  fields: FormFieldProps[];
  values: Record<string, any>;
  errors?: Record<string, string>;
  onChange: (e: React.ChangeEvent<any>) => void;
}

export const FormFields: React.FC<FormFieldsProps> = ({ fields, values, errors = {}, onChange }) => {
  return (
    <>
      {fields.map((field) => (
        <FormField
          key={field.name}
          {...field}
          value={values[field.name] || ''}
          error={errors[field.name]}
          onChange={onChange}
        />
      ))}
    </>
  );
};

```

### admin/src/components/Modal.tsx

```typescript
import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  onSubmit?: (e: React.FormEvent) => void;
  submitLabel?: string;
  isLoading?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  onSubmit,
  submitLabel = 'Save',
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`bg-[#1A1F2C]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl ${sizeClasses[size]} w-full animate-in fade-in zoom-in duration-300`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content & Footer */}
        {onSubmit ? (
          <form onSubmit={onSubmit}>
            <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {children}
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-white/5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Saving...' : submitLabel}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {children}
            </div>
            {/* If there are footer buttons needed without onSubmit, they would go here, 
                but based on the original code, they were only shown if onSubmit existed */}
          </>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}} />
    </div>
  );
};

```

### admin/src/components/Pagination.tsx

```typescript
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemsPerPage?: number;
  totalItems?: number;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage = 10,
  totalItems,
}) => {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems || currentPage * itemsPerPage);

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
      <div className="text-xs text-gray-400">
        {totalItems ? (
          <>
            Showing <span className="font-semibold text-white">{startItem}</span> to{' '}
            <span className="font-semibold text-white">{endItem}</span> of{' '}
            <span className="font-semibold text-white">{totalItems}</span> items
          </>
        ) : (
          <span>Page {currentPage} of {totalPages}</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
            const isActive = page === currentPage;
            const isNear = Math.abs(page - currentPage) <= 1;
            const isEnd = page === 1 || page === totalPages;

            if (!isActive && !isNear && !isEnd) return null;

            if (page !== 1 && page - 1 !== currentPage && (page - 1 < currentPage || page > currentPage + 1)) {
              return (
                <span key={`ellipsis-${page}`} className="text-gray-400 px-2">
                  ...
                </span>
              );
            }

            return (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`px-3 py-1 rounded-lg transition-all text-sm ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

```

### admin/src/components/Table.tsx

```typescript
import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

interface TableProps<T extends { _id?: string; id?: string }> {
  columns: TableColumn<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  renderRowActions?: (row: T) => React.ReactNode;
  sortBy?: keyof T;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: keyof T) => void;
  isLoading?: boolean;
}

export function Table<T extends { _id?: string; id?: string }>({
  columns,
  data,
  onRowClick,
  renderRowActions,
  sortBy,
  sortOrder = 'asc',
  onSort,
  isLoading = false,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-white/5 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">No data found</p>
        <p className="text-sm mt-1">Try adjusting your filters or create a new entry</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/5 sticky top-0 bg-[#0B0F19]/80 backdrop-blur">
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className="px-6 py-4 text-left"
                style={{ width: col.width }}
              >
                <button
                  onClick={() => col.sortable && onSort?.(col.key)}
                  className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  {col.label}
                  {col.sortable && sortBy === col.key && (
                    sortOrder === 'asc' ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )
                  )}
                </button>
              </th>
            ))}
            {renderRowActions && <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={row._id || row.id || idx}
              onClick={() => onRowClick?.(row)}
              className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
            >
              {columns.map((col) => (
                <td key={String(col.key)} className="px-6 py-4" style={{ width: col.width }}>
                  <span className="text-sm text-gray-300">
                    {col.render ? col.render(row[col.key], row) : String(row[col.key] || '-')}
                  </span>
                </td>
              ))}
              {renderRowActions && (
                <td
                  className="px-6 py-4 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  {renderRowActions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

```

### admin/src/components/ui/Cards.tsx

```typescript
import React from 'react';

export const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-[#1A1F2C]/80 backdrop-blur-xl border border-white/5 rounded-2xl shadow-2xl ${className}`}>
    {children}
  </div>
);

export const GradientText: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <span className={`bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent ${className}`}>
    {children}
  </span>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    Pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    Preparing: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    Ready: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    Delivered: 'bg-green-500/10 text-green-500 border-green-500/20',
    Available: 'bg-green-500/10 text-green-500 border-green-500/20',
    'Out of Stock': 'bg-red-500/10 text-red-500 border-red-500/20',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status] || 'bg-gray-500/10 text-gray-400'}`}>
      {status}
    </span>
  );
};

```

### admin/src/components/ui/GlassCard.tsx

```typescript
export default function GlassCard(){return null}

```

### admin/src/components/ui/StatusDropdown.tsx

```typescript
import React, { useState } from 'react';
import { ChevronDown, Loader } from 'lucide-react';

interface StatusDropdownProps {
  currentStatus: string;
  orderId: string;
  onStatusChange: (newStatus: string) => Promise<void>;
  disabled?: boolean;
  isLoading?: boolean;
}

export const StatusDropdown: React.FC<StatusDropdownProps> = ({
  currentStatus,
  orderId,
  onStatusChange,
  disabled = false,
  isLoading: externalLoading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [internalLoading, setInternalLoading] = useState(false);

  const isLoading = externalLoading || internalLoading;

  const statuses = [
    { value: 'pending', label: 'Pending', color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20' },
    { value: 'preparing', label: 'Preparing', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    { value: 'ready', label: 'Ready', color: 'text-orange-500 bg-orange-500/10 border-orange-500/20' },
    { value: 'out_for_delivery', label: 'Out for Delivery', color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
    { value: 'delivered', label: 'Delivered', color: 'text-green-500 bg-green-500/10 border-green-500/20' },
    { value: 'cancelled', label: 'Cancelled', color: 'text-red-500 bg-red-500/10 border-red-500/20' },
  ];

  const getCurrentStatusInfo = () => {
    return statuses.find(s => s.value === currentStatus) || statuses[0];
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (newStatus === currentStatus) {
      setIsOpen(false);
      return;
    }

    setInternalLoading(true);
    try {
      await onStatusChange(newStatus);
      setIsOpen(false);
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setInternalLoading(false);
    }
  };

  const currentStatusInfo = getCurrentStatusInfo();

  return (
    <div className="relative">
      <button
        onClick={() => !isLoading && setIsOpen(!isOpen)}
        disabled={disabled || isLoading}
        className={`flex items-center justify-between w-full px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
          currentStatusInfo.color
        } ${isLoading ? 'opacity-75 cursor-not-allowed' : 'hover:opacity-80 cursor-pointer'}`}
      >
        <span className="flex items-center gap-2">
          {isLoading && <Loader className="w-3 h-3 animate-spin" />}
          {currentStatusInfo.label}
        </span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#1A1F2C] border border-white/10 rounded-lg shadow-xl z-10 overflow-hidden">
          {statuses.map(status => (
            <button
              key={status.value}
              onClick={() => handleStatusUpdate(status.value)}
              className={`w-full text-left px-3 py-2.5 text-xs font-medium transition-all hover:bg-white/5 ${
                status.value === currentStatus ? 'bg-white/10 ' : ''
              }${status.color}`}
            >
              {status.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

```

### admin/src/config/api.ts

```typescript
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';

const baseURL = import.meta.env.VITE_BASE_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true
});

// Request interceptor: Add access token to headers
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Handle token refresh and 401 responses
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers && token) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('currentUser');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const response = await axios.post(`${baseURL}/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);

        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
        window.location.href = '/';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;




```

### admin/src/context/AuthContext.tsx

```typescript
import React, { createContext, useState, useCallback, useEffect } from 'react';
import { authApiService } from '../services/authApi';
import { UserData } from '../types';

export interface AuthContextType {
    user: UserData | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<UserData>;
    signup: (name: string, email: string, password: string, phone?: string) => Promise<UserData>;
    verifyEmail: (email: string, otp: string) => Promise<void>;
    logout: () => Promise<void>;
    forgotPassword: (email: string) => Promise<void>;
    resetPassword: (email: string, otp: string, newPassword: string) => Promise<void>;
    googleLogin: (userData: { name: string; email: string; avatar?: string }) => Promise<UserData>;
    updateProfile: (updates: Partial<UserData>) => Promise<UserData>;
    updateAvatar: (file: File) => Promise<string>;
    fetchProfile: () => Promise<void>;
    clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<UserData | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch user profile from storage or backend
    const fetchProfile = useCallback(async () => {
        try {
            setIsLoading(true);
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) {
                const userData = JSON.parse(storedUser);
                setUser(userData);
                setIsAuthenticated(true);
            } else if (localStorage.getItem('accessToken')) {
                // Token exists but no stored user - fetch from backend
                const response = await authApiService.getProfile();
                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    setIsAuthenticated(true);
                }
            }
        } catch (err) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('currentUser');
            setUser(null);
            setIsAuthenticated(false);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Initialize auth state on mount
    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const clearError = useCallback(() => setError(null), []);

    const login = useCallback(
        async (email: string, password: string): Promise<UserData> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.login({ email, password });

                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    setIsAuthenticated(true);
                    return response.data.user;
                }
                throw new Error('No user data returned');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const signup = useCallback(
        async (name: string, email: string, password: string, phone?: string): Promise<UserData> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.register({ name, email, password, phone });

                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    setIsAuthenticated(true);
                    return response.data.user;
                }
                throw new Error('No user data returned');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Signup failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const verifyEmail = useCallback(
        async (email: string, otp: string): Promise<void> => {
            try {
                setError(null);
                setIsLoading(true);
                await authApiService.verifyEmail({ email, otp });
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Email verification failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const logout = useCallback(async (): Promise<void> => {
        try {
            setError(null);
            await authApiService.logout();
            setUser(null);
            setIsAuthenticated(false);
        } catch (err) {
            const errorMsg = (err as Error).message || 'Logout failed';
            setError(errorMsg);
            throw err;
        }
    }, []);

    const forgotPassword = useCallback(
        async (email: string): Promise<void> => {
            try {
                setError(null);
                setIsLoading(true);
                await authApiService.forgotPassword(email);
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Request failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const resetPassword = useCallback(
        async (email: string, otp: string, newPassword: string): Promise<void> => {
            try {
                setError(null);
                setIsLoading(true);
                await authApiService.resetPassword({ email, otp, newPassword });
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Password reset failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const googleLogin = useCallback(
        async (userData: { name: string; email: string; avatar?: string }): Promise<UserData> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.googleAuth(userData);

                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    setIsAuthenticated(true);
                    return response.data.user;
                }
                throw new Error('No user data returned');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Google login failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const updateProfile = useCallback(
        async (updates: Partial<UserData>): Promise<UserData> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.updateProfile(updates);

                if (response.data?.user) {
                    setUser(response.data.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                    return response.data.user;
                }
                throw new Error('No user data returned');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Update failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [],
    );

    const updateAvatar = useCallback(
        async (file: File): Promise<string> => {
            try {
                setError(null);
                setIsLoading(true);
                const response = await authApiService.updateAvatar(file);

                if (response.data?.user?.avatar && user) {
                    const avatarUrl = response.data.user.avatar;
                    const updatedUser = { ...user, avatar: avatarUrl };
                    setUser(updatedUser);
                    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
                    return avatarUrl;
                }
                throw new Error('Avatar update failed');
            } catch (err) {
                const errorMsg = (err as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Avatar upload failed';
                setError(errorMsg);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        [user],
    );

    const value: AuthContextType = {
        user,
        isAuthenticated,
        isLoading,
        error,
        login,
        signup,
        verifyEmail,
        logout,
        forgotPassword,
        resetPassword,
        googleLogin,
        updateProfile,
        updateAvatar,
        fetchProfile,
        clearError,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

```

### admin/src/hooks/booking/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingService } from '../../services/bookingService';
import { ITableBooking, BookingStatus, ApiResponse } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const BOOKING_QUERY_KEY = ['bookings'];

export const useBookingsQuery = (params?: Record<string, string | number>) => {
  return useQuery<ApiResponse<{ bookings: ITableBooking[]; total: number }>>({
    queryKey: [...BOOKING_QUERY_KEY, params],
    queryFn: () => bookingService.getAllBookings(params),
  });
};

export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BookingStatus }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await bookingService.updateBookingStatus({ id, status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY });
      toast.success('Booking status updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update booking status';
      toast.error(message);
    },
  });
};

export const useDeleteBooking = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return bookingService.deleteBooking(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY });
      toast.success('Booking deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete booking';
      toast.error(message);
    },
  });
};

```

### admin/src/hooks/category/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '../../services/categoryService';
import { ICategory } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const CATEGORY_QUERY_KEY = ['categories'];

export const useCategories = () => {
  return useQuery<ICategory[]>({
    queryKey: CATEGORY_QUERY_KEY,
    queryFn: () => categoryService.getAllCategories(),
    staleTime: 10 * 60 * 1000,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await categoryService.createCategory(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create category';
      toast.error(message);
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await categoryService.updateCategory(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update category';
      toast.error(message);
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return categoryService.deleteCategory(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEY });
      toast.success('Category deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete category';
      toast.error(message);
    },
  });
};

```

### admin/src/hooks/chef/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chefService } from '../../services/chefService';
import { IChef } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const CHEF_QUERY_KEY = ['chefs'];

export const useChefsQuery = () => {
  return useQuery<IChef[]>({
    queryKey: CHEF_QUERY_KEY,
    queryFn: () => chefService.getAllChefs(),
  });
};

export const useCreateChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await chefService.createChef(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create chef';
      toast.error(message);
    },
  });
};

export const useUpdateChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await chefService.updateChef(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update chef';
      toast.error(message);
    },
  });
};

export const useDeleteChef = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return chefService.deleteChef(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHEF_QUERY_KEY });
      toast.success('Chef deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete chef';
      toast.error(message);
    },
  });
};

```

### admin/src/hooks/dashboard/index.ts

```typescript
import { useQuery } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import { customerService } from '../../services/customerService';
import { menuService } from '../../services/menuService';
import { DashboardStats } from '../../types';

export const DASHBOARD_QUERY_KEY = ['dashboard'];

export const useDashboardStats = () => {
  return useQuery<DashboardStats>({
    queryKey: [...DASHBOARD_QUERY_KEY, 'summary'],
    queryFn: async () => {
      const [orderStats, usersResponse, menuItems] = await Promise.all([
        orderService.fetchOrderStats(),
        customerService.getAllCustomers({ limit: 1 }),
        menuService.getAllMenuItems(),
      ]);

      return {
        orderStats,
        userCount: usersResponse.data.total,
        menuCount: menuItems.length,
      };
    },
    staleTime: 5 * 60 * 1000,
  });
};

```

### admin/src/hooks/menu/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { menuService } from '../../services/menuService';
import { IMenuItem } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const MENU_QUERY_KEY = ['menu'];

export const useMenuQuery = (params?: Record<string, string>) => {
  return useQuery<IMenuItem[]>({
    queryKey: [...MENU_QUERY_KEY, params],
    queryFn: () => menuService.getAllMenuItems(params),
  });
};

export const useCreateMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await menuService.createMenuItem(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create menu item';
      toast.error(message);
    },
  });
};

export const useUpdateMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData | Partial<IMenuItem> }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await menuService.updateMenuItem({ id, data });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item updated successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update menu item';
      toast.error(message);
    },
  });
};

export const useDeleteMenuItem = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return menuService.deleteMenuItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      toast.success('Menu item deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete menu item';
      toast.error(message);
    },
  });
};

```

### admin/src/hooks/order/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import { Order } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const ORDER_QUERY_KEY = ['orders'];

export const useOrdersQuery = (params?: Record<string, string | number>) => {
  return useQuery<Order[]>({
    queryKey: [...ORDER_QUERY_KEY, params],
    queryFn: () => orderService.fetchAllOrders(params),
  });
};

export const useOrderStats = () => {
  return useQuery<any>({
    queryKey: [...ORDER_QUERY_KEY, 'stats'],
    queryFn: () => orderService.fetchOrderStats(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await orderService.updateOrderStatus(id, status);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEY });
      toast.success(`Order #${data.orderCode} status updated`);
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update order status';
      toast.error(message);
    },
  });
};

```

### admin/src/hooks/review/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewService } from '../../services/reviewService';
import { IReview } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const REVIEW_QUERY_KEY = ['reviews'];

export const useReviewsQuery = () => {
  return useQuery<IReview[]>({
    queryKey: REVIEW_QUERY_KEY,
    queryFn: () => reviewService.getAllReviews(),
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return reviewService.deleteReview(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEY });
      toast.success('Review deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete review';
      toast.error(message);
    },
  });
};

```

### admin/src/hooks/table/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tableService } from '../../services/tableService';
import { ITable } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const TABLE_QUERY_KEY = ['tables'];

export const useTablesWithStatus = (date: string) => {
  return useQuery<ITable[]>({
    queryKey: [...TABLE_QUERY_KEY, 'status', date],
    queryFn: () => tableService.getTablesWithStatus(date),
    refetchInterval: 3 * 60 * 1000,
  });
};

export const useCreateTable = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await tableService.createTable(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
      toast.success('Table created successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to create table';
      toast.error(message);
    },
  });
};

export const useSeedTables = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async () => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return tableService.seedTables();
    },
    onSuccess: (message) => {
      queryClient.invalidateQueries({ queryKey: TABLE_QUERY_KEY });
      toast.success(message || 'Tables seeded successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Seeding failed';
      toast.error(message);
    },
  });
};

```

### admin/src/hooks/useAuth.ts

```typescript
import { useContext } from 'react';
import { AuthContext, AuthContextType } from '../context/AuthContext';

/**
 * Custom hook to access authentication context
 * Usage: const { user, login, logout, isAuthenticated } = useAuth();
 */
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default useAuth;

```

### admin/src/hooks/user/index.ts

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../../services/customerService';
import { UserData as ICustomer, ApiResponse } from '../../types';
import { useAuth } from '../useAuth';
import toast from 'react-hot-toast';

export const USER_QUERY_KEY = ['users'];

export const useUsersQuery = (params?: Record<string, string | number>) => {
  return useQuery<ApiResponse<{ users: ICustomer[]; total: number }>>({
    queryKey: [...USER_QUERY_KEY, params],
    queryFn: () => customerService.getAllCustomers(params),
  });
};

export const useUpdateUserStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'Active' | 'Inactive' | 'Suspended' }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await customerService.updateCustomerStatus(id, status);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User status updated');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update status';
      toast.error(message);
    },
  });
};

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: 'user' | 'admin' }) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      const response = await customerService.updateUserRole(id, role);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User role updated');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to update role';
      toast.error(message);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (user?.role !== 'admin') throw new Error('Unauthorized: Admin access required');
      return customerService.deleteUser(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      toast.success('User deleted successfully');
    },
    onError: (error: Error | any) => {
      const message = error?.response?.data?.message || error.message || 'Failed to delete user';
      toast.error(message);
    },
  });
};

```

### admin/src/index.css

```css

@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: sans-serif;
}

```

### admin/src/layouts/Sidebar.tsx

```typescript
import React, { useContext } from 'react';
import {
  LayoutDashboard, ShoppingBag, Utensils, Grid, CalendarDays,
  ChefHat, Users, Star, TrendingUp, Settings,
  LogOut, X
} from 'lucide-react';
import { AppContext } from '../store/AppContext';
import { ViewState } from '../types';
import { GradientText } from '../components/ui/Cards';

export const Sidebar = () => {
  const { currentView, setCurrentView, isSidebarOpen, setSidebarOpen } = useContext(AppContext);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'products', label: 'Products', icon: Utensils },
    { id: 'categories', label: 'Categories', icon: Grid },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays },
    { id: 'chefs', label: 'Chefs', icon: ChefHat },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B0F19]/95 backdrop-blur-2xl border-r border-white/5 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
        {/* Logo Area */}
        <div className="h-20 flex items-center px-6 border-b border-white/5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mr-3 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Utensils className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Lumina<GradientText>Dine</GradientText></span>
          <button className="ml-auto lg:hidden text-gray-400" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
          <p className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Management</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setCurrentView(item.id as ViewState); setSidebarOpen(false); }}
                className={`w-full flex items-center px-3 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-white/10 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-indigo-400' : 'group-hover:text-indigo-400'}`} />
                <span className="font-medium">{item.label}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" />}
              </button>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <button
            onClick={() => setCurrentView('settings')}
            className={`w-full flex items-center px-3 py-3 rounded-xl transition-all ${currentView === 'settings' ? 'bg-white/10 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
          >
            <Settings className="w-5 h-5 mr-3" />
            <span className="font-medium">Settings</span>
          </button>
          <button className="w-full flex items-center px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

```

### admin/src/layouts/TopNav.tsx

```typescript
import React, { useContext, useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, LogOut, Settings, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../store/AppContext';
import { useAuth } from '../hooks/useAuth';

export const TopNav = () => {
  const { setSidebarOpen } = useContext(AppContext);
  const navigate = useNavigate();
  const { user, logout, isLoading } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      // Force logout even if API call fails
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('currentUser');
      navigate('/login');
    }
    setShowProfileMenu(false);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = user?.name || 'Admin User';
  const displayRole = user?.role === 'admin' ? '👑 Admin' : '👤 User';
  const displayAvatar = user?.avatar || `https://avatar.vercel.sh/${user?.email || 'admin'}`;

  return (
    <header className="h-20 sticky top-0 z-30 bg-[#0B0F19]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center">
        <button onClick={() => setSidebarOpen(true)} className="p-2 mr-4 rounded-lg bg-white/5 text-gray-400 hover:text-white lg:hidden">
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden md:flex items-center bg-[#1A1F2C] border border-white/10 rounded-full px-4 py-2 w-80 focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all">
          <Search className="w-4 h-4 text-gray-500 mr-3" />
          <input
            type="text"
            placeholder="Search orders, items..."
            className="bg-transparent border-none outline-none text-sm text-gray-200 w-full placeholder-gray-500"
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Restaurant Status */}
        <div className="hidden sm:flex items-center px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2" />
          <span className="text-xs font-medium text-green-400">Restaurant Open</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-full bg-[#1A1F2C] border border-white/5 text-gray-400 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.8)]" />
        </button>

        {/* Profile Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center pl-4 border-l border-white/10 hover:opacity-80 transition"
          >
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={displayName}
                className="w-9 h-9 rounded-full border-2 border-indigo-500/50 object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full border-2 border-indigo-500/50 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="ml-3 hidden md:block text-left">
              <p className="text-sm font-semibold text-gray-200">{displayName}</p>
              <p className="text-xs text-gray-500">{displayRole}</p>
            </div>
          </button>

          {/* Dropdown Menu */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-[#1A1F2C] border border-white/10 rounded-lg shadow-xl overflow-hidden z-50 animate-fadeIn">
              <div className="px-4 py-3 border-b border-white/10">
                <p className="text-sm font-semibold text-white">{displayName}</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>

              <a
                href="/account"
                className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-white/5 transition"
                onClick={() => setShowProfileMenu(false)}
              >
                <User className="w-4 h-4 mr-3" />
                Account Settings
              </a>

              <button
                onClick={handleLogout}
                disabled={isLoading}
                className="w-full flex items-center px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition border-t border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LogOut className="w-4 h-4 mr-3" />
                {isLoading ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </header>
  );
};

```

### admin/src/main.tsx

```typescript
import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster position="top-right" reverseOrder={false} />
    </QueryClientProvider>
  </React.StrictMode>
);

```

### admin/src/pages/AccountPage.tsx

```typescript
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Calendar, Camera, Edit2, Save, X, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { UserData, IAddress } from '../types';

const AccountPage: React.FC = () => {
    const navigate = useNavigate();
    const { user, updateProfile, updateAvatar, isLoading, error, clearError } = useAuth();

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<{ name: string; phone: string; address: Required<IAddress> }>({
        name: '',
        phone: '',
        address: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
        },
    });
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    // Initialize form data
    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                phone: user.phone || '',
                address: {
                    street: user.address?.street || '',
                    city: user.address?.city || '',
                    state: user.address?.state || '',
                    zipCode: user.address?.zipCode || '',
                },
            });
            setAvatarPreview(user.avatar?.url || '');
        }
    }, [user]);

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name.startsWith('address.')) {
            const field = name.split('.')[1];
            setFormData((prev) => ({
                ...prev,
                address: { ...prev.address, [field]: value },
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
        if (formErrors[name]) {
            setFormErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};

        if (!formData.name.trim()) {
            errors.name = 'Name is required';
        } else if (formData.name.trim().length < 2) {
            errors.name = 'Name must be at least 2 characters';
        }

        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            setSuccessMessage('');

            // Upload avatar if changed
            if (avatarFile) {
                await updateAvatar(avatarFile);
            }

            // Update profile
            const updateData: Partial<UserData> = {
                name: formData.name,
                phone: formData.phone,
            };
            
            if (formData.address.street || formData.address.city || formData.address.state || formData.address.zipCode) {
                updateData.address = {
                    street: formData.address.street,
                    city: formData.address.city,
                    state: formData.address.state,
                    zipCode: formData.address.zipCode,
                };
            }

            await updateProfile(updateData);

            setSuccessMessage('Profile updated successfully!');
            setIsEditing(false);
            setAvatarFile(null);
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            // Error handled by useAuth
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setAvatarFile(null);
        setFormErrors({});
        if (user) {
            setFormData({
                name: user.name || '',
                phone: user.phone || '',
                address: {
                street: user.address?.street || '',
                city: user.address?.city || '',
                state: user.address?.state || '',
                zipCode: user.address?.zipCode || '',
    },
});
            setAvatarPreview(user.avatar?.url || '');
        }
    };

    if (!user) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-4 md:p-8">
                <div className="max-w-2xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2 text-gray-400 hover:text-gray-200 transition-colors mb-6"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Dashboard
                        </button>
                        <h1 className="text-4xl font-bold text-white mb-2">Account Settings</h1>
                        <p className="text-gray-400">Manage your profile and personal information</p>
                    </div>

                    {/* Success message */}
                    {successMessage && (
                        <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex gap-3 animate-fadeIn">
                            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                            <p className="text-green-200 text-sm font-medium">{successMessage}</p>
                        </div>
                    )}

                    {/* Error message */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3 animate-fadeIn">
                            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-200 text-sm font-medium">{error}</p>
                        </div>
                    )}

                    {/* Main card */}
                    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl overflow-hidden">
                        <form onSubmit={handleSubmit}>
                            {/* Avatar section */}
                            <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-white/10 p-8">
                                <div className="flex flex-col sm:flex-row items-center gap-6">
                                    <div className="relative">
                                        {avatarPreview ? (
                                            <img
                                                src={avatarPreview}
                                                alt="Avatar"
                                                className="w-32 h-32 rounded-full border-4 border-blue-500 object-cover"
                                            />
                                        ) : (
                                            <div className="w-32 h-32 rounded-full border-4 border-blue-500 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                                <User className="w-16 h-16 text-white/80" />
                                            </div>
                                        )}
                                        {isEditing && (
                                            <label className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 cursor-pointer transition-colors shadow-lg">
                                                <Camera className="w-5 h-5" />
                                                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                                            </label>
                                        )}
                                    </div>
                                    <div className="text-center sm:text-left">
                                        <h2 className="text-2xl font-bold text-white mb-2">{user.name}</h2>
                                        <p className="text-gray-400 mb-1 flex items-center gap-2 justify-center sm:justify-start">
                                            <Mail className="w-4 h-4" />
                                            {user.email}
                                        </p>
                                        <div className="flex gap-2 justify-center sm:justify-start">
                                            <span className="px-3 py-1 bg-blue-500/30 border border-blue-500/50 text-blue-300 text-xs font-semibold rounded-full">
                                                {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                                            </span>
                                            <span
                                                className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                                                    user.status === 'Active'
                                                        ? 'bg-green-500/30 border-green-500/50 text-green-300'
                                                        : 'bg-red-500/30 border-red-500/50 text-red-300'
                                                }`}
                                            >
                                                {user.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Profile form */}
                            <div className="p-8 space-y-6">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-200 mb-2">Full Name</label>
                                    <div className="relative group">
                                        <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            } ${formErrors.name ? 'border-red-500/50 bg-red-500/5' : ''}`}
                                        />
                                    </div>
                                    {formErrors.name && <p className="text-red-400 text-sm mt-1">{formErrors.name}</p>}
                                </div>

                                {/* Email (read-only) */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                                        <input
                                            type="email"
                                            value={user.email}
                                            disabled
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-400 cursor-not-allowed opacity-75"
                                        />
                                    </div>
                                    <p className="text-gray-500 text-xs mt-1">Email cannot be changed</p>
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-200 mb-2">Phone Number</label>
                                    <div className="relative group">
                                        <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="+1 (555) 123-4567"
                                            className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />
                                    </div>
                                </div>

                                {/* Address section */}
                                <div className="border-t border-white/10 pt-6">
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                        <MapPin className="w-5 h-5 text-blue-400" />
                                        Address Information
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Street */}
                                        <input
                                            type="text"
                                            name="address.street"
                                            value={formData.address.street}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="Street Address"
                                            className={`col-span-full pl-4 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />

                                        {/* City */}
                                        <input
                                            type="text"
                                            name="address.city"
                                            value={formData.address.city}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="City"
                                            className={`px-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />

                                        {/* State */}
                                        <input
                                            type="text"
                                            name="address.state"
                                            value={formData.address.state}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="State"
                                            className={`px-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />

                                        {/* Zip Code */}
                                        <input
                                            type="text"
                                            name="address.zipCode"
                                            value={formData.address.zipCode}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="Zip Code"
                                            className={`px-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />
                                    </div>
                                </div>

                                {/* Account info  */}
                                <div className="border-t border-white/10 pt-6">
                                    <h3 className="text-lg font-semibold text-white mb-4">Account Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                                            <p className="text-gray-400 text-sm mb-1">Account Created</p>
                                            <p className="text-white font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                                            <p className="text-gray-400 text-sm mb-1">Last Updated</p>
                                            <p className="text-white font-medium">{new Date(user.updatedAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Action buttons */}
                                <div className="border-t border-white/10 pt-6 flex gap-4">
                                    {!isEditing ? (
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(true)}
                                            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                            Edit Profile
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="submit"
                                                disabled={isSubmitting || isLoading}
                                                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isSubmitting || isLoading ? (
                                                    <>
                                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save className="w-5 h-5" />
                                                        Save Changes
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleCancel}
                                                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-lg transition-all duration-200"
                                            >
                                                <X className="w-5 h-5" />
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </ProtectedRoute>
    );
};

export default AccountPage;

```

### admin/src/pages/AddProductModal.tsx

```typescript
import React, { useState, useEffect } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { useCreateMenuItem, useUpdateMenuItem } from '../hooks/menu';
import { useCategories } from '../hooks/category';
import { IMenuItem, ICategory } from '../types';
import { Alert } from '../components/Alert';

interface ProductFormData {
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isVegetarian: boolean;
  preparationTime: number;
  isAvailable: boolean;
  featured: boolean;
  spicy?: 'low' | 'medium' | 'high' | '';
}

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: IMenuItem | null;
}

const INITIAL_FORM_DATA: ProductFormData = {
  name: '',
  description: '',
  price: 0,
  category: '',
  image: '',
  isVegetarian: false,
  preparationTime: 15,
  isAvailable: true,
  featured: false,
  spicy: '',
};

export const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, product }) => {
  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM_DATA);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const { data: categories = [], isLoading: isLoadingCategories } = useCategories();
  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const isEdit = !!product;

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        category: typeof product.category === 'object' ? product.category._id : product.category,
        image: product.image.url,
        isVegetarian: product.isVegetarian || false,
        preparationTime: product.preparationTime || 15,
        isAvailable: product.isAvailable ?? true,
        featured: product.featured || false,
        spicy: product.spicy || '',
      });
      setImagePreview(product.image.url);
    } else {
      setFormData(INITIAL_FORM_DATA);
      setImagePreview('');
      setImageFile(null);
    }
  }, [product, isOpen]);

  useEffect(() => {
    if (!isEdit && categories.length > 0 && !formData.category) {
      setFormData(prev => ({ ...prev, category: categories[0]._id }));
    }
  }, [categories, isEdit]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('price', String(formData.price));
    submitData.append('category', formData.category);
    submitData.append('isVegetarian', String(formData.isVegetarian));
    submitData.append('preparationTime', String(formData.preparationTime));
    submitData.append('isAvailable', String(formData.isAvailable));
    submitData.append('featured', String(formData.featured));
    if (formData.spicy) submitData.append('spicy', formData.spicy);
    
    if (imageFile) {
      submitData.append('image', imageFile);
    }

    if (isEdit) {
      updateMutation.mutate({ id: product._id, data: submitData }, {
        onSuccess: () => onClose()
      });
    } else {
      if (!imageFile) {
        alert('Please upload an image');
        return;
      }
      createMutation.mutate(submitData, {
        onSuccess: () => onClose()
      });
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
        <GlassCard className="w-full h-full sm:h-auto max-w-2xl relative my-8 sm:my-0 border border-indigo-500/20">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar">
            <h2 className="text-xl font-bold text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
            
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-300">Product Image *</label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="flex items-center justify-center gap-3 p-6 border-2 border-dashed border-indigo-500/30 rounded-xl cursor-pointer hover:border-indigo-500/50 transition-colors bg-white/5"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
                  ) : (
                    <div className="flex flex-col items-center">
                      <Upload className="w-8 h-8 text-indigo-400 mb-2" />
                      <span className="text-sm text-gray-300">Click to upload image</span>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Margherita Pizza"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Price ($) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  disabled={isLoadingCategories}
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                >
                  <option value="" disabled>Select Category</option>
                  {categories.map((cat: ICategory) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Prep Time (min)</label>
                <input
                  type="number"
                  name="preparationTime"
                  value={formData.preparationTime}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-300">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={3}
                className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Spiciness</label>
                <select
                  name="spicy"
                  value={formData.spicy}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none"
                >
                  <option value="">None</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isVegetarian"
                  id="isVegetarian"
                  checked={formData.isVegetarian}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <label htmlFor="isVegetarian" className="text-sm text-gray-300 cursor-pointer">Vegetarian</label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isAvailable"
                  id="isAvailable"
                  checked={formData.isAvailable}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <label htmlFor="isAvailable" className="text-sm text-gray-300 cursor-pointer">Available</label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="featured"
                  id="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <label htmlFor="featured" className="text-sm text-gray-300 cursor-pointer">Featured</label>
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isEdit ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </form>
        </GlassCard>
      </div>
    </>
  );
};

```

### admin/src/pages/AnalyticsView.tsx

```typescript
import React from 'react';
import { GlassCard } from '../components/ui/Cards';
import { REVENUE_DATA } from '../utils/mockData';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';

export const AnalyticsView = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-2xl font-bold text-white">Advanced Analytics</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Bar Chart */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Weekly Revenue Breakdown</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_DATA} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                <RechartsTooltip cursor={{ fill: '#ffffff05' }} contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#ffffff10', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="revenue" fill="#818CF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Orders Line Chart */}
        <GlassCard className="p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Order Volume Trends</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={REVENUE_DATA} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#ffffff10', borderRadius: '8px', color: '#fff' }} />
                <Line type="monotone" dataKey="orders" stroke="#EC4899" strokeWidth={3} dot={{ fill: '#1A1F2C', stroke: '#EC4899', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

```

### admin/src/pages/BookingManagementView.tsx

```typescript
import React, { useState, useContext } from 'react';
import {
  Grid, Calendar, Clock, RefreshCw,
  Plus, LayoutGrid, List, ChevronLeft
} from 'lucide-react';
import { AppContext } from '../store/AppContext';
import { ITable, TableType, TableStatus } from '../types';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { Alert } from '../components/Alert';
import { useTablesWithStatus, useCreateTable, useSeedTables } from '../hooks/table';

export const BookingManagementView = () => {
  const { setCurrentView } = useContext(AppContext);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isModalOpen, setModalOpen] = useState(false);
  const [newTable, setNewTable] = useState<{ tableNumber: string; capacity: string; type: TableType }>({ tableNumber: '', capacity: '', type: 'couple' });

  const { data: tables = [], isLoading, error, refetch } = useTablesWithStatus(selectedDate);
  const createTableMutation = useCreateTable();
  const seedMutation = useSeedTables();

  const handleSeed = () => seedMutation.mutate();

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTableMutation.mutate({
      tableNumber: parseInt(newTable.tableNumber),
      capacity: parseInt(newTable.capacity),
      type: newTable.type,
      isActive: true
    }, {
      onSuccess: () => {
        setModalOpen(false);
        setNewTable({ tableNumber: '', capacity: '', type: 'couple' });
      }
    });
  };

  const getStatusColor = (status?: TableStatus) => {
    switch (status) {
      case 'available': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'booked': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'upcoming': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => setCurrentView('bookings')}
            className="flex items-center text-gray-400 hover:text-white transition-colors mb-2 text-sm"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Reservations
          </button>
          <h1 className="text-3xl font-bold text-white mb-2">Table Management</h1>
          <p className="text-gray-400">Live overview and management of restaurant floor</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-10 pr-4 py-2 bg-[#161B28] border border-white/5 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          <div className="flex bg-[#161B28] p-1 rounded-xl border border-white/5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => refetch()}
            className="p-2.5 bg-[#161B28] border border-white/5 rounded-xl text-gray-400 hover:text-white"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Table
          </button>
        </div>
      </div>

      {error && <Alert type="error" message={(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error.message || 'Failed to fetch tables'} />}

      {tables.length === 0 && !isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[#161B28]/50 rounded-3xl border border-dashed border-white/10">
          <LayoutGrid className="w-16 h-16 text-gray-600 mb-4" />
          <h3 className="text-xl font-medium text-white mb-2">No tables found</h3>
          <p className="text-gray-400 mb-6">Start by adding your first restaurant table or seed default ones.</p>
          <button
            onClick={handleSeed}
            disabled={seedMutation.isPending}
            className="px-6 py-2.5 bg-white text-black rounded-xl font-medium hover:bg-gray-200 transition-all disabled:opacity-50"
          >
            {seedMutation.isPending ? 'Seeding...' : 'Seed Sample Tables'}
          </button>
        </div>
      ) : (
        <div className={viewMode === 'grid'
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6"
          : "space-y-4"
        }>
          {tables.map((table: ITable) => {
            const hasBookings = table.bookings && table.bookings.length > 0;
            return (
              <div
                key={table._id}
                className={`group relative overflow-hidden bg-[#161B28]/80 backdrop-blur-xl border rounded-3xl p-6 hover:shadow-2xl transition-all duration-300 ${hasBookings ? 'border-rose-500/20 hover:border-rose-500/40' : 'border-white/5 hover:border-indigo-500/30'
                  }`}
              >
                {/* Status Indicator */}
                <div className="absolute top-4 right-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(table.status)}`}>
                    {table.status || 'available'}
                  </span>
                </div>

                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                    <LayoutGrid className="w-6 h-6" />
                  </div>
                </div>

                <div className="space-y-1 mb-6">
                  <h3 className="text-xl font-bold text-white">Table {table.tableNumber}</h3>
                  <p className="text-sm text-gray-400 capitalize">{table.type} • {table.capacity} Persons</p>
                </div>

                {hasBookings ? (
                  <div className="space-y-3 pt-4 border-t border-white/5">
                    {table.bookings?.map((b: { time: string; name: string }, idx: number) => (
                      <div key={idx} className="flex items-center justify-between group/booking">
                        <div className="flex items-center text-sm font-medium text-white">
                          <Clock className="w-3.5 h-3.5 text-rose-400 mr-2" /> {b.time}
                        </div>
                        <span className="text-xs text-gray-500 truncate max-w-[80px]">{b.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pt-4 border-t border-white/5">
                    <p className="text-sm text-emerald-400/60 font-medium">Ready for guests</p>
                  </div>
                )}

                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Table Modal Placeholder */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Table"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <FormField
            label="Table Number"
            name="tableNumber"
            placeholder="e.g. 15"
            value={newTable.tableNumber}
            onChange={(e) => setNewTable({ ...newTable, tableNumber: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Capacity"
              name="capacity"
              placeholder="e.g. 4"
              type="number"
              value={newTable.capacity}
              onChange={(e) => setNewTable({ ...newTable, capacity: e.target.value })}
              required
            />
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Type</label>
              <select
                value={newTable.type}
                onChange={(e) => setNewTable({ ...newTable, type: e.target.value as TableType })}
                className="w-full px-4 py-3 bg-[#0B0F19] border border-white/5 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value="couple">Couple</option>
                <option value="friends">Friends</option>
                <option value="family">Family</option>
                <option value="business">Business</option>
              </select>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2.5 text-gray-400 hover:text-white transition-all">Cancel</button>
            <button
              type="submit"
              disabled={createTableMutation.isPending}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all disabled:opacity-50"
            >
              {createTableMutation.isPending ? 'Creating...' : 'Create Table'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

```

### admin/src/pages/BookingsView.tsx

```typescript
import React, { useState } from 'react';
import { Calendar, Users, Clock, Trash2, CheckCircle, AlertCircle, Settings } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import { CanAccess } from '../components/CanAccess';
import { useBookingsQuery, useUpdateBookingStatus, useDeleteBooking } from '../hooks/booking';
import { ITableBooking, BookingStatus } from '../types';

export const BookingsView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [tableTypeFilter, setTableTypeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<ITableBooking | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { data: response, isLoading, error } = useBookingsQuery({
    search: searchQuery,
    status: statusFilter,
    tableType: tableTypeFilter,
    page: currentPage
  });

  const updateStatusMutation = useUpdateBookingStatus();
  const deleteMutation = useDeleteBooking();

  const bookings = response?.data?.bookings || [];
  const totalItems = response?.data?.total || 0;
  const itemsPerPage = 10;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handleStatusChange = (bookingId: string, newStatus: BookingStatus) => {
    updateStatusMutation.mutate({ id: bookingId, status: newStatus }, {
      onSuccess: () => {
        if (selectedBooking?._id === bookingId) {
          setSelectedBooking({ ...selectedBooking, status: newStatus });
        }
      }
    });
  };

  const handleDelete = async (bookingId: string) => {
    try {
      await deleteMutation.mutateAsync(bookingId);
    } catch (err) {
      // Error handled by mutation toast
    }
    // if (window.confirm('Are you sure you want to delete this booking?')) {
    //   deleteMutation.mutate(bookingId);
    // }
  };

  const getStatusColor = (status: BookingStatus) => {
    const colors = {
      pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      completed: 'bg-green-500/10 text-green-400 border-green-500/20',
      cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
    };
    return colors[status] || colors.pending;
  };

  const tableColumns: TableColumn<ITableBooking>[] = [
    { key: 'name', label: 'Customer Name', sortable: true },
    {
      key: 'email',
      label: 'Email',
      render: (value) => <span className="text-xs text-gray-400">{value}</span>,
      width: '180px',
    },
    { key: 'date', label: 'Date', render: (value) => new Date(value).toLocaleDateString() },
    { key: 'time', label: 'Time' },
    {
      key: 'guests',
      label: 'Guests',
      render: (value) => <span className="font-semibold text-indigo-400">{value} persons</span>,
    },
    {
      key: 'tableType',
      label: 'Table Type',
      render: (value) => (
        <span className="px-2 py-1 rounded text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 capitalize">
          {value}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value: BookingStatus) => (
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(value)}`}>
          {value.charAt(0).toUpperCase() + value.slice(1)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Table Reservations</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Manage customer table bookings and reservations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Bookings</p>
              <p className="text-2xl font-bold text-white mt-2">{totalItems}</p>
            </div>
            <Calendar className="w-8 h-8 text-indigo-400" />
          </div>
        </GlassCard>
        {/* Other stats cards could be kept but they might need separate queries or extra logic if paginated */}
      </div>

      {error && <Alert type="error" message={(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error.message || 'Failed to load bookings'} />}

      <div className="flex flex-col sm:flex-row gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name, email, or phone..."
          onClear={() => setSearchQuery('')}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'Pending', value: 'pending' },
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Completed', value: 'completed' },
            { label: 'Cancelled', value: 'cancelled' },
          ]}
        />
        <FilterSelect
          label="Table Type"
          value={tableTypeFilter}
          onChange={setTableTypeFilter}
          options={[
            { label: 'Couple', value: 'couple' },
            { label: 'Friends', value: 'friends' },
            { label: 'Family', value: 'family' },
            { label: 'Business', value: 'business' },
          ]}
        />
      </div>

      <GlassCard className="overflow-hidden">
        <Table<ITableBooking>
          columns={tableColumns}
          data={bookings}
          onRowClick={(booking) => {
            setSelectedBooking(booking);
            setIsDetailModalOpen(true);
          }}
          renderRowActions={(booking) => (
            <div className="flex gap-2">
              <CanAccess requiredRole="admin">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    booking._id && handleDelete(booking._id);
                  }}
                  disabled={deleteMutation.isPending}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                  title="Delete booking"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </CanAccess>
            </div>
          )}
          isLoading={isLoading}
        />
        {totalItems > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={totalItems}
          />
        )}
      </GlassCard>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Booking Details"
        size="lg"
      >
        {selectedBooking && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Customer Information</h3>
              <div className="grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <p className="text-xs text-gray-400">Name</p>
                  <p className="text-white font-semibold mt-1">{selectedBooking.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="text-white font-semibold mt-1 break-all text-sm">{selectedBooking.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Phone</p>
                  <p className="text-white font-semibold mt-1">{selectedBooking.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Number of Guests</p>
                  <p className="text-white font-semibold mt-1">{selectedBooking.guests} persons</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Reservation Details</h3>
              <div className="grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <p className="text-xs text-gray-400">Date</p>
                  <p className="text-white font-semibold mt-1">
                    {new Date(selectedBooking.date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Time</p>
                  <p className="text-white font-semibold mt-1">{selectedBooking.time}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Table Type</p>
                  <p className="text-white font-semibold mt-1 capitalize">{selectedBooking.tableType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Current Status</p>
                  <p className={`text-white font-semibold mt-1 capitalize px-2 py-1 rounded text-sm inline-block border ${getStatusColor(selectedBooking.status)}`}>
                    {selectedBooking.status}
                  </p>
                </div>
              </div>
            </div>

            {selectedBooking.specialRequest && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase">Special Request</h3>
                <p className="p-4 bg-white/5 rounded-lg border border-white/10 text-gray-300 text-sm">
                  {selectedBooking.specialRequest}
                </p>
              </div>
            )}

            <CanAccess requiredRole="admin">
              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white uppercase">Update Status</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(['pending', 'confirmed', 'completed', 'cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedBooking._id!, status)}
                      disabled={selectedBooking.status === status || updateStatusMutation.isPending}
                      className={`py-2 px-3 rounded-lg font-medium text-sm transition-all disabled:opacity-50 ${selectedBooking.status === status
                          ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'
                        }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </CanAccess>
          </div>
        )}
      </Modal>
    </div>
  );
};

```

### admin/src/pages/CategoriesView.tsx

```typescript
import React, { useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { SearchFilter } from '../components/Filters';
import { Alert } from '../components/Alert';
import { ICategory } from '../types';
import { CanAccess } from '../components/CanAccess';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/category';

export const CategoriesView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ICategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<Partial<ICategory>>({
    name: '',
    isActive: true,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  const { data: categories = [], isLoading, error } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const filteredCategories = categories.filter((cat: ICategory) =>
    cat.name?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Category name is required';
    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const submitData = new FormData();
    submitData.append('name', formData.name || '');
    submitData.append('isActive', String(formData.isActive ?? true));
    if (imageFile) submitData.append('image', imageFile);

    if (editingCategory?._id) {
      updateMutation.mutate({ id: editingCategory._id, data: submitData }, {
        onSuccess: () => handleModalClose()
      });
    } else {
      createMutation.mutate(submitData, {
        onSuccess: () => handleModalClose()
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      // Error handled by mutation toast
    }
    // if (window.confirm('Are you sure you want to delete this category?')) {
    // deleteMutation.mutate(id);
    // }
  };

  const handleEdit = (category: ICategory) => {
    setEditingCategory(category);
    setFormData(category);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ name: '', isActive: true });
    setImageFile(null);
    setEditingCategory(null);
    setFormErrors({});
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Category Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Organize your menu into categories
          </p>
        </div>
        <CanAccess requiredRole="admin">
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-lg shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Category
          </button>
        </CanAccess>
      </div>

      {error && <Alert type="error" message={(error as any)?.response?.data?.message || 'Failed to load categories'} />}

      <div className="flex gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search categories..."
          onClear={() => setSearchQuery('')}
        />
      </div>

      {filteredCategories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredCategories.map((category: ICategory) => (
            <GlassCard key={category._id} className="group overflow-hidden p-4">
              {category.image && (
                <div className="h-32 mb-4 rounded-lg overflow-hidden">
                  <img src={category.image.url} alt={category.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                </div>
              )}
              <h3 className="font-bold text-white mb-2 line-clamp-2">{category.name}</h3>
              <div className="mb-4">
                <span className={`inline-block text-xs px-2 py-1 rounded-full border ${category.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                  {category.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <CanAccess requiredRole="admin">
                <div className="flex gap-2 pt-4 border-t border-white/5">
                  <button onClick={() => handleEdit(category)} className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs text-indigo-400 hover:bg-indigo-500/10 rounded-lg">
                    <Edit className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => category._id && handleDelete(category._id)} disabled={deleteMutation.isPending} className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-lg disabled:opacity-50">
                    <Trash2 className="w-3 h-3" /> {deleteMutation.isPending ? '...' : 'Delete'}
                  </button>
                </div>
              </CanAccess>
            </GlassCard>
          ))}
        </div>
      ) : !isLoading && (
        <GlassCard className="p-12 text-center">
          <p className="text-gray-400">No categories found</p>
        </GlassCard>
      )}

      {isLoading && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <GlassCard key={i} className="h-48 animate-pulse bg-white/5"><div /></GlassCard>)}
      </div>}

      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
        size="md"
        onSubmit={handleSubmit}
        submitLabel={editingCategory ? 'Update Category' : 'Create Category'}
        isLoading={isSaving}
      >
        <div className="space-y-6">
          <FormField
            label="Category Name"
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Appetizers"
            required
            error={formErrors.name}
          />

          <FormField
            label="Category Image"
            name="image"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = (e.target as HTMLInputElement).files?.[0];
              if (file) setImageFile(file);
            }}
          />

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <label className="text-sm font-medium text-gray-300">Active Status</label>
            <input
              type="checkbox"
              checked={formData.isActive ?? true}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

```

### admin/src/pages/ChefsView.tsx

```typescript
import React, { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Loader, LayoutGrid, List, AlertCircle, ChefHat } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter } from '../components/Filters';
import { IChef } from '../types';
import { CanAccess } from '../components/CanAccess';
import { useAuth } from '../hooks/useAuth';
import { useChefsQuery, useCreateChef, useUpdateChef, useDeleteChef } from '../hooks/chef';

export const ChefsView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChef, setEditingChef] = useState<IChef | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const { data: chefs = [], isLoading, error, refetch } = useChefsQuery();
  const createMutation = useCreateChef();
  const updateMutation = useUpdateChef();
  const deleteMutation = useDeleteChef();

  const [formData, setFormData] = useState<Partial<IChef>>({
    name: '',
    role: '',
    specialty: '',
    experienceYears: 0,
    bio: '',
    quote: '',
    isActive: true,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  const filteredChefs = useMemo(() => {
    return chefs.filter(
      (chef: IChef) =>
        chef.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chef.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chef.specialty?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [searchQuery, chefs]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Chef name is required';
    if (!formData.role?.trim()) errors.role = 'Chef role is required';
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const submitFormData = new FormData();
    (Object.keys(formData) as Array<keyof Partial<IChef>>).forEach(key => {
      const value = formData[key];
      if (value !== undefined && value !== null) {
        submitFormData.append(key, String(value));
      }
    });

    if (imageFile) {
      submitFormData.append('image', imageFile);
    }

    try {
      if (editingChef?._id) {
        await updateMutation.mutateAsync({ id: editingChef._id, data: submitFormData });
      } else {
        await createMutation.mutateAsync(submitFormData);
      }
      handleModalClose();
    } catch (err) {
      // Error handled by mutation toast
    }
  };

  const handleDelete = async (id: string) => {

    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      // Error handled by mutation toast
    }

  };

  const handleEdit = (chef: IChef) => {
    setEditingChef(chef);
    setFormData({
      name: chef.name,
      role: chef.role,
      specialty: chef.specialty,
      experienceYears: chef.experienceYears,
      bio: chef.bio,
      quote: chef.quote,
      isActive: chef.isActive,
    });
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingChef(null);
    setFormData({
      name: '',
      role: '',
      specialty: '',
      experienceYears: 0,
      bio: '',
      quote: '',
      isActive: true,
    });
    setImageFile(null);
    setFormErrors({});
  };

  const { user } = useAuth();

  const tableColumns: TableColumn<IChef>[] = useMemo(() => {
    const cols: TableColumn<IChef>[] = [
      {
        key: 'name',
        label: 'Chef Info',
        render: (_, chef) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 overflow-hidden">
              {chef.image ? (
                <img src={chef.image.url} alt={chef.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-indigo-400">
                  <ChefHat className="w-5 h-5" />
                </div>
              )}
            </div>
            <div>
              <p className="font-bold text-white text-sm">{chef.name}</p>
              <p className="text-[10px] text-gray-400">{chef.role}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'specialty',
        label: 'Specialty',
        render: (v) => <span className="text-gray-300">{v || 'N/A'}</span>,
      },
      {
        key: 'experienceYears',
        label: 'Exp.',
        render: (v) => <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-xs font-bold">{v} Yrs</span>,
      },
      {
        key: 'isActive',
        label: 'Status',
        render: (v) => (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${v ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
            {v ? 'ACTIVE' : 'INACTIVE'}
          </span>
        ),
      },
    ];

    if (user?.role === 'admin') {
      cols.push({
        key: '_id',
        label: 'Actions',
        render: (_, chef) => (
          <div className="flex gap-2 justify-end">
            <button onClick={() => handleEdit(chef)} className="p-2 text-indigo-400 hover:bg-white/5 rounded-lg transition-colors">
              <Edit className="w-4 h-4" />
            </button>
            <button onClick={() => handleDelete(chef._id!)} className="p-2 text-red-400 hover:bg-white/5 rounded-lg transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ),
      });
    }

    return cols;
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium">Loading culinary team...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Culinary Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Showcase and manage your expert chef team
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 shadow-inner">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'table' ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <CanAccess requiredRole="admin">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Chef
            </button>
          </CanAccess>
        </div>
      </div>

      <div className="flex gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name, role, or specialty..."
          onClear={() => setSearchQuery('')}
        />
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm">Failed to load chefs. Click to retry.</p>
          <button onClick={() => refetch()} className="ml-auto text-xs font-bold underline">Retry</button>
        </div>
      )}

      {filteredChefs.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChefs.map((chef: IChef) => (
              <GlassCard key={chef._id} className="overflow-hidden group flex flex-col hover:border-white/20 transition-all">
                <div className="h-48 relative overflow-hidden bg-white/5">
                  {chef.image ? (
                    <img
                      src={chef.image.url}
                      alt={chef.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <ChefHat className="w-20 h-20 opacity-10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] to-transparent opacity-60" />
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest border ${chef.isActive ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-red-500 text-white border-red-400'}`}>
                      {chef.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="mb-4">
                    <h3 className="text-xl font-black text-white">{chef.name}</h3>
                    <p className="text-sm text-indigo-400 font-bold uppercase tracking-wider">{chef.role}</p>
                  </div>

                  <div className="flex gap-4 mb-4 text-xs font-bold text-gray-400">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-500 uppercase">Specialty</span>
                      <span className="text-white mt-1">{chef.specialty || 'General'}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-500 uppercase">Exp.</span>
                      <span className="text-white mt-1">{chef.experienceYears} Years</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 line-clamp-2 italic mb-6">"{chef.bio || 'No biography available.'}"</p>

                  <CanAccess requiredRole="admin">
                    <div className="flex gap-2 pt-4 border-t border-white/5 mt-auto">
                      <button
                        onClick={() => handleEdit(chef)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors border border-indigo-500/20"
                      >
                        <Edit className="w-3.5 h-3.5" /> EDIT
                      </button>
                      <button
                        onClick={() => handleDelete(chef._id!)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-red-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> DELETE
                      </button>
                    </div>
                  </CanAccess>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard className="overflow-hidden border-white/5">
            <Table columns={tableColumns} data={filteredChefs} isLoading={isLoading} />
          </GlassCard>
        )
      ) : (
        <GlassCard className="p-20 text-center flex flex-col items-center gap-4 opacity-50">
          <ChefHat className="w-16 h-16 text-gray-600" />
          <p className="text-xl font-bold text-white">No chefs found</p>
        </GlassCard>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={editingChef ? 'Update Chef Bio' : 'Recruit New Chef'}
        size="lg"
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Chef Name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Full name"
              required
              error={formErrors.name}
            />
            <FormField
              label="Professional Role"
              name="role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              placeholder="e.g. Executive Chef"
              required
              error={formErrors.role}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="specialty"
              name="specialty"
              value={formData.specialty}
              onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              placeholder="e.g. Italian, Desserts"
            />
            <FormField
              label="Experience (Years)"
              name="experienceYears"
              type="number"
              value={formData.experienceYears}
              onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value) })}
            />
          </div>

          <FormField
            label="Biography"
            name="bio"
            type="textarea"
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Tell us about their culinary journey..."
            rows={3}
          />

          <div>
            <label className="text-sm font-bold text-gray-400 mb-2 block uppercase tracking-wider">Chef Portrait</label>
            <div className="flex items-center gap-4">
              {editingChef?.image && !imageFile && (
                <img src={editingChef.image.url} className="w-16 h-16 rounded-lg object-cover border border-white/10" alt="Pre" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-gray-400 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-indigo-500 file:text-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-500 focus:ring-indigo-500"
            />
            <label htmlFor="isActive" className="text-sm font-bold text-white">Active Team Member</label>
          </div>
        </div>
      </Modal>
    </div>
  );
};

```

### admin/src/pages/CustomersView.tsx

```typescript
import React, { useState } from 'react';
import { Users, Mail, TrendingUp, Trash2, ShieldAlert } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import { CanAccess } from '../components/CanAccess';
import { useUsersQuery, useUpdateUserStatus, useUpdateUserRole, useDeleteUser } from '../hooks/user';
import { UserData as ICustomer } from '../types';

export const CustomersView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { data: response, isLoading, error } = useUsersQuery({
    search: searchQuery,
    status: statusFilter,
    page: currentPage,
    limit: 15
  });

  const updateStatusMutation = useUpdateUserStatus();
  const updateRoleMutation = useUpdateUserRole();
  const deleteMutation = useDeleteUser();

  const customers = response?.data?.users || (Array.isArray(response?.data) ? response.data : []);
  const totalItems = response?.data?.total || customers.length;
  const itemsPerPage = 15;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handleStatusChange = (id: string, status: ICustomer['status']) => {
    updateStatusMutation.mutate({ id, status }, {
      onSuccess: () => {
        if (selectedCustomer?._id === id) setSelectedCustomer({ ...selectedCustomer, status });
      }
    });
  };

  const handleRoleChange = (id: string, role: 'user' | 'admin') => {
    if (window.confirm(`Are you sure you want to change this user's role to ${role}?`)) {
      updateRoleMutation.mutate({ id, role }, {
        onSuccess: () => {
          if (selectedCustomer?._id === id) setSelectedCustomer({ ...selectedCustomer, role });
        }
      });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to PERMANENTLY delete this user account? This action cannot be undone.')) {
      deleteMutation.mutate(id, {
        onSuccess: () => setIsDetailModalOpen(false)
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      Active: 'bg-green-500/10 text-green-400 border-green-500/20',
      Inactive: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
      Suspended: 'bg-red-500/10 text-red-400 border-red-500/20',
    };
    return colors[status as keyof typeof colors] || colors.Inactive;
  };

  const tableColumns: TableColumn<ICustomer>[] = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-white">{value}</span>
          {row.role === 'admin' && <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />}
        </div>
      )
    },
    {
      key: 'email',
      label: 'Email',
      render: (value) => <span className="text-xs text-gray-400 break-all">{value}</span>,
      width: '200px',
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(value)}`}>
          {value}
        </span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (value) => (
        <span className={`text-xs capitalize ${value === 'admin' ? 'text-amber-400' : 'text-gray-400'}`}>
          {value}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Join Date',
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white">Customer Management</h1>
        <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          View and manage all registered users and roles
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Users</p>
              <p className="text-2xl font-bold text-white mt-2">{totalItems}</p>
            </div>
            <Users className="w-8 h-8 text-indigo-400" />
          </div>
        </GlassCard>
      </div>

      {error && <Alert type="error" message={(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error.message || 'Failed to load users'} />}

      <div className="flex flex-col sm:flex-row gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name, email, or ID..."
          onClear={() => setSearchQuery('')}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'Active', value: 'Active' },
            { label: 'Inactive', value: 'Inactive' },
            { label: 'Suspended', value: 'Suspended' },
          ]}
        />
      </div>

      <GlassCard className="overflow-hidden">
        <Table<ICustomer>
          columns={tableColumns}
          data={customers}
          onRowClick={(customer) => {
            setSelectedCustomer(customer);
            setIsDetailModalOpen(true);
          }}
          isLoading={isLoading}
        />
        {totalItems > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={totalItems}
          />
        )}
      </GlassCard>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="User Details"
        size="lg"
      >
        {selectedCustomer && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Personal Information</h3>
              <div className="grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <p className="text-xs text-gray-400">Name</p>
                  <p className="text-white font-semibold mt-1">{selectedCustomer.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="text-white font-semibold mt-1 text-sm break-all">{selectedCustomer.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Role</p>
                  <p className={`text-sm font-semibold mt-1 capitalize ${selectedCustomer.role === 'admin' ? 'text-amber-400' : 'text-indigo-400'}`}>
                    {selectedCustomer.role}
                  </p>
                </div>
              </div>
            </div>

            <CanAccess requiredRole="admin">
              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white uppercase">Manage Account</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <p className="text-xs text-gray-400">Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {(['Active', 'Inactive', 'Suspended'] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(selectedCustomer._id, status)}
                          disabled={selectedCustomer.status === status || updateStatusMutation.isPending}
                          className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                            selectedCustomer.status === status
                              ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                              : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                          } disabled:opacity-50`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs text-gray-400">Update Role</p>
                    <div className="flex gap-2">
                       <button
                          onClick={() => handleRoleChange(selectedCustomer._id, 'user')}
                          disabled={selectedCustomer.role === 'user' || updateRoleMutation.isPending}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium border transition-all ${
                            selectedCustomer.role === 'user' 
                              ? 'bg-indigo-500/30 text-indigo-300 border-indigo-500/50' 
                              : 'bg-white/5 text-gray-400 border-white/10'
                          } disabled:opacity-50`}
                        >
                          User
                        </button>
                        <button
                          onClick={() => handleRoleChange(selectedCustomer._id, 'admin')}
                          disabled={selectedCustomer.role === 'admin' || updateRoleMutation.isPending}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium border transition-all ${
                            selectedCustomer.role === 'admin' 
                              ? 'bg-amber-500/30 text-amber-300 border-amber-500/50' 
                              : 'bg-white/5 text-gray-400 border-white/10'
                          } disabled:opacity-50`}
                        >
                          Admin
                        </button>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5">
                  <button 
                    onClick={() => handleDelete(selectedCustomer._id)}
                    disabled={deleteMutation.isPending}
                    className="flex items-center text-red-400 hover:text-red-300 transition-colors text-xs font-semibold group"
                  >
                    <Trash2 className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                    Permanently Delete Account
                  </button>
                </div>
              </div>
            </CanAccess>
          </div>
        )}
      </Modal>
    </div>
  );
};

```

### admin/src/pages/DashboardView.tsx

```typescript
import React from 'react';
import {
  DollarSign, ShoppingBag, Users, Utensils,
  ArrowUpRight, ArrowDownRight, Plus, Clock, Loader
} from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { REVENUE_DATA } from '../utils/mockData';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';

import { CanAccess } from '../components/CanAccess';
import { useDashboardStats } from '../hooks/dashboard';
import { useOrdersQuery } from '../hooks/order';
import { Order } from '../types';

export const DashboardView = () => {
  const { data: statsData, isLoading: isStatsLoading } = useDashboardStats();
  const { data: orders = [], isLoading: isOrdersLoading } = useOrdersQuery({ limit: 5 });

  const stats = [
    { 
      label: 'Total Revenue', 
      value: `$${statsData?.orderStats?.totalRevenue?.toLocaleString() || '0.00'}`, 
      trend: '+12.5%', 
      isUp: true, 
      icon: DollarSign, 
      color: 'from-emerald-400 to-teal-500' 
    },
    { 
      label: 'Total Orders', 
      value: statsData?.orderStats?.totalOrders || '0', 
      trend: '+8.2%', 
      isUp: true, 
      icon: ShoppingBag, 
      color: 'from-indigo-400 to-purple-500' 
    },
    { 
      label: 'Active Customers', 
      value: statsData?.userCount || '0', 
      trend: '-2.4%', 
      isUp: false, 
      icon: Users, 
      color: 'from-pink-400 to-rose-500' 
    },
    { 
      label: 'Menu Items', 
      value: statsData?.menuCount || '0', 
      trend: '+4.1%', 
      isUp: true, 
      icon: Utensils, 
      color: 'from-amber-400 to-orange-500' 
    },
  ];

  if (isStatsLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium">Analyzing restaurant data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-gray-400 mt-1">Real-time performance and operational insights</p>
        </div>
        <CanAccess requiredRole="admin">
          <button className="hidden sm:flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all font-semibold">
            <Plus className="w-4 h-4 mr-2" /> New Order
          </button>
        </CanAccess>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <GlassCard key={i} className="p-6 relative overflow-hidden group">
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${stat.color} rounded-full opacity-5 blur-2xl group-hover:opacity-10 transition-opacity`} />
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                <h3 className="text-2xl font-black text-white mt-1">{stat.value}</h3>
              </div>
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg shadow-black/20`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex items-center text-xs">
              <span className={`flex items-center ${stat.isUp ? 'text-emerald-400' : 'text-rose-400'} font-bold`}>
                {stat.isUp ? <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-1" />}
                {stat.trend}
              </span>
              <span className="text-gray-500 ml-2 font-medium">vs last period</span>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2 p-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-bold text-white tracking-tight">Revenue Analytics</h2>
            <div className="flex gap-2">
              <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse mt-1.5" />
              <span className="text-xs text-indigo-400 font-bold uppercase tracking-widest">Live Feed</span>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={statsData?.orderStats?.revenueAnalytics || REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b80" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#64748b80" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#818CF8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-white tracking-tight">Latest Orders</h2>
            <button className="text-xs font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest transition-colors">View All</button>
          </div>
          <div className="space-y-4">
            {isOrdersLoading ? (
               [...Array(4)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-white/5 animate-pulse" />)
            ) : orders.slice(0, 5).map((order: Order) => (
              <div key={order._id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-all cursor-pointer group">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/20 transition-colors">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{order.user?.name || 'Guest User'}</p>
                    <p className="text-[10px] font-mono text-gray-500 mt-0.5">{order.orderCode} • {order.items.length} items</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-white">${order.totalAmount?.toFixed(2)}</p>
                  <div className="mt-1 transform scale-75 origin-right">
                    <StatusBadge status={order.orderStatus} />
                  </div>
                </div>
              </div>
            ))}
            {!isOrdersLoading && orders.length === 0 && (
              <div className="text-center py-10 opacity-20">
                <ShoppingBag className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm font-bold">No recent orders</p>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

```

### admin/src/pages/ForgotPasswordPage.tsx

```typescript
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const ForgotPasswordPage: React.FC = () => {
    const navigate = useNavigate();
    const { forgotPassword, isLoading, error, clearError } = useAuth();

    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [emailSent, setEmailSent] = useState(false);

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!email) {
            setErrorMsg('Please provide your email address');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setErrorMsg('Please enter a valid email');
            return;
        }

        try {
            setIsSubmitting(true);
            await forgotPassword(email);
            setSuccessMsg('Reset instructions have been sent to your email');
            setEmailSent(true);
            setTimeout(() => {
                navigate('/reset-password', { state: { email } });
            }, 2000);
        } catch (err) {
            setErrorMsg(error || 'Request failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animation: 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            </div>

            <div className="relative w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8">
                    <div className="relative z-10">
                        <div className="mb-4">
                            <Link
                                to="/login"
                                className="flex items-center gap-2 text-gray-400 hover:text-gray-200 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                Back to Login
                            </Link>
                        </div>

                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <Mail className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Forgot Password?</h1>
                            <p className="text-gray-300 text-sm">No worries. We'll send you reset instructions.</p>
                        </div>

                        {errorMsg && (
                            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-200 text-sm">{errorMsg}</p>
                            </div>
                        )}

                        {(successMsg || emailSent) && (
                            <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex gap-3">
                                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-green-200 text-sm font-medium">Check your email</p>
                                    <p className="text-green-200/80 text-xs mt-1">We've sent you instructions to reset your password</p>
                                </div>
                            </div>
                        )}

                        {!emailSent ? (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="your@email.com"
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 transition-all"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting || isLoading}
                                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isSubmitting || isLoading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                            Sending...
                                        </>
                                    ) : (
                                        'Send Reset Link'
                                    )}
                                </button>
                            </form>
                        ) : (
                            <div className="space-y-5">
                                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                                    <p className="text-blue-200 text-sm">
                                        Check your email at <strong>{email}</strong> for further instructions.
                                    </p>
                                </div>

                                <button
                                    onClick={() => navigate('/reset-password', { state: { email } })}
                                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200"
                                >
                                    Enter Reset Code
                                </button>
                            </div>
                        )}

                        <p className="text-center text-gray-400 text-sm mt-6">
                            Remember your password?{' '}
                            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;

```

### admin/src/pages/LoginPage.tsx

```typescript
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login, isLoading, error, clearError, isAuthenticated, user } = useAuth();

    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated && user?.role === 'admin') {
            navigate('/');
        }
        
    }, [isAuthenticated, user, navigate]);

    // Clear error message
    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const validateForm = (): boolean => {
        const errors: typeof formErrors = {};

        if (!formData.email) {
            errors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            errors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (formErrors[name as keyof typeof formErrors]) {
            setFormErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            const userData = await login(formData.email, formData.password);
            if (userData.role === 'admin') {
                navigate('/');
            } else {
                setFormErrors({ email: 'Only admin users can access this panel' });
            }
        } catch (err:any) {
            // Error is handled by useAuth hook
            console.error("Login API Error:", err.response?.data || err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleLogin = async () => {
        // This would typically open a Google OAuth flow
        // For now, showing placeholder
        console.log('Google login clicked');
        // Implement Google OAuth integration here
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animation: 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            </div>

            <div className="relative w-full max-w-md">
                {/* Glassmorphism container */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8 overflow-hidden">
                    {/* Decorative gradient border */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/0 to-purple-500/0 pointer-events-none rounded-2xl"></div>

                    <div className="relative z-10">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m0 0h6m-6-6H6m0 0H0m0 0v6" />
                                </svg>
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
                            <p className="text-gray-300 text-sm">Sign in to your admin dashboard</p>
                        </div>

                        {/* Error message */}
                        {(error || Object.keys(formErrors).length > 0) && (
                            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3 animate-fadeIn">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-red-200 text-sm font-medium">{error || 'Please check your input'}</p>
                                    {Object.values(formErrors).some(Boolean) && (
                                        <ul className="text-red-200 text-sm mt-2 space-y-1">
                                            {Object.entries(formErrors).map(
                                                ([key, value]) =>
                                                    value && <li key={key}>• {value}</li>,
                                            )}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Login form */}
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="your@email.com"
                                        className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                            formErrors.email ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                        }`}
                                    />
                                </div>
                            </div>

                            {/* Password input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••"
                                        className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                            formErrors.password ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            {/* Forgot password link */}
                            <div className="flex justify-end">
                                <Link
                                    to="/forgot-password"
                                    className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            {/* Submit button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmitting || isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        Signing in...
                                    </>
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/10"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-gray-400">Or continue with</span>
                            </div>
                        </div>

                        {/* Google login */}
                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            className="w-full py-3 px-4 border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-gray-200 font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path
                                    fill="currentColor"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Continue with Google
                        </button>

                        {/* Signup link */}
                        <p className="text-center text-gray-400 text-sm mt-6">
                            Don't have an account?{' '}
                            <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                                Sign up here
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Bottom decorative text */}
                <p className="text-center text-gray-500 text-xs mt-6">Admin Access Only • Secure Login</p>
            </div>

            {/* Add animation keyframes */}
            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default LoginPage;

```

### admin/src/pages/OrdersView.tsx

```typescript
import React, { useState, useMemo } from 'react';
import { ShoppingBag, Loader, AlertCircle } from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { StatusDropdown } from '../components/ui/StatusDropdown';
import { CanAccess } from '../components/CanAccess';
import { Order, OrderStatus } from '../types';
import { useOrdersQuery, useUpdateOrderStatus } from '../hooks/order';

export const OrdersView = () => {
  const [filter, setFilter] = useState('All');
  
  const { data: orders = [], isLoading, error, refetch } = useOrdersQuery();
  const updateStatusMutation = useUpdateOrderStatus();

  const filteredOrders = useMemo(() => {
    if (filter === 'All') return orders;
    return orders.filter((o: Order) => o.orderStatus === filter);
  }, [filter, orders]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateStatusMutation.mutateAsync({ id: orderId, status: newStatus });
    } catch (err) {
      // Error handled by mutation toast
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Orders Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Manage and track customer orders in real-time
          </p>
        </div>
        
        <div className="flex gap-2 bg-white/5 p-1 rounded-xl border border-white/10 overflow-x-auto max-w-full no-scrollbar">
          {['All', 'pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                filter === status 
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error?.message || 'Failed to load orders. Click to retry.'}</p>
          <button onClick={() => refetch()} className="ml-auto text-xs font-bold underline">Retry</button>
        </div>
      )}

      <GlassCard className="overflow-hidden border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-wider border-b border-white/10">
                <th className="p-4">Order ID</th>
                <th className="p-4 hidden sm:table-cell">Customer</th>
                <th className="p-4 hidden md:table-cell text-center">Date & Time</th>
                <th className="p-4 text-center">Items</th>
                <th className="p-4 hidden sm:table-cell text-right">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-white/5">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order: Order) => (
                  <tr key={order._id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4 font-mono text-indigo-400 font-semibold">{order.orderCode}</td>
                    <td className="p-4 hidden sm:table-cell">
                      <div className="flex flex-col">
                        <span className="text-white font-medium">{order.user?.name || 'Guest User'}</span>
                        <span className="text-[10px] text-gray-500">{order.user?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-400 hidden md:table-cell text-center">
                      {new Date(order.createdAt).toLocaleDateString()}
                      <span className="block text-[10px] opacity-60">
                         {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2 py-1 rounded bg-indigo-500/10 text-indigo-300 text-[10px] font-bold">
                        {order.items.length} ITM
                      </span>
                    </td>
                    <td className="p-4 font-bold text-white hidden sm:table-cell text-right">
                      <span className="text-gray-500 text-[10px] mr-1">$</span>
                      {order.totalAmount.toFixed(2)}
                    </td>
                    <td className="p-4">
                      <CanAccess requiredRole="admin" fallback={<StatusBadge status={order.orderStatus} />}>
                        <StatusDropdown
                          currentStatus={order.orderStatus}
                          orderId={order._id}
                          onStatusChange={(newStatus) => handleStatusChange(order._id, newStatus)}
                          isLoading={updateStatusMutation.isPending && updateStatusMutation.variables?.id === order._id}
                        />
                      </CanAccess>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-20 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-20">
                      <ShoppingBag className="w-16 h-16" />
                      <p className="text-xl font-bold">No orders found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

```

### admin/src/pages/PlaceholderViews.tsx

```typescript
import React from 'react';
import { GlassCard } from '../components/ui/Cards';

export const GenericConstructionView = ({ title, icon: Icon, description }: { title: string, icon: any, description: string }) => (
  <div className="h-[70vh] flex flex-col items-center justify-center animate-in fade-in zoom-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full" />
      <GlassCard className="p-8 relative text-center max-w-md w-full border border-indigo-500/20 shadow-[0_0_50px_rgba(99,102,241,0.1)]">
        <Icon className="w-16 h-16 text-indigo-400 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-white mb-2">{title} Module</h2>
        <p className="text-gray-400">{description}</p>
        <button className="mt-8 px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/5">
          Configure {title}
        </button>
      </GlassCard>
    </div>
  </div>
);

```

### admin/src/pages/ProductsView.tsx

```typescript
import React, { useState } from 'react';
import { Plus, Edit, Trash2, Star, Loader2 } from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { AddProductModal } from './AddProductModal';
import { useMenuQuery, useDeleteMenuItem } from '../hooks/menu';
import { IMenuItem } from '../types';
import { CanAccess } from '../components/CanAccess';
import { Alert } from '../components/Alert';
import toast from 'react-hot-toast';

const ProductSkeleton = () => (
  <GlassCard className="overflow-hidden animate-pulse">
    <div className="h-48 bg-white/5" />
    <div className="p-5 space-y-3">
      <div className="flex justify-between">
        <div className="h-6 w-1/2 bg-white/10 rounded" />
        <div className="h-6 w-1/4 bg-white/10 rounded" />
      </div>
      <div className="h-4 w-3/4 bg-white/5 rounded" />
      <div className="pt-4 border-t border-white/10 flex justify-between">
        <div className="h-4 w-1/4 bg-white/5 rounded" />
        <div className="h-4 w-1/4 bg-white/5 rounded" />
      </div>
    </div>
  </GlassCard>
);

export const ProductsView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<IMenuItem | null>(null);

  const { data: response, isLoading, error } = useMenuQuery();
  const deleteMutation = useDeleteMenuItem();

  const products = response || [];

  const handleDelete = async (id: string) => {
    console.log(id);
    // await deleteMutation.mutateAsync(id);
    try {
      await deleteMutation.mutateAsync(id);

    } catch (err) {
      // Error handled by mutation toast
    }
    // toast.success('Product deleted successfully');
    // if (window.confirm('Are you sure you want to delete this product?')) {
    //   deleteMutation.mutate(id);
    // }
  };

  const handleEdit = (product: IMenuItem) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Menu Products</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your restaurant offerings</p>
        </div>
        <CanAccess requiredRole="admin">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-lg shadow-lg transition-all"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Product
          </button>
        </CanAccess>
      </div>

      {error && (
        <Alert type="error" message={(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error.message || 'Failed to fetch products'} />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <ProductSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <p className="text-gray-400">No products found. Start by adding one!</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product: IMenuItem) => (
            <GlassCard key={product._id} className="overflow-hidden group flex flex-col">
              <div className="h-48 relative overflow-hidden">
                <img
                  src={product.image.url}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1F2C] to-transparent opacity-80" />
                <div className="absolute top-3 right-3">
                  <StatusBadge status={product.isAvailable ? 'Active' : 'Inactive'} />
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-white leading-tight">{product.name}</h3>
                  <span className="text-lg font-bold text-indigo-400">${product.price.toFixed(2)}</span>
                </div>
                <div className="flex items-center text-sm text-gray-400 mb-4">
                  <span className="bg-white/10 px-2 py-0.5 rounded text-xs">
                    {typeof product.category === 'object' ? product.category.name : 'Uncategorized'}
                  </span>
                  <span className="mx-2">•</span>
                  <Star className="w-3 h-3 text-yellow-500 mr-1 fill-yellow-500" /> {product.averageRating || 0}
                </div>

                <CanAccess requiredRole="admin">
                  <div className="mt-auto flex justify-between pt-4 border-t border-white/10">
                    <button
                      onClick={() => handleEdit(product)}
                      className="text-sm text-gray-400 hover:text-white flex items-center transition-colors"
                    >
                      <Edit className="w-4 h-4 mr-1" /> Edit
                    </button>
                    <button
                      onClick={() => product._id && handleDelete(product._id)}
                      disabled={deleteMutation.isPending}
                      className="text-sm text-gray-400 hover:text-rose-400 flex items-center transition-colors disabled:opacity-50"
                    >
                      {deleteMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4 mr-1" />
                      )}
                      Delete
                    </button>
                  </div>
                </CanAccess>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      <AddProductModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        product={editingProduct}
      />
    </div>
  );
};

```

### admin/src/pages/ResetPasswordPage.tsx

```typescript
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const ResetPasswordPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { resetPassword, isLoading, error, clearError } = useAuth();

    const [email, setEmail] = useState(location.state?.email || '');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const validateForm = (): boolean => {
        if (!email) {
            setErrorMsg('Email is required');
            return false;
        }
        if (!otp || otp.length !== 6) {
            setErrorMsg('Please enter a valid 6-digit OTP');
            return false;
        }
        if (!newPassword || newPassword.length < 6) {
            setErrorMsg('Password must be at least 6 characters');
            return false;
        }
        if (newPassword !== confirmPassword) {
            setErrorMsg('Passwords do not match');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            await resetPassword(email, otp, newPassword);
            setSuccessMsg('Password reset successfully! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setErrorMsg(error || 'Password reset failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animation: 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            </div>

            <div className="relative w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8">
                    <div className="relative z-10">
                        <div className="mb-4">
                            <Link
                                to="/login"
                                className="flex items-center gap-2 text-gray-400 hover:text-gray-200 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                Back to Login
                            </Link>
                        </div>

                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <Lock className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Reset Password</h1>
                            <p className="text-gray-300 text-sm">Create a strong new password for your account</p>
                        </div>

                        {errorMsg && (
                            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-200 text-sm">{errorMsg}</p>
                            </div>
                        )}

                        {successMsg && (
                            <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex gap-3">
                                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                                <p className="text-green-200 text-sm">{successMsg}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Reset Code (OTP)</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="000000"
                                    maxLength={6}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 text-center text-2xl tracking-widest font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">New Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••"
                                        className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showPassword ? (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M19.07 4.93L17.65 6.35C19.07 7.74 20.13 9.48 20.13 11.5C20.13 15.64 16.74 19 12.5 19C10.48 19 8.74 17.94 7.35 16.65L4.93 19.07C6.51 20.5 8.54 21.39 10.88 21.39C15.76 21.39 19.87 17.28 19.87 12.4C19.87 10.06 18.98 8.03 17.56 6.45L19.07 4.93M12 7C8.14 7 4.95 9.71 4.28 13.2L2.92 11.84C2.14 13.06 1.73 14.47 1.73 16C1.73 19.18 4.18 21.67 7.35 21.67C8.86 21.67 10.27 21.25 11.49 20.47L10.13 19.11C7.84 18.5 6.05 16.71 6.05 14.5C6.05 12.97 6.73 11.6 7.81 10.73L5.35 13.2C4.68 10.2 7.31 7.8 10.5 7.8C12.07 7.8 13.47 8.35 14.55 9.25L13.19 7.89C12.69 7.93 12.36 7.98 11.88 7.98L12 7Z" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Confirm Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••"
                                        className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showConfirmPassword ? (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M19.07 4.93L17.65 6.35C19.07 7.74 20.13 9.48 20.13 11.5C20.13 15.64 16.74 19 12.5 19C10.48 19 8.74 17.94 7.35 16.65L4.93 19.07C6.51 20.5 8.54 21.39 10.88 21.39C15.76 21.39 19.87 17.28 19.87 12.4C19.87 10.06 18.98 8.03 17.56 6.45L19.07 4.93M12 7C8.14 7 4.95 9.71 4.28 13.2L2.92 11.84C2.14 13.06 1.73 14.47 1.73 16C1.73 19.18 4.18 21.67 7.35 21.67C8.86 21.67 10.27 21.25 11.49 20.47L10.13 19.11C7.84 18.5 6.05 16.71 6.05 14.5C6.05 12.97 6.73 11.6 7.81 10.73L5.35 13.2C4.68 10.2 7.31 7.8 10.5 7.8C12.07 7.8 13.47 8.35 14.55 9.25L13.19 7.89C12.69 7.93 12.36 7.98 11.88 7.98L12 7Z" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                            >
                                {isSubmitting || isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        Resetting...
                                    </>
                                ) : (
                                    'Reset Password'
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;

```

### admin/src/pages/ReviewsView.tsx

```typescript
import React, { useState, useMemo } from 'react';
import { Star, Trash2, MessageSquare, Loader, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Pagination } from '../components/Pagination';
import { IReview, IMenuItem } from '../types';
import { CanAccess } from '../components/CanAccess';
import { useReviewsQuery, useDeleteReview } from '../hooks/review';

export const ReviewsView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReview, setSelectedReview] = useState<IReview | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const itemsPerPage = 8;

  const { data: reviews = [], isLoading, error, refetch } = useReviewsQuery();
  const deleteMutation = useDeleteReview();

  const filteredReviews = useMemo(() => {
    let filtered = reviews.filter((review: IReview) => {
      const userName = review.user.name?.toLowerCase() || '';
      const menuItemName = (review.menuItem as IMenuItem).name?.toLowerCase() || '';
      const reviewText = review.review?.toLowerCase() || '';
      const search = searchQuery.toLowerCase();
      
      return userName.includes(search) || menuItemName.includes(search) || reviewText.includes(search);
    });

    if (ratingFilter) {
      filtered = filtered.filter((r: IReview) => r.rating === parseInt(ratingFilter));
    }

    return filtered;
  }, [searchQuery, ratingFilter, reviews]);

  const paginatedReviews = useMemo(() => {
    return filteredReviews.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage,
    );
  }, [filteredReviews, currentPage]);

  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);

  const stats = useMemo(() => {
    if (reviews.length === 0) return { avg: '0.0', positive: 0, negative: 0 };
    const avg = (reviews.reduce((sum: number, r: IReview) => sum + r.rating, 0) / reviews.length).toFixed(1);
    const positive = reviews.filter((r: IReview) => r.rating >= 4).length;
    const negative = reviews.filter((r: IReview) => r.rating <= 2).length;
    return { avg, positive, negative };
  }, [reviews]);

  const handleDelete = async (reviewId: string) => {
    if (window.confirm('Delete this customer feedback permanently?')) {
      try {
        await deleteMutation.mutateAsync(reviewId);
        setIsDetailModalOpen(false);
      } catch (err) {
        // Error handled by mutation toast
      }
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${
              i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-700'
            }`}
          />
        ))}
      </div>
    );
  };

  const tableColumns: TableColumn<IReview>[] = [
    {
      key: 'user',
      label: 'Contributor',
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center overflow-hidden">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-[10px] font-black text-indigo-400">{user.name[0]}</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white leading-none">{user.name}</span>
            <span className="text-[10px] text-gray-500 mt-1">Verified Customer</span>
          </div>
        </div>
      ),
    },
    {
      key: 'rating',
      label: 'Impression',
      render: (v) => renderStars(v),
    },
    {
      key: 'review',
      label: 'Feedback',
      render: (v) => <span className="text-xs text-gray-400 line-clamp-1 italic">"{v}"</span>,
    },
    {
      key: '_id',
      label: 'Actions',
      render: (_, review) => (
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => {
              setSelectedReview(review);
              setIsDetailModalOpen(true);
            }}
            className="px-3 py-1 text-[10px] font-black tracking-widest bg-white/5 border border-white/10 text-white hover:bg-white/10 rounded-lg transition-all"
          >
            FOCUS
          </button>
          <CanAccess requiredRole="admin">
            <button
               onClick={() => handleDelete(review._id!)}
               className="p-1.5 text-red-400 hover:bg-white/5 rounded-lg transition-colors"
            >
               <Trash2 className="w-4 h-4" />
            </button>
          </CanAccess>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium tracking-widest uppercase text-xs">Processing Social Proof...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Customer Intelligence</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Monitor sentiment and moderate community feedback
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6 border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Global Reach</p>
              <p className="text-3xl font-black text-white mt-2">{reviews.length}</p>
              <p className="text-[10px] text-gray-400 mt-1">Total reviews captured</p>
            </div>
            <MessageSquare className="w-10 h-10 text-indigo-500/20" />
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Sentiment Score</p>
              <div className="flex items-baseline gap-2 mt-2">
                <p className="text-3xl font-black text-yellow-400">{stats.avg}</p>
                <p className="text-xs text-gray-400 font-bold">/ 5.0</p>
              </div>
              <div className="mt-2">{renderStars(Math.round(parseFloat(stats.avg)))}</div>
            </div>
            <Star className="w-10 h-10 text-yellow-500/20 fill-yellow-500/10" />
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-white/5 group bg-emerald-500/[0.02]">
           <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Brand Advocates</p>
              <p className="text-3xl font-black text-emerald-400 mt-2">{stats.positive}</p>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-emerald-500 font-bold">
                 <TrendingUp className="w-3 h-3" />
                 <span>High satisfaction rate</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Star className="w-6 h-6 text-emerald-400 fill-emerald-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-white/5 group bg-rose-500/[0.02]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Critics</p>
              <p className="text-3xl font-black text-rose-400 mt-2">{stats.negative}</p>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-rose-500 font-bold">
                 <TrendingDown className="w-3 h-3" />
                 <span>Action required</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-rose-400" />
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Intelligence search..."
          onClear={() => setSearchQuery('')}
        />
        <FilterSelect
          label="Impression"
          value={ratingFilter}
          onChange={setRatingFilter}
          options={[
            { label: '5 Stars ★★★★★', value: '5' },
            { label: '4 Stars ★★★★☆', value: '4' },
            { label: '3 Stars ★★★☆☆', value: '3' },
            { label: '2 Stars ★★☆☆☆', value: '2' },
            { label: '1 Star ★☆☆☆☆', value: '1' },
          ]}
        />
      </div>

      <GlassCard className="overflow-hidden border-white/5">
        <Table<IReview>
          columns={tableColumns}
          data={paginatedReviews}
          isLoading={isLoading}
        />
        {filteredReviews.length > itemsPerPage && (
          <div className="p-4 border-t border-white/5">
             <Pagination
               currentPage={currentPage}
               totalPages={totalPages}
               onPageChange={setCurrentPage}
               itemsPerPage={itemsPerPage}
               totalItems={filteredReviews.length}
             />
          </div>
        )}
      </GlassCard>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Feedback Analysis"
        size="lg"
      >
        {selectedReview && (
          <div className="space-y-8 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-4">
                 <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Contributor</h3>
                 <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <img src={selectedReview.user.avatar || 'https://via.placeholder.com/150'} className="w-20 h-20 rounded-2xl object-cover" alt="User" />
                    <div>
                       <p className="text-xl font-black text-white">{selectedReview.user.name}</p>
                       <p className="text-xs text-indigo-400 font-bold mt-1">Verified Experience</p>
                    </div>
                 </div>
               </div>

                <div className="space-y-4">
                  <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Experience Subject</h3>
                  <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                     <img src={(selectedReview.menuItem as IMenuItem).image || 'https://via.placeholder.com/150'} className="w-20 h-20 rounded-2xl object-cover" alt="Item" />
                     <div>
                        <p className="text-xl font-black text-white">{(selectedReview.menuItem as IMenuItem).name}</p>
                        <p className="text-xs text-gray-500 font-bold mt-1">Menu Asset</p>
                     </div>
                  </div>
                </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Sentiment & Text</h3>
              <div className="p-6 bg-white/[0.03] rounded-3xl border border-white/10 relative overflow-hidden">
                 <div className="flex items-center gap-3 mb-4">
                    {renderStars(selectedReview.rating)}
                    <span className="text-xs font-black text-white uppercase tracking-widest">{selectedReview.rating} / 5 SCORE</span>
                 </div>
                 <p className="text-gray-300 text-lg leading-relaxed italic font-medium">"{selectedReview.review}"</p>
              </div>
            </div>

            <CanAccess requiredRole="admin">
              <div className="pt-6 border-t border-white/5 flex gap-4">
                <button
                  onClick={() => handleDelete(selectedReview._id!)}
                  disabled={deleteMutation.isPending}
                  className="flex-1 px-6 py-3 bg-rose-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-all flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Burn Content
                </button>
              </div>
            </CanAccess>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-3 bg-white/5 rounded-xl text-center">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Captured At</p>
                  <p className="text-xs font-bold text-white mt-1">{new Date(selectedReview.createdAt!).toLocaleDateString()}</p>
               </div>
               <div className="p-3 bg-white/5 rounded-xl text-center">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Intelligence ID</p>
                  <p className="text-[10px] font-mono font-bold text-gray-400 mt-1">{selectedReview._id?.substring(0, 12)}</p>
               </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

```

### admin/src/pages/SignupPage.tsx

```typescript
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const SignupPage: React.FC = () => {
    const navigate = useNavigate();
    const { signup, isLoading, error, clearError, isAuthenticated } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);


    // Clear error message
    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    // Calculate password strength
    useEffect(() => {
        if (!formData.password) {
            setPasswordStrength(0);
            return;
        }

        let strength = 0;
        if (formData.password.length >= 6) strength += 1;
        if (formData.password.length >= 8) strength += 1;
        if (/[A-Z]/.test(formData.password)) strength += 1;
        if (/[0-9]/.test(formData.password)) strength += 1;
        if (/[!@#$%^&*]/.test(formData.password)) strength += 1;

        setPasswordStrength(strength);
    }, [formData.password]);

    const getPasswordStrengthText = () => {
        switch (passwordStrength) {
            case 0:
                return { text: 'Very Weak', color: 'text-red-500', bg: 'bg-red-500' };
            case 1:
                return { text: 'Weak', color: 'text-orange-500', bg: 'bg-orange-500' };
            case 2:
                return { text: 'Fair', color: 'text-yellow-500', bg: 'bg-yellow-500' };
            case 3:
                return { text: 'Good', color: 'text-lime-500', bg: 'bg-lime-500' };
            case 4:
            case 5:
                return { text: 'Strong', color: 'text-green-500', bg: 'bg-green-500' };
            default:
                return { text: 'Very Weak', color: 'text-red-500', bg: 'bg-red-500' };
        }
    };

    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};

        if (!formData.name.trim()) {
            errors.name = 'Name is required';
        } else if (formData.name.trim().length < 2) {
            errors.name = 'Name must be at least 2 characters';
        }

        if (!formData.email) {
            errors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            errors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }

        if (formData.password !== formData.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (formErrors[name]) {
            setFormErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            await signup(formData.name, formData.email, formData.password, formData.phone);
            navigate('/verify-email', { state: { email: formData.email } });
        } catch (err) {
            // Error is handled by useAuth hook
        } finally {
            setIsSubmitting(false);
        }
    };

    const strengthText = getPasswordStrengthText();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-8">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animation: 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            </div>

            <div className="relative w-full max-w-md">
                {/* Glassmorphism container */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8 overflow-hidden">
                    <div className="relative z-10">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <User className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
                            <p className="text-gray-300 text-sm">Join our restaurant admin platform</p>
                        </div>

                        {/* Error message */}
                        {(error || Object.keys(formErrors).length > 0) && (
                            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3 animate-fadeIn">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-red-200 text-sm font-medium">{error || 'Please check your input'}</p>
                                    {Object.keys(formErrors).length > 0 && (
                                        <ul className="text-red-200 text-sm mt-2 space-y-1">
                                            {Object.entries(formErrors).map(
                                                ([key, value]) =>
                                                    value && <li key={key}>• {value}</li>,
                                            )}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Signup form */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Name input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Full Name</label>
                                <div className="relative group">
                                    <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="John Doe"
                                        className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${formErrors.name ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                            }`}
                                    />
                                </div>
                            </div>

                            {/* Email input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="your@email.com"
                                        className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${formErrors.email ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                            }`}
                                    />
                                </div>
                            </div>

                            {/* Phone input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Phone Number (Optional)</label>
                                <div className="relative group">
                                    <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+1 (555) 123-4567"
                                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none transition-all placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10"
                                    />
                                </div>
                            </div>

                            {/* Password input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••"
                                        className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${formErrors.password ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                            }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {formData.password && (
                                    <div className="mt-2">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs text-gray-400">Password strength:</span>
                                            <span className={`text-xs font-semibold ${strengthText.color}`}>{strengthText.text}</span>
                                        </div>
                                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${strengthText.bg} transition-all duration-300`}
                                                style={{ width: `${(passwordStrength / 5) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Confirm Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="••••••"
                                        className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${formErrors.confirmPassword ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                            }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                                    <div className="mt-2 flex items-center gap-2 text-green-400 text-xs">
                                        <Check className="w-4 h-4" />
                                        Passwords match
                                    </div>
                                )}
                            </div>

                            {/* Submit button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                            >
                                {isSubmitting || isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        Creating Account...
                                    </>
                                ) : (
                                    'Create Account'
                                )}
                            </button>
                        </form>

                        {/* Login link */}
                        <p className="text-center text-gray-400 text-sm mt-6">
                            Already have an account?{' '}
                            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                                Sign in here
                            </Link>
                        </p>
                    </div>
                </div>

                <p className="text-center text-gray-500 text-xs mt-6">Secure Account Creation • Data Safety Guaranteed</p>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default SignupPage;

```

### admin/src/pages/UnauthorizedPage.tsx

```typescript
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';

const UnauthorizedPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
            </div>

            <div className="relative w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8">
                    <div className="relative z-10 text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                            <Lock className="w-8 h-8 text-white" />
                        </div>

                        <h1 className="text-4xl font-bold text-white mb-2">403</h1>
                        <p className="text-2xl font-semibold text-gray-200 mb-4">Access Denied</p>

                        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-6 flex gap-3">
                            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-200 text-sm">
                                You don't have permission to access this resource. Admin access is required.
                            </p>
                        </div>

                        <p className="text-gray-400 text-sm mb-6">
                            This admin dashboard is restricted to authorized administrators only. If you believe this is an error, please contact support.
                        </p>

                        <div className="space-y-3">
                            <button
                                onClick={() => navigate('/')}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50"
                            >
                                Go to Dashboard
                            </button>
                            <button
                                onClick={() => navigate('/login')}
                                className="w-full py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-lg transition-all duration-200"
                            >
                                Back to Login
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UnauthorizedPage;

```

### admin/src/pages/VerifyEmailPage.tsx

```typescript
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const VerifyEmailPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { verifyEmail, isLoading, error, clearError } = useAuth();

    const [email, setEmail] = useState(location.state?.email || '');
    const [otp, setOtp] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!email || !otp) {
            setErrorMsg('Please provide both email and OTP');
            return;
        }

        if (otp.length !== 6) {
            setErrorMsg('OTP must be 6 digits');
            return;
        }

        try {
            setIsSubmitting(true);
            await verifyEmail(email, otp);
            setSuccessMsg('Email verified successfully! Redirecting to dashboard...');
            setTimeout(() => navigate('/'), 2000);
        } catch (err) {
            setErrorMsg(error || 'Verification failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animation: 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            </div>

            <div className="relative w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8">
                    <div className="relative z-10">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <Mail className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Verify Email</h1>
                            <p className="text-gray-300 text-sm">Enter the OTP sent to your email</p>
                        </div>

                        {errorMsg && (
                            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-200 text-sm">{errorMsg}</p>
                            </div>
                        )}

                        {successMsg && (
                            <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex gap-3">
                                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                                <p className="text-green-200 text-sm">{successMsg}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">One-Time Password (OTP)</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="000000"
                                    maxLength={6}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 text-center text-2xl tracking-widest font-mono"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmitting || isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        Verifying...
                                    </>
                                ) : (
                                    'Verify Email'
                                )}
                            </button>
                        </form>

                        <p className="text-center text-gray-400 text-sm mt-6">
                            Didn't receive the code?{' '}
                            <button className="text-blue-400 hover:text-blue-300 font-semibold">Resend</button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmailPage;

```

### admin/src/routes/ProtectedRoute.tsx

```typescript
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredRole?: 'admin' | 'user' | ('admin' | 'user')[];
}

/**
 * ProtectedRoute component to guard authenticated routes
 * Redirects to login if user is not authenticated
 * Can optionally require specific role
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
    const { isAuthenticated, user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole) {
        const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
        if (user && !roles.includes(user.role)) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    return <>{children}</>;
};

export default ProtectedRoute;

```

### admin/src/services/authApi.ts

```typescript
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';
import { 
    LoginCredentials, 
    SignupCredentials, 
    UserData, 
    AuthResponse,
    ApiResponse,
    AuthResponseData
} from '../types';

export interface VerifyEmailPayload {
    email: string;
    otp: string;
}

export interface ResetPasswordPayload {
    email: string;
    otp: string;
    newPassword: string;
}

// Create axios instance
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const authApi: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Send cookies with requests
});

// Store for managing tokens
let tokens = {
    access: localStorage.getItem('accessToken') || '',
    refresh: localStorage.getItem('refreshToken') || '',
};

// Request interceptor - Attach access token to every request
authApi.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const accessToken = tokens.access || localStorage.getItem('accessToken');
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

// Response interceptor - Handle token refresh
// Response interceptor - Handle token refresh
let isRefreshing = false;
let failedQueue: Array<{ 
    resolve: (token: string | null) => void; 
    reject: (error: AxiosError | Error) => void 
}> = [];

const processQueue = (error: AxiosError | Error | null, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    isRefreshing = false;
    failedQueue = [];
};

authApi.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const config = error.config as InternalAxiosRequestConfig & { retry?: boolean };

        // Only retry once per request
        if (config.retry) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !config.retry) {
            if (isRefreshing) {
                // Queue requests while refresh is in progress
                return new Promise((resolve, reject) => {
                    failedQueue.push({
                        resolve: (token) => {
                            config.headers.Authorization = `Bearer ${token}`;
                            resolve(authApi(config));
                        },
                        reject,
                    });
                });
            }

            isRefreshing = true;
            config.retry = true;

            const refreshToken = tokens.refresh || localStorage.getItem('refreshToken');
            if (!refreshToken) {
                // No refresh token available - logout user
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('currentUser');
                window.location.href = '/login';
                return Promise.reject(error);
            }
            try {
                const response = await axios.post<ApiResponse<AuthResponseData>>(`${API_BASE_URL}/auth/refresh-token`, {
                    refreshToken,
                });

                const newAccessToken = response.data.data.accessToken;
                tokens.access = newAccessToken;
                localStorage.setItem('accessToken', newAccessToken);

                config.headers.Authorization = `Bearer ${newAccessToken}`;
                processQueue(null, newAccessToken);
                return authApi(config);
            } catch (err) {
                processQueue(err as Error, null);
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('currentUser');
                window.location.href = '/login';
                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    },
);

// Auth API functions
export const authApiService = {
    // Register new user
    register: async (credentials: SignupCredentials): Promise<AuthResponse> => {
        const response = await authApi.post('/auth/register', credentials);
        const resData = response.data;
        
        const accessToken = resData.data?.accessToken;
        const refreshToken = resData.data?.refreshToken;

        if (accessToken) {
            tokens.access = accessToken;
            localStorage.setItem('accessToken', accessToken);
        }
        if (refreshToken) {
            tokens.refresh = refreshToken;
            localStorage.setItem('refreshToken', refreshToken);
        }

        return resData;
    },

    // Verify email with OTP
    verifyEmail: async (payload: VerifyEmailPayload): Promise<ApiResponse<null>> => {
        const response = await authApi.post<ApiResponse<null>>('/auth/verify-email', payload);
        return response.data;
    },

    // Login user
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await authApi.post('/auth/login', credentials);
        const resData = response.data;

        const accessToken = resData.data?.accessToken;
        if (accessToken) {
            tokens.access = accessToken;
            localStorage.setItem('accessToken', accessToken);
        }

        return resData;
    },

    // Logout user
    logout: async (): Promise<ApiResponse<null>> => {
        try {
            const response = await authApi.post<ApiResponse<null>>('/auth/logout');
            tokens.access = '';
            tokens.refresh = '';
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('currentUser');
            return response.data;
        } catch (error) {
            // Clear tokens even if logout fails
            tokens.access = '';
            tokens.refresh = '';
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('currentUser');
            throw error;
        }
    },

    // Forgot password
    forgotPassword: async (email: string): Promise<ApiResponse<null>> => {
        const response = await authApi.post<ApiResponse<null>>('/auth/forgot-password', { email });
        return response.data;
    },

    // Reset password
    resetPassword: async (payload: ResetPasswordPayload): Promise<ApiResponse<null>> => {
        const response = await authApi.post<ApiResponse<null>>('/auth/reset-password', payload);
        return response.data;
    },

    // Google OAuth login
    googleAuth: async (userData: { name: string; email: string; avatar?: string }): Promise<AuthResponse> => {
        const response = await authApi.post('/auth/google', userData);
        const data = response.data;

        if (data.accessToken) {
            tokens.access = data.accessToken;
            localStorage.setItem('accessToken', data.accessToken);
        }

        return data;
    },

    // Get current user profile
    getProfile: async (): Promise<ApiResponse<{ user: UserData }>> => {
        const response = await authApi.get<ApiResponse<{ user: UserData }>>('/auth/me');
        return response.data;
    },

    // Update profile
    updateProfile: async (updates: Partial<UserData>): Promise<ApiResponse<{ user: UserData }>> => {
        const response = await authApi.patch<ApiResponse<{ user: UserData }>>('/auth/update-profile', updates);
        return response.data;
    },

    // Update avatar
    updateAvatar: async (file: File): Promise<ApiResponse<{ user: UserData }>> => {
        const formData = new FormData();
        formData.append('avatar', file);
        const response = await authApi.patch<ApiResponse<{ user: UserData }>>('/auth/update-avatar', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // Set tokens (for external use)
    setTokens: (accessToken: string, refreshToken?: string) => {
        tokens.access = accessToken;
        if (refreshToken) tokens.refresh = refreshToken;
        localStorage.setItem('accessToken', accessToken);
        if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    },

    // Get current access token
    getAccessToken: () => tokens.access || localStorage.getItem('accessToken'),

    // Clear all tokens
    clearTokens: () => {
        tokens.access = '';
        tokens.refresh = '';
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
    },
};

export default authApi;

```

### admin/src/services/bookingService.ts

```typescript
import api from '../config/api';
import { ApiResponse, ITableBooking, BookingStatus, TableType } from '../types';

const BOOKING_API = '/bookings';

export const bookingService = {
  // Get all bookings with optional filters/pagination
  getAllBookings: async (params?: Record<string, string | number>): Promise<ApiResponse<{ bookings: ITableBooking[]; total: number }>> => {
    const response = await api.get<ApiResponse<{ bookings: ITableBooking[]; total: number }>>(BOOKING_API, { params });
    return response.data;
  },

  // Update booking status
  updateBookingStatus: async ({ id, status }: { id: string; status: BookingStatus }): Promise<ApiResponse<ITableBooking>> => {
    const response = await api.patch<ApiResponse<ITableBooking>>(`${BOOKING_API}/${id}/status`, { status });
    return response.data;
  },

  // Delete booking
  deleteBooking: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${BOOKING_API}/${id}`);
    return response.data;
  },
  
  // Create booking
  createBooking: async (bookingData: Omit<ITableBooking, '_id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<ITableBooking>> => {
    const response = await api.post<ApiResponse<ITableBooking>>(BOOKING_API, bookingData);
    return response.data;
  },
};

```

### admin/src/services/categoryService.ts

```typescript
import api from '../config/api';
import { ApiResponse, ICategory } from '../types';

const CATEGORY_API = '/categories';

export const categoryService = {
  getAllCategories: async (): Promise<ICategory[]> => {
    const response = await api.get<ApiResponse<{ categories: ICategory[]; total: number }>>(CATEGORY_API);
    const data = response.data.data;
    return Array.isArray(data) ? (data as unknown as ICategory[]) : (data.categories || []);
  },

  // Get single category
  getCategory: async (id: string): Promise<ICategory> => {
    const response = await api.get<ApiResponse<ICategory>>(`${CATEGORY_API}/${id}`);
    return response.data.data;
  },

  // Create category
  createCategory: async (categoryData: FormData): Promise<ApiResponse<ICategory>> => {
    const response = await api.post<ApiResponse<ICategory>>(CATEGORY_API, categoryData);
    return response.data;
  },

  // Update category
  updateCategory: async (id: string, categoryData: FormData): Promise<ApiResponse<ICategory>> => {
    const response = await api.patch<ApiResponse<ICategory>>(`${CATEGORY_API}/${id}`, categoryData);
    return response.data;
  },

  // Delete category
  deleteCategory: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${CATEGORY_API}/${id}`);
    return response.data;
  },
};

```

### admin/src/services/chefService.ts

```typescript
import api from '../config/api';
import { ApiResponse, IChef } from '../types';

export interface ISignatureDish {
  name: string;
  description: string;
}

export interface ISocialLinks {
  instagram?: string;
  linkedin?: string;
  twitter?: string;
}

const CHEF_API = '/chefs';

export const chefService = {
  // Get all chefs
  getAllChefs: async (): Promise<IChef[]> => {
    const response = await api.get<ApiResponse<{ chefs: IChef[]; total: number }>>(CHEF_API);
    return response.data.data.chefs || [];
  },

  // Get single chef
  getChef: async (id: string): Promise<IChef> => {
    const response = await api.get<ApiResponse<IChef>>(`${CHEF_API}/${id}`);
    return response.data.data;
  },

  // Create chef
  createChef: async (chefData: FormData): Promise<ApiResponse<IChef>> => {
    const response = await api.post<ApiResponse<IChef>>(CHEF_API, chefData);
    return response.data;
  },

  // Update chef
  updateChef: async (id: string, chefData: FormData): Promise<ApiResponse<IChef>> => {
    const response = await api.patch<ApiResponse<IChef>>(`${CHEF_API}/${id}`, chefData);
    return response.data;
  },

  // Delete chef
  deleteChef: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${CHEF_API}/${id}`);
    return response.data;
  },
};

```

### admin/src/services/customerService.ts

```typescript
import api from '../config/api';
import { ApiResponse, UserData as ICustomer, IAddress } from '../types';

export interface ICustomerStats {
  totalOrders?: number;
  totalSpent?: number;
  lastOrderDate?: string;
}

const USER_API = '/users';

export const customerService = {
  // Get all users
  getAllCustomers: async (params?: Record<string, string | number>): Promise<ApiResponse<{ users: ICustomer[]; total: number }>> => {
    const response = await api.get<ApiResponse<{ users: ICustomer[]; total: number }>>(USER_API, { params });
    return response.data;
  },

  // Get single user
  getCustomer: async (id: string): Promise<ICustomer> => {
    const response = await api.get<ApiResponse<ICustomer>>(`${USER_API}/${id}`);
    return response.data.data;
  },

  // Update user status
  updateCustomerStatus: async (id: string, status: 'Active' | 'Inactive' | 'Suspended'): Promise<ApiResponse<ICustomer>> => {
    const response = await api.patch<ApiResponse<ICustomer>>(`${USER_API}/${id}/status`, { status });
    return response.data;
  },

  // Update user role
  updateUserRole: async (id: string, role: 'user' | 'admin'): Promise<ApiResponse<ICustomer>> => {
    const response = await api.patch<ApiResponse<ICustomer>>(`${USER_API}/${id}/role`, { role });
    return response.data;
  },

  // Delete user
  deleteUser: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${USER_API}/${id}`);
    return response.data;
  },

  // Search users
  searchCustomers: async (query: string): Promise<ICustomer[]> => {
    const response = await api.get<ApiResponse<ICustomer[]>>(`${USER_API}/search`, {
      params: { q: query },
    });
    return response.data.data;
  },
};

```

### admin/src/services/menuService.ts

```typescript
import api from '../config/api';
import { IMenuItem, ApiResponse } from '../types';

const MENU_API = '/menu';

export const menuService = {
  getAllMenuItems: async (params?: Record<string, string>): Promise<IMenuItem[]> => {
    const response = await api.get<ApiResponse<{ items: IMenuItem[]; total: number }>>(MENU_API, { params });
    const data = response.data.data;
    return Array.isArray(data) ? (data as unknown as IMenuItem[]) : (data.items || []);
  },

  // Get featured items
  getFeaturedItems: async (): Promise<IMenuItem[]> => {
    const response = await api.get<ApiResponse<{ items: IMenuItem[] }>>(`${MENU_API}/featured`);
    return response.data.data.items;
  },

  // Get single menu item
  getMenuItem: async (id: string): Promise<IMenuItem> => {
    const response = await api.get<ApiResponse<IMenuItem>>(`${MENU_API}/${id}`);
    return response.data.data;
  },

  // Create menu item
  createMenuItem: async (menuData: FormData): Promise<ApiResponse<IMenuItem>> => {
    const response = await api.post<ApiResponse<IMenuItem>>(MENU_API, menuData);
    return response.data;
  },

  // Update menu item
  updateMenuItem: async ({ id, data }: { id: string; data: FormData | Partial<IMenuItem> }): Promise<ApiResponse<IMenuItem>> => {
    const response = await api.patch<ApiResponse<IMenuItem>>(`${MENU_API}/${id}`, data);
    return response.data;
  },

  // Delete menu item
  deleteMenuItem: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${MENU_API}/${id}`);
    return response.data;
  },
};

```

### admin/src/services/orderService.ts

```typescript
import api from '../config/api';
import { Order, ApiResponse, OrderStats } from '../types';

const ORDER_API = '/orders';

export const orderService = {
  // Get all orders (admin only)
  fetchAllOrders: async (params?: Record<string, string | number>): Promise<Order[]> => {
    const response = await api.get<ApiResponse<{ orders: Order[]; total: number }>>(ORDER_API, { params });
    const data = response.data.data;
    return Array.isArray(data) ? (data as unknown as Order[]) : (data.orders || []);
  },

  // Get single order
  fetchOrder: async (orderId: string): Promise<Order> => {
    const response = await api.get<ApiResponse<Order>>(`${ORDER_API}/${orderId}`);
    return response.data.data;
  },

  // Update order status (admin only)
  updateOrderStatus: async (orderId: string, newStatus: string): Promise<ApiResponse<Order>> => {
    const response = await api.patch<ApiResponse<Order>>(`${ORDER_API}/${orderId}/status`, { orderStatus: newStatus });
    return response.data;
  },

  // Get order stats
  fetchOrderStats: async (): Promise<OrderStats> => {
    const response = await api.get<ApiResponse<OrderStats>>(`${ORDER_API}/stats`);
    return response.data.data;
  },
};

```

### admin/src/services/reviewService.ts

```typescript
import api from '../config/api';
import { ApiResponse, IReview } from '../types';

const REVIEW_API = '/reviews';

export const reviewService = {
  // Get reviews for a menu item
  getMenuItemReviews: async (menuId: string): Promise<IReview[]> => {
    const response = await api.get<ApiResponse<{ reviews: IReview[] }>>(`${REVIEW_API}/menu/${menuId}`);
    return response.data.data.reviews || [];
  },

  // Create review
  createReview: async (reviewData: Omit<IReview, '_id' | 'user' | 'menuItem' | 'createdAt' | 'updatedAt'> & { menuItem: string }): Promise<ApiResponse<IReview>> => {
    const response = await api.post<ApiResponse<IReview>>(REVIEW_API, reviewData);
    return response.data;
  },

  // Update review (admin moderation)
  updateReview: async (id: string, reviewData: { review: string; rating: number }): Promise<ApiResponse<IReview>> => {
    const response = await api.patch<ApiResponse<IReview>>(`${REVIEW_API}/${id}`, reviewData);
    return response.data;
  },

  // Delete review (admin moderation)
  deleteReview: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${REVIEW_API}/${id}`);
    return response.data;
  },

  // Get all reviews (for admin moderation)
  getAllReviews: async (): Promise<IReview[]> => {
    const response = await api.get<ApiResponse<{ reviews: IReview[] }>>(REVIEW_API);
    return response.data.data.reviews || [];
  },
};

```

### admin/src/services/tableService.ts

```typescript
import api from '../config/api';
import { ApiResponse, ITable, TableType, TableStatus } from '../types';

const TABLE_API = '/tables';

export const tableService = {
  // Get all tables
  getAllTables: async (): Promise<ITable[]> => {
    const response = await api.get<ApiResponse<ITable[]>>(TABLE_API);
    return response.data.data;
  },

  // Get tables with status for a specific date
  getTablesWithStatus: async (date: string): Promise<ITable[]> => {
    const response = await api.get<ApiResponse<ITable[]>>(`${TABLE_API}/status`, {
      params: { date }
    });
    return response.data.data;
  },

  // Create table
  createTable: async (tableData: Omit<ITable, '_id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<ITable>> => {
    const response = await api.post<ApiResponse<ITable>>(TABLE_API, tableData);
    return response.data;
  },

  // Update table
  updateTable: async (id: string, tableData: Partial<ITable>): Promise<ApiResponse<ITable>> => {
    const response = await api.patch<ApiResponse<ITable>>(`${TABLE_API}/${id}`, tableData);
    return response.data;
  },

  // Delete table
  deleteTable: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`${TABLE_API}/${id}`);
    return response.data;
  },

  // Seed tables
  seedTables: async (): Promise<string> => {
    const response = await api.post<ApiResponse<null>>(`${TABLE_API}/seed`);
    return response.data.message;
  }
};

```

### admin/src/store/AppContext.tsx

```typescript
import React, { createContext } from 'react';
import { AppContextType } from '../types';

export const AppContext = createContext<AppContextType>({} as AppContextType);

```

### admin/src/types/index.ts

```typescript

// Type definitions for the admin dashboard

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string>;
  stack?: string;
}

export type ViewState = 'dashboard' | 'orders' | 'products' | 'categories' | 'bookings' | 'booking-management' | 'chefs' | 'customers' | 'reviews' | 'analytics' | 'settings';

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed';
export type TableType = 'couple' | 'friends' | 'family' | 'business';
export type TableStatus = 'available' | 'booked' | 'upcoming';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface OrderItem {
  menuItem: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  orderCode: string;
  user?: {
    name: string;
    email: string;
  };
  items: OrderItem[];
  deliveryAddress: {
    street: string;
  };
  subTotal: number;
  tax: number;
  deliveryFee: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  revenueAnalytics: RevenueDataPoint[];
}

export interface DashboardStats {
  orderStats: OrderStats;
  userCount: number;
  menuCount: number;
}

export interface ICategory {
  _id: string;
  name: string;
  image?: {
    url: string;
    public_id: string;
  };
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IMenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: ICategory | string;
  image: {
    url: string;
    public_id: string;
  };
  isAvailable?: boolean;
  featured?: boolean;
  spicy?: 'low' | 'medium' | 'high' | '';
  isVegetarian?: boolean;
  preparationTime?: number;
  averageRating?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IChef {
  _id: string;
  name: string;
  role: string;
  specialty?: string;
  experienceYears?: number;
  bio?: string;
  quote?: string;
  image?: {
    url: string;
    public_id: string;
  };
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IReviewDetail {
  _id: string;
  name: string;
  avatar?: string;
}

export interface IReview {
  _id: string;
  review: string;
  rating: number;
  user: IReviewDetail;
  menuItem: string | IMenuItem;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppContextType {
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  theme: 'dark';
}

export interface RevenueDataPoint {
  name: string;
  revenue: number;
  orders: number;
}

export interface ITable {
  _id: string;
  tableNumber: number;
  capacity: number;
  type: TableType;
  isActive: boolean;
  status?: TableStatus;
  bookings?: Array<{ time: string; name: string }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface ITableBooking {
  _id?: string;
  user?: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  tableType: TableType;
  specialRequest?: string;
  status: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
}

// ==================== Auth Types ====================

export interface IAddress {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface UserData {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: {
    url: string;
    public_id: string;
  };
  phone?: string;
  address?: IAddress;
  status: 'Active' | 'Inactive' | 'Suspended';
  verify_email: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthResponseData {
  user: UserData;
  accessToken: string;
  refreshToken: string;
}

export type AuthResponse = ApiResponse<AuthResponseData>;


```

### admin/src/utils/mockData.ts

```typescript
import { Order, IMenuItem, IChef, RevenueDataPoint } from '../types';

export const MOCK_PRODUCTS: IMenuItem[] = [];

export const MOCK_CHEFS: IChef[] = [];

export const REVENUE_DATA: RevenueDataPoint[] = [
  { name: 'Mon', revenue: 4000, orders: 240 },
  { name: 'Tue', revenue: 3000, orders: 139 },
  { name: 'Wed', revenue: 5000, orders: 380 },
  { name: 'Thu', revenue: 2780, orders: 190 },
  { name: 'Fri', revenue: 6890, orders: 480 },
  { name: 'Sat', revenue: 8390, orders: 590 },
  { name: 'Sun', revenue: 7490, orders: 430 },
];

```

### admin/src/vite-env.d.ts

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

```

### admin/tailwind.config.js

```javascript

module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'glass': '#1A1F2C',
        'dark-bg': '#0B0F19',
      },
      backgroundColor: {
        'glass-dark': 'rgba(26, 31, 44, 0.8)',
      },
      backdropBlur: {
        'xl': '20px',
      },
    },
  },
  plugins: [],
}

```

### admin/tsconfig.json

```json

{
  "compilerOptions": {
    "target": "ESNext",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ESNext"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": false,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "types": ["vite/client", "node"]
  },
  "include": ["src"]
}

```

### admin/vite.config.ts

```typescript

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})

```

