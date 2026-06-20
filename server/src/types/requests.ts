import { Request } from 'express';
import { IUser } from '../models/User';
import { TokenPayload } from '../utils/generateToken';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * EXTENDED EXPRESS REQUEST TYPES
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * This file defines custom request types for better TypeScript support
 * throughout the application.
 * 
 * USAGE:
 * import { AuthenticatedRequest } from '../types/requests';
 * 
 * const myHandler = async (req: AuthenticatedRequest, res, next) => {
 *     req.user      // ✅ Strongly typed IUser
 *     req.scope     // ✅ { restaurantId, branchId }
 *     req.branchId  // ✅ string
 * }
 */

/**
 * Request with mandatory authentication
 * All authenticated routes should use this
 */
export interface AuthenticatedRequest extends Request {
    /** Authenticated user from JWT */
    user: IUser;

    /** Verified restaurant ID (tenant isolation) */
    restaurantId: string;

    /** Verified branch ID (multi-branch isolation) */
    branchId?: string;

    /** Convenience scope object for service layer */
    scope: {
        userId?: string;
        restaurantId?: string;
        branchId?: string;
        role?: string;
        permissions?: string[];
    };

    /** Original JWT token payload */
    tokenPayload?: TokenPayload;
}

/**
 * Request with optional authentication (guest access allowed)
 * Used for routes that support both guest and authenticated users
 */
export interface PartiallyAuthenticatedRequest extends Request {
    /** Authenticated user (if logged in) */
    user?: IUser;

    /** Verified restaurant ID (if user is authenticated) */
    restaurantId?: string;

    /** Verified branch ID (if user is authenticated and has branch) */
    branchId?: string;

    /** Convenience scope object (if authenticated) */
    scope?: {
        restaurantId?: string;
        branchId?: string;
    };

    /** Original JWT token payload (if authenticated) */
    tokenPayload?: TokenPayload;
}

/**
 * Request with admin role requirement
 */
export interface AdminRequest extends AuthenticatedRequest {
    user: IUser & { role: 'admin' };
}

/**
 * Request with manager role requirement
 */
export interface ManagerRequest extends AuthenticatedRequest {
    user: IUser & { role: 'manager' };
    branchId: string; // Managers always have a branch
}

/**
 * Request with staff role requirement (waiter, chef, kitchen, etc.)
 */
export interface StaffRequest extends AuthenticatedRequest {
    user: IUser & {
        role: 'waiter' | 'chef' | 'kitchen' | 'delivery' | 'user';
    };
}

/**
 * Helper function to assert request is authenticated
 * Useful for route handlers that conditionally check auth
 * 
 * USAGE:
 * if (!req.user) {
 *     return next(new AppError('Authentication required', 401));
 * }
 * assertAuthenticatedRequest(req);
 * // req is now typed as AuthenticatedRequest
 */
export function assertAuthenticatedRequest(
    req: any
): asserts req is AuthenticatedRequest {
    if (!req.user) {
        throw new Error('Request must be authenticated');
    }
    if (!req.restaurantId) {
        throw new Error('Request must have restaurantId');
    }
}

/**
 * Helper to assert admin role
 */
export function assertAdminRequest(req: any): asserts req is AdminRequest {
    assertAuthenticatedRequest(req);
    if (req.user.role !== 'admin') {
        throw new Error('Request must have admin role');
    }
}

/**
 * Helper to assert manager role
 */
export function assertManagerRequest(req: any): asserts req is ManagerRequest {
    assertAuthenticatedRequest(req);
    if (req.user.role !== 'manager') {
        throw new Error('Request must have manager role');
    }
    if (!req.branchId) {
        throw new Error('Manager request must have branchId');
    }
}
