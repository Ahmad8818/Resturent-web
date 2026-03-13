# Restaurant Web Backend Architecture Design

As a Senior Backend Architect, I have analyzed the `Resturent-web` frontend features (Authentication, Menu Cart, Checkout, Order Tracking, Table Booking, Dynamic Chefs Pages, and Product Reviews) to design a production-ready **Node.js + Express.js + MongoDB** backend using the **MVC (Model-View-Controller)** pattern.

---

## 1. Project Structure (MVC)
A clean, scalable folder structure is essential for a production MERN backend.

```text
restaurant-backend/
 ├── config/           # Database connections, environment variables, external services (Stripe)
 ├── controllers/      # Business logic and request handling (e.g., orderController.js)
 ├── models/           # Mongoose schemas (e.g., Order.js)
 ├── routes/           # Express route definitions pointing to controllers
 ├── middleware/       # Custom middleware (auth, error handling, validation)
 ├── utils/            # Helper functions (API features, email senders, token generators)
 ├── server.js         # Express app initialization and server entry point
 └── package.json
```

---

## 2. MongoDB Schemas (Models)

Based on the frontend requirements, the system requires **7 fundamental schemas**.

### 1. `User` Model
Handles authentication, profile management, and authorization roles.
* **Fields:**
  * `name` (String, Required)
  * `email` (String, Required, Unique)
  * `password` (String, Required, Selected: false)
  * `role` (Enum: `['user', 'admin']`, Default: `'user'`)
  * `phone` (String)
  * `address` (Object) - { street, city, state, zipCode }
  * `profileImage` (String, Default URL)

### 2. `Category` Model
Manages menu categorization.
* **Fields:**
  * `name` (String, Required, Unique) - e.g., "Burgers", "Pizzas"
  * `image` (String)
  * `isActive` (Boolean, Default: true)

### 3. `MenuItem` Model
Stores individual food products.
* **Fields:**
  * `name` (String, Required)
  * `description` (String, Required)
  * `price` (Number, Required)
  * `category` (ObjectId, Ref: `'Category'`)
  * `image` (String, Required)
  * `ingredients` ([String])
  * `isVegetarian` (Boolean)
  * `averageRating` (Number, Default: 0)
  * `ratingsQuantity` (Number, Default: 0)
  * `isAvailable` (Boolean, Default: true)

### 4. `Review` Model
Tracks user reviews for specific menu items.
* **Fields:**
  * `review` (String, Required)
  * `rating` (Number, Required, Min: 1, Max: 5)
  * `user` (ObjectId, Ref: `'User'`, Required)
  * `menuItem` (ObjectId, Ref: `'MenuItem'`, Required)
  * `createdAt` (Date, Default: Date.now)

### 5. `Order` Model
Handles the checkout and real-time order tracking logic.
* **Fields:**
  * `user` (ObjectId, Ref: `'User'`, Required)
  * `items` ([Object]) - { menuItem (ObjectId), quantity (Number), price (Number) }
  * `deliveryAddress` (Object)
  * `paymentMethod` (Enum: `['card', 'cash_on_delivery']`)
  * `paymentStatus` (Enum: `['pending', 'completed', 'failed']`)
  * `orderStatus` (Enum: `['pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']`, Default: `'pending'`)
  * `subTotal` (Number, Required)
  * `tax` (Number, Required)
  * `deliveryFee` (Number, Required)
  * `totalAmount` (Number, Required)
  * `createdAt` (Date, Default: Date.now)

### 6. `TableBooking` Model
Manages the restaurant's dine-in reservation system.
* **Fields:**
  * `user` (ObjectId, Ref: `'User'`) - *Optional for guest bookings*
  * `name` (String, Required)
  * `email` (String, Required)
  * `phone` (String, Required)
  * `date` (Date, Required)
  * `time` (String, Required)
  * `guests` (Number, Required)
  * `tableType` (Enum: `['couple', 'friends', 'family']`, Required)
  * `specialRequest` (String)
  * `status` (Enum: `['pending', 'confirmed', 'completed', 'cancelled']`, Default: `'pending'`)

### 7. `Chef` Model
Drives the `/chefs` dynamic routing pages.
* **Fields:**
  * `name` (String, Required)
  * `role` (String, Required) - e.g., "Executive Chef"
  * `specialty` (String)
  * `experienceYears` (Number)
  * `bio` (String)
  * `quote` (String)
  * `image` (String)
  * `signatureDishes` ([Object]) - { name, desc }
  * `awards` ([String])
  * `socialLinks` (Object) - { instagram, linkedin, twitter }

