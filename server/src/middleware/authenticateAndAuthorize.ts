// import { Request, Response, NextFunction } from 'express';
// import UserModel from '../models/User';
// import BranchModel from '../models/Branch';
// import RestaurantModel from '../models/Restaurant';
// import AppError from '../utils/AppError';
// import { verifyToken, TokenPayload } from '../utils/generateToken';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * UNIFIED AUTHENTICATION & AUTHORIZATION MIDDLEWARE
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * This middleware replaces fragmented auth/scope/tenant/branch middleware.
//  * 
//  * RESPONSIBILITIES:
//  * 1. Extract and verify JWT token
//  * 2. Load user from database (with permissions if applicable)
//  * 3. Resolve restaurant context (tenant isolation)
//  * 4. Resolve branch context (multi-branch data isolation)
//  * 5. Attach standardized request context
//  * 6. Validate user permissions on the resource
//  * 
//  * OUTCOME:
//  * Every authenticated request will have:
//  * ├─ req.user: Complete user document
//  * ├─ req.restaurantId: Verified restaurant context
//  * ├─ req.branchId: Verified branch context (if applicable)
//  * ├─ req.tokenPayload: Original JWT payload
//  * └─ req.scope: {restaurantId, branchId} for service layer
//  * 
//  * SECURITY GUARANTEES:
//  * - Branch/Restaurant context from JWT (not trusted frontend headers)
//  * - Manager can only access assigned branch (if scope=branch)
//  * - Staff can only access their own resources
//  * - Admin can access all resources (but via explicit route permissions)
//  */

// declare global {
//     namespace Express {
//         interface Request {
//             user?: any;
//             restaurantId?: string;
//             branchId?: string;
//             scope?: {
//                 userId?: string;
//                 restaurantId?: string;
//                 branchId?: string;
//                 role?: string;
//                 permissions?: string[];
//             };
//             tokenPayload?: TokenPayload;
//         }
//     }
// }

// /**
//  * Main authentication & authorization middleware
//  * Should be used on all protected routes
//  */
// export const authenticateAndAuthorize = async (
//     req: Request,
//     _res: Response,
//     next: NextFunction
// ): Promise<void> => {
//     try {
//         // ─────────────────────────────────────────────────────────────────────
//         // STEP 1: Extract JWT Token
//         // ─────────────────────────────────────────────────────────────────────
//         let token: string | undefined;

//         if (req.cookies?.accessToken) {
//             token = req.cookies.accessToken;
//         } else if (req.headers.authorization?.startsWith('Bearer ')) {
//             token = req.headers.authorization.split(' ')[1];
//         }

//         if (!token) {
//             return next(
//                 new AppError('You are not logged in. Please log in to get access.', 401)
//             );
//         }

//         // ─────────────────────────────────────────────────────────────────────
//         // STEP 2: Verify JWT & Extract Claims
//         // ─────────────────────────────────────────────────────────────────────
//         let tokenPayload: TokenPayload;
//         try {
//             tokenPayload = verifyToken(token);
//         } catch (err: unknown) {
//             const error = err as Error;
//             if (error.name === 'JsonWebTokenError') {
//                 return next(new AppError('Invalid token. Please log in again.', 401));
//             }
//             if (error.name === 'TokenExpiredError') {
//                 return next(new AppError('Your token has expired. Please log in again.', 401));
//             }
//             throw err;
//         }

//         // ─────────────────────────────────────────────────────────────────────
//         // STEP 3: Load User from Database
//         // ─────────────────────────────────────────────────────────────────────
//         const user = await UserModel.findById(tokenPayload.id)
//             .select('+password +permissions')
//             .populate('roleRef', 'name permissions isActive');

//         if (!user) {
//             return next(
//                 new AppError('The user belonging to this token no longer exists.', 401)
//             );
//         }

//         if (user.status !== 'Active') {
//             return next(new AppError('Your account has been suspended. Contact support.', 401));
//         }

//         // ─────────────────────────────────────────────────────────────────────
//         // STEP 4: Resolve Restaurant Context (Tenant Isolation)
//         // ─────────────────────────────────────────────────────────────────────
//         let restaurantId: string | undefined;

