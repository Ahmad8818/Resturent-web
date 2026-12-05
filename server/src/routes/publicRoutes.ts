/**
 * PUBLIC CUSTOMER API ROUTES — /api/public/*
 *
 * These routes are intentionally unauthenticated.
 * They expose only the data a customer needs to browse, order, and book.
 * Admin CRUD operations are NEVER exposed here.
 *
 * Route Map:
 *   GET  /api/public/branches              — list all active branches
 *   GET  /api/public/branches/:id          — single branch details
 *   GET  /api/public/menu                  — menu (scoped by x-branch-id header or query)
 *   GET  /api/public/menu/featured         — featured items
 *   GET  /api/public/menu/deals            — deals items
 *   GET  /api/public/menu/:id              — single menu item detail
 *   GET  /api/public/categories            — category list
 *   GET  /api/public/bookings/available    — table availability check
 *   GET  /api/public/bookings/time-slots   — available time slots
 *   POST /api/public/bookings              — create table booking (guest or user)
 *   POST /api/public/orders                — place an order (guest or user)
 *   GET  /api/public/orders/:id/status     — poll order status (no auth)
 */

import { Router, Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import { ApiResponse } from '../utils/ApiResponse';
import BranchModel from '../models/Branch';
import { attachPublicStorefront } from '../middleware/publicStorefront';

// Menu/Product
import {
    getAllMenuItems,
    getMenuItem,
    getFeaturedItems,
    getDealsItems,
} from '../modules/product/product.controller';

// Categories
import { getAllCategories } from '../controllers/categoryController';

// Bookings
import {
    createBooking,
    getAvailableBookings,
    getTimeSlots,
} from '../controllers/bookingController';

// Orders
import { createOrder, getOrderStatus, validateCartItems, quoteOrder } from '../modules/order/order.controller';

import extractUser from '../middleware/extractUser';
import upload from '../middleware/multer';
import validate, { ValidationSource } from '../middleware/validate';
import validateReq from '../middleware/validateReq';

import {
    createBookingSchema,
    getAvailableSlotsSchema,
    getTimeSlotsSchema,
    idParamSchema,
} from '../schemas/additionalSchemas';

import { cartValidationSchema, createOrderSchema } from '../schemas/order.schema';

const router = Router();

const serializePublicBranch = (branch: any) => {
    const plainBranch = branch?.toObject ? branch.toObject() : branch;

    return {
        ...plainBranch,
        address: plainBranch?.location?.address || '',
        phone: plainBranch?.contact?.phone || '',
        openingHours: plainBranch?.operatingHours || [],
    };
};

router.post(
    '/orders',
    extractUser,
    upload.single('receipt'),
    attachPublicStorefront,
    validateReq(createOrderSchema),
    asyncHandler(createOrder),
);

router.use(attachPublicStorefront);
router.post('/orders/quote', validateReq(createOrderSchema.pick({ items:true, orderType:true, branchId:true })), quoteOrder);

// ─── PUBLIC BRANCH HANDLERS ──────────────────────────────────────────────────
// These are dedicated public handlers that do NOT require restaurant context.
// For single-restaurant SaaS: returns all active branches.
// For multi-restaurant: uses DEFAULT_RESTAURANT_ID from env as the tenant.

/**
 * GET /api/public/branches
 * Returns all active branches for the restaurant.
 * Uses DEFAULT_RESTAURANT_ID from env to scope to the correct restaurant.
 * If no env value, returns ALL active branches (permissive public mode).
 */

const getPublicBranches = asyncHandler(async (req, res) => {
    const restaurantId = req.scope?.restaurantId;
    if (!restaurantId) throw new AppError('Public restaurant context is required.', 400);
    const branches = await BranchModel
        .find({ restaurantId, isActive: true })
        .select('name description location contact operatingHours image totalCapacity isActive')
        .sort({ name: 1 });

    res.status(200).json(
        new ApiResponse(
            'Branches fetched successfully.',
            branches.map(serializePublicBranch)
        )
    );
});
/**
 * GET /api/public/branches/:id
 * Returns a single active branch by ID.
 */
const getPublicBranchById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const restaurantId = req.scope?.restaurantId;
    if (!restaurantId) throw new AppError('Public restaurant context is required.', 400);
    const branch = await BranchModel
        .findOne({ _id: id, restaurantId, isActive: true })
        .select('name description location contact operatingHours image totalCapacity isActive');

    if (!branch) {
        throw new AppError('Branch not found.', 404);
    }

    res.status(200).json(
        new ApiResponse('Branch fetched successfully.', serializePublicBranch(branch))
    );
});