---

## 3. API Routes & Controller Responsibilities

### **1. Authentication System (`/api/auth`)**
Handled by `authController.js`.
* `POST /register` - Hash password, create User, issue JWT.
* `POST /login` - Verify credentials, issue JWT.
* `GET /me` - Get current logged-in user profile (`authMiddleware` required).
* `PUT /update-profile` - Update user details, avatar.

### **2. Menu & Categories (`/api/menu`)**
Handled by `menuController.js`.
* `GET /` - Fetch all active menu items (supports searching, filtering by category, sorting by price/rating).
* `GET /:id` - Fetch single menu item details.
* `POST /` - Create new menu item (`adminMiddleware` required).
* `PUT /:id` - Update menu item (`adminMiddleware` required).
* `DELETE /:id` - Soft delete/hide menu item (`adminMiddleware` required).

### **3. Reviews (`/api/reviews`)**
Handled by `reviewController.js`.
* `POST /` - Add a review to a menu item (`authMiddleware` required). Controller must update `averageRating` on the `MenuItem` document.
* `GET /menu/:menuId` - Get all reviews for a specific item.

### **4. Orders System (`/api/orders`)**
Handled by `orderController.js`.
* `POST /` - Create a new order. Calculate server-side total mapping frontend items to DB prices to prevent tampering (`authMiddleware` required).
* `GET /my-orders` - Fetch all orders for the current user.
* `GET /:id` - Fetch details for a specific order (used for tracking page).
* `GET /` - Fetch all orders (`adminMiddleware` required).
* `PATCH /:id/status` - Update order status (pending -> preparing -> delivered) (`adminMiddleware` required). (Triggers Socket.IO event for real-time frontend update).

### **5. Table Booking System (`/api/bookings`)**
Handled by `bookingController.js`.
* `POST /` - Create a new table reservation.
* `GET /my-bookings` - Fetch reservations for logged-in user (`authMiddleware` required).
* `GET /` - Fetch all reservations (`adminMiddleware` required).
* `PATCH /:id/status` - Approve/Reject reservations (`adminMiddleware` required).

### **6. Chefs Management (`/api/chefs`)**
Handled by `chefController.js`.
* `GET /` - Fetch all chefs for the `/chefs` grid grid.
* `GET /:id` - Fetch full metrics, biography, and signature dishes for `/chefs/:id`.
* `POST /` - Add a new chef (`adminMiddleware` required).
* `PUT /:id` - Update chef profile (`adminMiddleware` required).

---

## 4. Architecting Middleware

Production MERN applications rely heavily on Express middleware to prevent logic duplication inside controllers.

### Core Middlewares:
1. **`protect` (Authentication)**
   * Checks for `Authorization: Bearer <token>` in the header.
   * Verifies the JWT using `jsonwebtoken`.
   * Queries the DB to ensure the user still exists (hasn't been deleted).
   * Attaches `req.user = currentUser` for downstream controllers.

2. **`restrictTo(...roles)` (Authorization)**
   * Used *after* `protect`.
   * Checks if `req.user.role` is included in the passed roles (e.g., `restrictTo('admin')`).
   * Used to lock down inventory, order status updates, and chef creation.

3. **`errorHandler` (Global Error Handling)**
   * Unifies all errors into a standard JSON response.
   * Catches specific MongoDB errors (CastError for invalid IDs, duplicate key errors for emails, validation errors).
   * Example Response:
     ```json
     {
       "status": "fail",
       "message": "Duplicate field value: email. Please use another value!",
       "statusCode": 400
     }
     ```

## 5. Security & Production Checklist
* **Helmet**: Set secure HTTP headers.
* **Express Rate Limit**: Limit requests from the same IP to prevent brute-force attacks on `/api/auth/login`.
* **Mongo Sanitize**: Prevent NoSQL query injection.
* **XSS Clean**: Clean user inputs (especially Product Reviews) from malicious HTML.
* **Bcrypt.js**: Salting and hashing passwords in the `User` model pre-save hook. 
* **Socket.IO Integration**: For the Order Tracking UI, the backend `orderController.js` should emit a `statusUpdate` event to the specific `orderRoom` whenever an admin patches the order status.