//         // Priority: JWT payload > User's restaurantId
//         if (tokenPayload.restaurantId) {
//             restaurantId = tokenPayload.restaurantId;
//         } else if (user.restaurantId) {
//             restaurantId = user.restaurantId.toString();
//         } else if (user.role === 'admin') {
//             // Admins: Try to find their owned restaurant
//             const ownedRestaurant = await RestaurantModel.findOne({ owner: user._id });
//             if (ownedRestaurant) {
//                 restaurantId = ownedRestaurant._id.toString();
//             }
//         }

//         // For staff-level users, derive from branch
//         if (!restaurantId && user.branchId) {
//             try {
//                 const branch = await BranchModel.findById(user.branchId).select(
//                     'restaurantId'
//                 );
//                 if (branch?.restaurantId) {
//                     restaurantId = branch.restaurantId.toString();
//                 }
//             } catch (err) {
//                 // Silently fail if branch lookup fails
//             }
//         }

//         if (!restaurantId) {
//             return next(
//                 new AppError(
//                     'Restaurant context could not be determined. Contact support.',
//                     403
//                 )
//             );
//         }

//         // Validate restaurant is active
//         const restaurant = await RestaurantModel.findById(restaurantId).select(
//             'isActive'
//         );
//         if (!restaurant || !restaurant.isActive) {
//             return next(
//                 new AppError(
//                     'This restaurant account is suspended or does not exist.',
//                     403
//                 )
//             );
//         }

//         // ─────────────────────────────────────────────────────────────────────
//         // STEP 5: Resolve Branch Context
//         // ─────────────────────────────────────────────────────────────────────
//         let branchId: string | undefined;

//         // Priority: JWT payload > User's branchId > Header > Query
//         if (tokenPayload.branchId) {
//             branchId = tokenPayload.branchId;
//         } else if (user.branchId) {
//             branchId = user.branchId.toString();
//         } else {
//             // For admins, allow branch selection via header or query
//             branchId =
//                 (req.headers['x-branch-id'] as string) ||
//                 (req.query.branchId as string) ||
//                 undefined;
//         }

//         // If branch is specified, validate it belongs to the restaurant
//         if (branchId) {
//             try {
//                 const branch = await BranchModel.findOne({
//                     _id: branchId,
//                     restaurantId: restaurantId,
//                     isActive: true,
//                 });

//                 if (!branch) {
//                     return next(
//                         new AppError(
//                             'Invalid or inactive branch for this restaurant.',
//                             400
//                         )
//                     );
//                 }

//                 branchId = branch._id.toString();
//             } catch (err) {
//                 return next(new AppError('Failed to validate branch context.', 500));
//             }
//         }

//         // ─────────────────────────────────────────────────────────────────────
//         // STEP 6: Enforce Manager Branch Scope
//         // ─────────────────────────────────────────────────────────────────────
//         if (user.role === 'manager' && user.managerScope === 'branch') {
//             // Manager is branch-scoped: force their assigned branch
//             if (!user.branchId) {
//                 return next(
//                     new AppError('Branch-scoped manager has no branch assigned.', 403)
//                 );
//             }

//             const managerBranchId = user.branchId.toString();

//             // If branchId was different, ignore it and use manager's branch
//             if (branchId && branchId !== managerBranchId) {
//                 // Don't throw error, just silently enforce
//                 branchId = managerBranchId;
//             } else if (!branchId) {
//                 branchId = managerBranchId;
//             }
//         }

//         // ─────────────────────────────────────────────────────────────────────
//         // STEP 7: Merge Permissions (Direct + Role-Based)
//         // ─────────────────────────────────────────────────────────────────────
//         let effectivePermissions: string[] = [];

//         // Direct permissions
//         if (user.permissions && Array.isArray(user.permissions)) {
//             effectivePermissions = [...user.permissions];
//         }

//         // Role-based permissions
//         if (user.roleRef) {
//             const roleDoc = user.roleRef as any;
//             if (roleDoc.isActive && roleDoc.permissions && Array.isArray(roleDoc.permissions)) {
//                 effectivePermissions = [...effectivePermissions, ...roleDoc.permissions];
//             }
//         }

