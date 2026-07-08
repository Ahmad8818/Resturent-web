// import { Request, Response } from 'express';
// import asyncHandler from '../utils/asyncHandler';
// import { BranchService } from '../services/branchService';
// import { ApiResponse } from '../utils/ApiResponse';

// // ─── GET /api/branches ─────────────────────────────────────────────────────────
// export const getAllBranches = asyncHandler(async (_req: Request, res: Response) => {
//     const branches = await BranchService.getAllBranches();
//     res.status(200).json(new ApiResponse('Branches fetched successfully.', branches));
// });

// // ─── GET /api/branches/:id ────────────────────────────────────────────────────
// export const getBranchById = asyncHandler(async (req: Request, res: Response) => {
//     const branch = await BranchService.getBranchById(req.params.id as string);
//     res.status(200).json(new ApiResponse('Branch fetched successfully.', branch));
// });

// // ─── POST /api/branches (admin) ────────────────────────────────────────────────
// export const createBranch = asyncHandler(async (req: Request, res: Response) => {
//     const branch = await BranchService.createBranch(req.body);
//     res.status(201).json(new ApiResponse('Branch created successfully.', branch));
// });

// // ─── PATCH /api/branches/:id (admin) ───────────────────────────────────────────
// export const updateBranch = asyncHandler(async (req: Request, res: Response) => {
//     const branch = await BranchService.updateBranch(req.params.id as string, req.body);
//     res.status(200).json(new ApiResponse('Branch updated successfully.', branch));
// });

// // ─── DELETE /api/branches/:id (admin) ──────────────────────────────────────────
// export const deleteBranch = asyncHandler(async (req: Request, res: Response) => {
//     await BranchService.deleteBranch(req.params.id as string);
//     res.status(200).json(new ApiResponse('Branch deleted successfully.', null));
// });

// // ─── GET /api/branches/:id/tables ──────────────────────────────────────────────
// export const getBranchTables = asyncHandler(async (req: Request, res: Response) => {
//     const tables = await BranchService.getBranchTables(req.params.id as string);
//     res.status(200).json(new ApiResponse('Branch tables fetched successfully.', tables));
// });


// import { Request, Response } from 'express';
// import asyncHandler from '../utils/asyncHandler';
// import { BranchService } from '../services/branchService';
// import { ApiResponse } from '../utils/ApiResponse';
// import AppError from '../utils/AppError';

// // Helper to extract restaurantId from request
// // Priority: req.restaurantId (from authenticateAndAuthorize) > req.scope > headers
// const getRestaurantId = (req: Request): string => {
//     if (req.restaurantId) {
//         return req.restaurantId;
//     }
    
//     if (req.scope?.restaurantId) {
//         return req.scope.restaurantId;
//     }
    
//     const restaurantIdFromHeader = req.headers['x-restaurant-id'] as string;
//     if (restaurantIdFromHeader) {
//         return restaurantIdFromHeader;
//     }
    
//     throw new AppError('Restaurant ID is required. Please provide x-restaurant-id header.', 400);
// };

// // ─── GET /api/branches ─────────────────────────────────────────────────────────


// export const getAllBranches = asyncHandler(async (req: Request, res: Response) => {

//     const restaurantId = getRestaurantId(req);

//     let branches;


//     // manager only sees his branch
//     if(req.user?.role === 'manager' && req.user?.branchId){

//         branches = await BranchService.getBranchById(
//             req.user.branchId.toString(),
//             restaurantId
//         );

//         branches = [branches];

//     }else{

//         // admin sees all
//         branches = await BranchService.getAllBranches(
//             restaurantId
//         );

//     }


//     res.status(200).json(
//         new ApiResponse(
//             'Branches fetched successfully.',
//             branches
//         )
//     );

// });

// // ─── GET /api/branches/:id ────────────────────────────────────────────────────
// export const getBranchById = asyncHandler(async (req: Request, res: Response) => {
//     const restaurantId = req.restaurantId;
//     if (!restaurantId) {
//         return res.status(400).json(
//             new ApiResponse('Restaurant context is required', null, false)
//         );
//     }
//     const branch = await BranchService.getBranchById(req.params.id as string, restaurantId);
//     res.status(200).json(new ApiResponse('Branch fetched successfully.', branch));
// });

// // ─── POST /api/branches (admin) ────────────────────────────────────────────────
// export const createBranch = asyncHandler(async (req: Request, res: Response) => {
//     const restaurantId = getRestaurantId(req);
//     const branch = await BranchService.createBranch({ ...req.body, restaurantId });
//     res.status(201).json(new ApiResponse('Branch created successfully.', branch));
// });

// // ─── PATCH /api/branches/:id (admin) ───────────────────────────────────────────
// export const updateBranch = asyncHandler(async (req: Request, res: Response) => {
//     const restaurantId = getRestaurantId(req);
//     const branch = await BranchService.updateBranch(req.params.id as string, req.body, restaurantId);
//     res.status(200).json(new ApiResponse('Branch updated successfully.', branch));
// });

// // ─── DELETE /api/branches/:id (admin) ──────────────────────────────────────────
// export const deleteBranch = asyncHandler(async (req: Request, res: Response) => {
//     const restaurantId = getRestaurantId(req);
//     await BranchService.deleteBranch(req.params.id as string, restaurantId);
//     res.status(200).json(new ApiResponse('Branch deleted successfully.', null));
// });

