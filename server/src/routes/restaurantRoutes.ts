// import express from "express";
// import {

// createRestaurant,
// getRestaurants,
// getRestaurant,
// updateRestaurant,
// deleteRestaurant,
// getRestaurantDashboard

// }
// from "../controllers/restaurantController";

// const router = express.Router();

// router.post( "/", createRestaurant);
// router.get( "/", getRestaurants);
// router.get( "/:id", getRestaurant );
// router.patch("/:id", updateRestaurant);
// router.delete("/:id", deleteRestaurant );
// router.get( "/:id/dashboard", getRestaurantDashboard);



// export default router;



import express from "express";
import authMiddleware, { authenticateOwnerDirectory } from "../middleware/auth.middleware";
import validate, { ValidationSource } from "../middleware/validate";
import { idParamSchema } from "../schemas/additionalSchemas";
import requirePermission from "../middleware/permission.middleware";
import upload from "../middleware/multer";


import {

createRestaurant,
getRestaurants,
getRestaurant,
updateRestaurant,
deleteRestaurant,
getRestaurantDashboard

}
from "../controllers/restaurantController";



const router=express.Router();






router.post(
"/",
authenticateOwnerDirectory,
requirePermission("restaurant.create"),
upload.single('logo'),
createRestaurant
);
router.get(
"/",
authenticateOwnerDirectory,
requirePermission("restaurant.view"),
getRestaurants
);
router.use(authMiddleware);
router.param('id', validate(idParamSchema, ValidationSource.PARAMS));
router.get(
"/:id",
requirePermission("restaurant.view"),
getRestaurant
);
router.patch(
"/:id",
requirePermission("restaurant.update"),
upload.single('logo'),
updateRestaurant
);
router.delete(
"/:id",
requirePermission("restaurant.delete"),
deleteRestaurant
);
router.get(
"/:id/dashboard",
requirePermission("dashboard.view"),
getRestaurantDashboard
);



export default router;