//         // Remove duplicates
//         user.permissions = Array.from(new Set(effectivePermissions));

//         // ─────────────────────────────────────────────────────────────────────
//         // STEP 8: Attach to Request
//         // ─────────────────────────────────────────────────────────────────────
//         req.user = user;
//         req.restaurantId = restaurantId;
//         req.branchId = branchId;
//         req.scope = { restaurantId, branchId };
//         req.tokenPayload = tokenPayload;

//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// /**
//  * Authorization middleware to check permissions
//  * Usage: router.post('/resource', authenticateAndAuthorize, requirePermission('resource.create'), handler)
//  */
// export const requirePermission = (requiredPermission: string) => {
//     return (req: Request, _res: Response, next: NextFunction): void => {
//         const user = req.user;

//         if (!user) {
//             return next(new AppError('Authentication required.', 401));
//         }

//         // Admins always have access
//         if (user.role === 'admin') {
//             return next();
//         }

//         // Check if user has required permission
//         const userPermissions = user.permissions || [];
//         if (!userPermissions.includes(requiredPermission)) {
//             return next(
//                 new AppError(
//                     `Access Denied: Missing required permission '${requiredPermission}'`,
//                     403
//                 )
//             );
//         }

//         next();
//     };
// };

// /**
//  * Role-based access control middleware
//  * Usage: router.get('/resource', authenticateAndAuthorize, requireRole('admin', 'manager'), handler)
//  */
// export const requireRole = (...allowedRoles: string[]) => {
//     return (req: Request, _res: Response, next: NextFunction): void => {
//         const user = req.user;

//         if (!user) {
//             return next(new AppError('Authentication required.', 401));
//         }

//         if (!allowedRoles.includes(user.role)) {
//             return next(
//                 new AppError(
//                     `Access Denied: This route requires role(s): ${allowedRoles.join(', ')}`,
//                     403
//                 )
//             );
//         }

//         next();
//     };
// };

// export default authenticateAndAuthorize;




import { Request, Response, NextFunction } from 'express';
import UserModel from '../models/User';
import BranchModel from '../models/Branch';
import RestaurantModel from '../models/Restaurant';
import AppError from '../utils/AppError';
import { verifyToken, TokenPayload } from '../utils/generateToken';


declare global {
    namespace Express {
        interface Request {
            user?: any;
            restaurantId?: string;
            branchId?: string;
            scope?: {
                userId?: string;
                restaurantId?: string;
                branchId?: string;
                role?: string;
                permissions?: string[];
            };
            tokenPayload?: TokenPayload;
        }
    }
}