// // ─── GET /api/branches/:id/tables ──────────────────────────────────────────────
// export const getBranchTables = asyncHandler(async (req: Request, res: Response) => {
//     const tables = await BranchService.getBranchTables(req.params.id as string);
//     res.status(200).json(new ApiResponse('Branch tables fetched successfully.', tables));
// });


import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import { BranchService } from '../services/branchService';
import { ApiResponse } from '../utils/ApiResponse';
import AppError from '../utils/AppError';
import { uploadImage } from '../services/cloudinaryService';


// ===============================
// Get Restaurant Context
// ===============================

const getRestaurantId = (req: Request): string => {

    if (req.restaurantId) {
        return req.restaurantId;
    }

    if (req.scope?.restaurantId) {
        return req.scope.restaurantId;
    }


    const restaurantIdFromHeader =
        req.headers['x-restaurant-id'] as string;


    if (restaurantIdFromHeader) {
        return restaurantIdFromHeader;
    }


    throw new AppError(
        'Restaurant context missing',
        400
    );
};


// ===============================
// GET ALL BRANCHES
//
// admin -> all branches
// manager -> own branch
// waiter -> own branch
// ===============================


export const getAllBranches = asyncHandler(
async (req: Request, res: Response) => {


    const restaurantId = getRestaurantId(req);


    let branches;



    const role = req.user?.role;



    // manager + waiter locked branch

    if(
        (role === 'manager' || role === 'waiter')
        &&
        req.user?.branchId
    ){


        const branch =
            await BranchService.getBranchById(
                req.user.branchId.toString(),
                restaurantId
            );


        branches = [branch];


    }else{


        // admin

        branches =
            await BranchService.getAllBranches(
                restaurantId
            );

    }



    res.status(200).json(

        new ApiResponse(
            'Branches fetched successfully.',
            branches
        )

    );

});


// ===============================
// GET SINGLE BRANCH
// ===============================


export const getBranchById = asyncHandler(
async (req: Request, res: Response)=>{


    const restaurantId =
        getRestaurantId(req);


    let branchId =
        req.params.id as string;



    const role = req.user?.role;



    // manager/waiter cannot change branch

    if(
        (role === 'manager' || role === 'waiter')
        &&
        req.user?.branchId
    ){

        branchId =
            req.user.branchId.toString();

    }



    const branch =
        await BranchService.getBranchById(
            branchId,
            restaurantId
        );



    res.status(200).json(

        new ApiResponse(
            'Branch fetched successfully.',
            branch
        )

    );


});


// ===============================
// CREATE BRANCH
// ADMIN ONLY
// ===============================


export const createBranch = asyncHandler(
async(req:Request,res:Response)=>{


    const restaurantId =
        getRestaurantId(req);


    if (req.body.payload && typeof req.body.payload === 'string') {
        const parsedPayload = JSON.parse(req.body.payload);
        req.body = {
            ...req.body,
            ...parsedPayload,
        };
        delete req.body.payload;
    }

    if (req.file) {
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/branches');
    }

    const branch =
        await BranchService.createBranch({

            ...req.body,

            restaurantId

        });



    res.status(201).json(

        new ApiResponse(
            'Branch created successfully.',
            branch
        )

    );


});



// ===============================
// UPDATE BRANCH
// ADMIN ONLY
// ===============================


export const updateBranch = asyncHandler(
async(req:Request,res:Response)=>{


    const restaurantId =
        getRestaurantId(req);


    if (req.body.payload && typeof req.body.payload === 'string') {
        const parsedPayload = JSON.parse(req.body.payload);
        req.body = {
            ...req.body,
            ...parsedPayload,
        };
        delete req.body.payload;
    }

    if (req.file) {
        req.body.image = await uploadImage(req.file.buffer, 'restaurant/branches');
    }

    const branch =
        await BranchService.updateBranch(

            req.params.id as string,

            req.body,

            restaurantId

        );



    res.status(200).json(

        new ApiResponse(
            'Branch updated successfully.',
            branch
        )

    );


});


// ===============================
// DELETE BRANCH
// ADMIN ONLY
// ===============================


export const deleteBranch = asyncHandler(
async(req:Request,res:Response)=>{


    const restaurantId =
        getRestaurantId(req);



    await BranchService.deleteBranch(

        req.params.id as string,

        restaurantId

    );



    res.status(200).json(

        new ApiResponse(
            'Branch deleted successfully.',
            null
        )

    );


});


// ===============================
// GET BRANCH TABLES
//
// admin -> requested branch
// manager -> own branch
// waiter -> own branch
// ===============================


export const getBranchTables = asyncHandler(
async(req:Request,res:Response)=>{


    let branchId =
        req.params.id as string;



    const role =
        req.user?.role;



    if(
        (role === 'manager' || role === 'waiter')
        &&
        req.user?.branchId
    ){

        branchId =
            req.user.branchId.toString();

    }




    const tables =
        await BranchService.getBranchTables(
            branchId
        );




    res.status(200).json(

        new ApiResponse(
            'Branch tables fetched successfully.',
            tables
        )

    );


});