// ─── BRANCHES ────────────────────────────────────────────────────────────────
/**
 * GET /api/public/branches
 * No authentication required — customers need this to select their branch.
 */
router.get('/branches', getPublicBranches);

/**
 * GET /api/public/branches/:id
 * Returns a single branch by its MongoDB ID.
 */
router.get(
    '/branches/:id',
    validate(idParamSchema, ValidationSource.PARAMS),
    getPublicBranchById,
);

// ─── MENU / PRODUCTS ─────────────────────────────────────────────────────────
/**
 * GET /api/public/menu
 * Returns menu items. Scoped by branch via:
 *   - Header:  x-branch-id
 *   - Query:   ?branchId=...
 * Supports pagination, category filter, search, price range, dietary flags.
 */
router.get(
    '/menu',
    asyncHandler(getAllMenuItems),
);

/**
 * GET /api/public/menu/featured
 * Returns featured/highlighted menu items.
 */
router.get('/menu/featured', asyncHandler(getFeaturedItems));

/**
 * GET /api/public/menu/deals
 * Returns items on deal/promotion.
 */
router.get('/menu/deals', asyncHandler(getDealsItems));

/**
 * GET /api/public/menu/:id
 * Returns a single menu item by ID.
 */
router.get(
    '/menu/:id',
    validate(idParamSchema, ValidationSource.PARAMS),
    asyncHandler(getMenuItem),
);

// ─── CATEGORIES ──────────────────────────────────────────────────────────────
/**
 * GET /api/public/categories
 * Returns all product categories (used to populate filter chips on menu page).
 */
router.get('/categories', asyncHandler(getAllCategories));

// ─── BOOKINGS ─────────────────────────────────────────────────────────────────
/**
 * GET /api/public/bookings/available
 * Checks table availability for a given date, time, and guest count.
 */
router.get(
    '/bookings/available',
    validate(getAvailableSlotsSchema, ValidationSource.QUERY),
    asyncHandler(getAvailableBookings),
);

/**
 * GET /api/public/bookings/time-slots
 * Returns available time slots for a given date and guest count.
 */
router.get(
    '/bookings/time-slots',
    validate(getTimeSlotsSchema, ValidationSource.QUERY),
    asyncHandler(getTimeSlots),
);

/**
 * POST /api/public/bookings
 * Creates a new table booking. Guest or authenticated user.
 * No auth required — guests should be able to book a table.
 */
router.post(
    '/bookings',
    extractUser,
    validate(createBookingSchema),
    asyncHandler(createBooking),
);

// ─── ORDERS ──────────────────────────────────────────────────────────────────
/**
 * POST /api/public/cart/validate
 * Validates customer cart additions against the selected branch's current stock/deals.
 */
router.post(
    '/cart/validate',
    validateReq(cartValidationSchema),
    asyncHandler(validateCartItems),
);

/**
 * POST /api/public/orders
 * Places a new order. Supports guest checkout (no account required).
 * extractUser: optionally attaches user if token present (authenticated orders)
 * attachBranch: resolves branchId from body/header
 * upload.single: handles optional bank transfer receipt image
 */


/**
 * GET /api/public/orders/:id/status
 * Polls the status of a specific order. Used by the order-tracking page.
 * No auth required so guests can track their orders.
 */
router.get('/orders/:id/status', extractUser, asyncHandler(getOrderStatus));

export default router;
