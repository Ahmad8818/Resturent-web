// import { Request, Response, NextFunction } from 'express';
// import UserModel from '../models/User';
// import AppError from '../utils/AppError';
// import { verifyToken } from '../utils/generateToken';
// import { resolveBranchId } from '../utils/resolveBranchId';
// import RoleModel from '../modules/role/role.model';
// import BranchModel from '../models/Branch';
// /**
//  * Enterprise Authentication Middleware
//  * Verifies JWT, checks account status, and populates role permissions.
//  */
// const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
//     try {
//         // 1. Extract token
//         let token: string | undefined;

//         if (req.cookies?.accessToken) {
//             token = req.cookies.accessToken;
//         } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
//             token = req.headers.authorization.split(' ')[1];
//         }

//         if (!token) {
//             return next(new AppError('You are not logged in. Please log in to get access.', 401));
//         }

//         // 2. Verify token
//         const decoded = verifyToken(token);

//         // 3. Find user and populate Role to get permissions
//         const currentUser = await UserModel.findById(decoded.id)
//             .select('+password +permissions')
//             .populate({
//                 path: 'roleRef',
//                 model: RoleModel,
//                 select: 'permissions isActive'
//             });

//         if (!currentUser) {
//             return next(new AppError('The user belonging to this token no longer exists.', 401));
//         }

//         // 4. Check account status
//         if (currentUser.status !== 'Active') {
//             return next(new AppError('Your account has been suspended. Contact support.', 401));
//         }

//         // 5. Build effective permissions array
//         let effectivePermissions: string[] = [];
        
//         // Add direct user permissions
//         if (currentUser.permissions && Array.isArray(currentUser.permissions)) {
//             effectivePermissions = [...currentUser.permissions];
//         }
        
//         // Add role-based permissions if a valid active role is attached
//         if (currentUser.roleRef) {
//             const roleDoc = currentUser.roleRef as any;
//             if (roleDoc.isActive && roleDoc.permissions && Array.isArray(roleDoc.permissions)) {
//                 effectivePermissions = [...effectivePermissions, ...roleDoc.permissions];
//             }
//         }
        
//         // Attach effective permissions to the user object (temporarily modifying the Document type or assigning it)
//         currentUser.permissions = Array.from(new Set(effectivePermissions));

//         // 6. Attach to request
//         req.user = currentUser;
//         req.branchId = resolveBranchId(req);

        

//         next();
//     } catch (error: unknown) {
//         const err = error as Error;
//         if (err.name === 'JsonWebTokenError') {
//             return next(new AppError('Invalid token. Please log in again.', 401));
//         }
//         if (err.name === 'TokenExpiredError') {
//             return next(new AppError('Your token has expired. Please log in again.', 401));
//         }
//         next(error);
//     }
// };

// export default authMiddleware;



import { Request, Response, NextFunction } from 'express';
import UserModel from '../models/User';
import AppError from '../utils/AppError';
import { verifyToken } from '../utils/generateToken';
import { resolveBranchId } from '../utils/resolveBranchId';
import RoleModel from '../modules/role/role.model';
import StaffProfileModel from '../modules/staff/staff.model';

/**
 * Enterprise Authentication Middleware
 * Verifies JWT, checks account status, and populates role permissions.
 */
const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // 1. Extract token
        let token: string | undefined;
        if (req.cookies?.accessToken) {
            token = req.cookies.accessToken;
        } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) {
            return next(new AppError('You are not logged in. Please log in to get access.', 401));
        }
        // 2. Verify token
        const decoded = verifyToken(token);
        // 3. Find user and populate Role to get permissions
        const currentUser = await UserModel.findById(decoded.id)
            .select('+password +permissions')
            .populate({
                path: 'roleRef',
                model: RoleModel,
                select: 'permissions isActive'
            });
        if (!currentUser) {
            return next(new AppError('The user belonging to this token no longer exists.', 401));
        }
        // 4. Check account status
        if (currentUser.status !== 'Active') {
            return next(new AppError('Your account has been suspended. Contact support.', 401));
        }
        // 5. Build effective permissions array
        let effectivePermissions: string[] = [];
        
        // Add direct user permissions
        // if (currentUser.permissions && Array.isArray(currentUser.permissions)) {
        //     effectivePermissions = [...currentUser.permissions];
        // }
        
        // Add role-based permissions if a valid active role is attached
        // if (currentUser.roleRef) {
        //     const roleDoc = currentUser.roleRef as any;
        //     if (roleDoc.isActive && roleDoc.permissions && Array.isArray(roleDoc.permissions)) {
        //         effectivePermissions = [...effectivePermissions, ...roleDoc.permissions];
        //     }
        // }
        
        // Attach effective permissions to the user object (temporarily modifying the Document type or assigning it)
        // currentUser.permissions = Array.from(new Set(effectivePermissions));
        
        // 6. Resolve restaurantId (from JWT, User document, or StaffProfile)
        let restaurantId = currentUser.restaurantId?.toString() || decoded.restaurantId;
        
        // If still no restaurantId and user is not admin, try to get from StaffProfile
        if (!restaurantId && currentUser.role !== 'admin') {
            const staffProfile = await StaffProfileModel.findOne({ userId: currentUser._id })
                .select('restaurantId')
                .lean();
            if (staffProfile?.restaurantId) {
                restaurantId = staffProfile.restaurantId.toString();
                // Update user's restaurantId for future requests
                await UserModel.findByIdAndUpdate(currentUser._id, { restaurantId: staffProfile.restaurantId });
            }
        }
        
        // 7. Attach to request
        req.user = currentUser;
        req.restaurantId = restaurantId;
        req.branchId = resolveBranchId(req);
        
        // 8. Set scope object for authorization
        req.scope = {
            userId: currentUser._id.toString(),
            restaurantId: req.restaurantId,
            branchId: req.branchId,
            role: currentUser.role,
            // permissions: currentUser.permissions
        };
        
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
export default authMiddleware;