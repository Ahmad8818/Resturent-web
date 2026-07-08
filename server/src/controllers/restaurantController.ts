import {Request,Response} from 'express';
import asyncHandler from '../utils/asyncHandler';
import {RestaurantService} from '../services/restaurantService';
import {ApiResponse} from '../utils/ApiResponse';
import { uploadImage } from '../services/cloudinaryService';

interface Params {
    id: string;
}

export const createRestaurant =
asyncHandler(async(req:Request,res:Response)=>{

if (req.file) {
    req.body.logo = await uploadImage(req.file.buffer, 'restaurant/logos');
}

const data =
await RestaurantService.createRestaurant(
    req.body
);

res.status(201).json(
new ApiResponse(
"Restaurant created",
data
));

});


export const getRestaurants =
asyncHandler(async(req:Request,res:Response)=>{

const data =
await RestaurantService.getRestaurants();

res.json(
new ApiResponse(
"Restaurants fetched",
data
));
});

export const getRestaurant =
asyncHandler(async(req:Request,res:Response)=>{

    const data =
await RestaurantService.getRestaurant(
req.params.id as string
);

res.json(
new ApiResponse(
"Restaurant fetched",
data
));
});

export const updateRestaurant =
asyncHandler(async(req:Request,res:Response)=>{

if (req.file) {
    req.body.logo = await uploadImage(req.file.buffer, 'restaurant/logos');
}

const data =
await RestaurantService.updateRestaurant(
req.params.id as string,
req.body,
req.user
);

res.json(
new ApiResponse(
"Restaurant updated",
data
));
});







export const deleteRestaurant =
asyncHandler(async(req:Request,res:Response)=>{


await RestaurantService.deleteRestaurant(
req.params.id as string
);



res.json(
new ApiResponse(
"Restaurant deleted",
null
));


});







export const getRestaurantDashboard =
asyncHandler(async(req:Request,res:Response)=>{


const data =
await RestaurantService.getDashboard(
req.params.id as string
);



res.json(
new ApiResponse(
"Dashboard loaded",
data
));


});