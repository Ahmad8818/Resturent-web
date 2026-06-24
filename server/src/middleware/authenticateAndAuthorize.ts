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