export const authenticateAndAuthorize = async (
    req: Request,
    _res: Response,
    next: NextFunction
): Promise<void> => {

    try {


        // =====================================================
        // 1. GET TOKEN
        // =====================================================

        let token:string | undefined;


        if(req.cookies?.accessToken){

            token = req.cookies.accessToken;

        }
        else if(req.headers.authorization?.startsWith('Bearer ')){

            token = req.headers.authorization.split(' ')[1];

        }


        if(!token){

            return next(
                new AppError(
                    'You are not logged in.',
                    401
                )
            );
        }



        // =====================================================
        // 2. VERIFY TOKEN
        // =====================================================


        let tokenPayload:TokenPayload;


        try{

            tokenPayload = verifyToken(token);

        }
        catch(err:any){

            if(err.name === "JsonWebTokenError"){

                return next(
                    new AppError(
                        'Invalid token.',
                        401
                    )
                );

            }


            if(err.name === "TokenExpiredError"){

                return next(
                    new AppError(
                        'Token expired.',
                        401
                    )
                );

            }


            throw err;

        }




        // =====================================================
        // 3. LOAD USER
        // =====================================================


        const user = await UserModel.findById(tokenPayload.id)
            .select('+password +permissions')
            .populate(
                'roleRef',
                'name permissions isActive'
            );


        if(!user){

            return next(
                new AppError(
                    'User no longer exists.',
                    401
                )
            );

        }



        if(user.status !== "Active"){

            return next(
                new AppError(
                    'Account suspended.',
                    401
                )
            );

        }




        // =====================================================
        // 4. RESTAURANT CONTEXT
        // =====================================================


        let restaurantId:string | undefined;



        if(tokenPayload.restaurantId){

            restaurantId = tokenPayload.restaurantId.toString();

        }
        else if(user.restaurantId){

            restaurantId = user.restaurantId.toString();

        }
        else if(user.branchId){


            const branch = await BranchModel
                .findById(user.branchId)
                .select('restaurantId');


            if(branch){

                restaurantId =
                    branch.restaurantId.toString();

            }

        }
        else if(user.role === "admin"){


            const restaurant =
                await RestaurantModel.findOne({
                    owner:user._id
                });


            if(restaurant){

                restaurantId =
                    restaurant._id.toString();

            }

        }



        if(!restaurantId){

            return next(
                new AppError(
                    'Restaurant context missing.',
                    403
                )
            );

        }




        const restaurant =
            await RestaurantModel
            .findById(restaurantId)
            .select('isActive');



        if(!restaurant || !restaurant.isActive){

            return next(
                new AppError(
                    'Restaurant inactive.',
                    403
                )
            );

        }





        // =====================================================
        // 5. BRANCH CONTEXT (FIXED)
        // =====================================================


        let branchId:string | undefined;



        /**
         * ADMIN
         * 
         * Can select any branch
         *
         */


        if(user.role === "admin"){


            branchId =
                (req.headers['x-branch-id'] as string)
                ||
                (req.query.branchId as string)
                ||
                tokenPayload.branchId
                ||
                undefined;


        }



        /**
         * EVERY OTHER ROLE
         *
         * manager
         * waiter
         * kitchen
         * chef
         * cashier
         *
         * ALWAYS USE ASSIGNED BRANCH
         *
         */


        else {


            if(!user.branchId){


                return next(
                    new AppError(
                        'User is not assigned to any branch.',
                        403
                    )
                );

            }



            branchId =
                user.branchId.toString();


        }




        // =====================================================
        // 6. VALIDATE BRANCH
        // =====================================================


        if(branchId){


            const branch =
                await BranchModel.findOne({

                    _id:branchId,
                    restaurantId,
                    isActive:true

                });



            if(!branch){

                return next(
                    new AppError(
                        'Invalid branch.',
                        400
                    )
                );

            }


            branchId =
                branch._id.toString();

        }





        // =====================================================
        // 7. PERMISSIONS
        // =====================================================


        let permissions:string[] = [];



        // if(Array.isArray(user.permissions)){

        //     permissions.push(
        //         ...user.permissions
        //     );

        // }



        if(user.roleRef){


            const role:any = user.roleRef;


            if(
                role.isActive &&
                Array.isArray(role.permissions)
            ){

                permissions.push(
                    ...role.permissions
                );

            }

        }



        // user.permissions =
            // [...new Set(permissions)];






        // =====================================================
        // 8. ATTACH REQUEST CONTEXT
        // =====================================================



        req.user = user;

        req.restaurantId = restaurantId;

        req.branchId = branchId;


        req.scope = {

            userId:user._id.toString(),

            restaurantId,

            branchId,

            role:user.role,

            // permissions:user.permissions

        };


        req.tokenPayload = tokenPayload;



        next();



    }
    catch(error){

        next(error);

    }

};





// =====================================================
// PERMISSION CHECK
// =====================================================


export const requirePermission =
(requiredPermission:string)=>{


return (
req:Request,
_res:Response,
next:NextFunction
)=>{


const user=req.user;



if(!user){

return next(
new AppError(
'Authentication required.',
401
));

}




if(user.role==="admin"){

return next();

}




if(
!user.permissions?.includes(requiredPermission)
){

return next(
new AppError(
`Access Denied: Missing permission ${requiredPermission}`,
403
));

}



next();


};


};





// =====================================================
// ROLE CHECK
// =====================================================


export const requireRole =
(...roles:string[])=>{


return (
req:Request,
_res:Response,
next:NextFunction
)=>{


const user=req.user;



if(!user){

return next(
new AppError(
'Authentication required.',
401
));

}



if(!roles.includes(user.role)){


return next(
new AppError(
`Access Denied: This route requires role(s): ${roles.join(', ')}`,
403
));


}



next();



};


};




export default authenticateAndAuthorize;