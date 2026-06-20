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
import authMiddleware from "../middleware/auth.middleware";
import requirePermission from "../middleware/permission.middleware";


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



router.use(authMiddleware);



router.post(
"/",
requirePermission("restaurant.create"),
createRestaurant
);
router.get(
"/",
requirePermission("restaurant.view"),
getRestaurants
);
router.get(
"/:id",
requirePermission("restaurant.view"),
getRestaurant
);
router.patch(
"/:id",
requirePermission("restaurant.update"),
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