# Restaurant Management & Food Ordering API Documentation

## 1. Project Overview

This is the backend for a comprehensive **Restaurant Management & Food Ordering System**, built using the MERN stack (Node.js, Express.js, MongoDB). 

This robust API powers a complete restaurant ecosystem, including:
- **User Authentication**: Secure registration and login using JWT.
- **Menu Management**: Endpoints for displaying, creating, and categorizing food items (Admin & Public).
- **Food Ordering & Cart System**: Full e-commerce checkout flow, handling shopping carts and placing orders securely.
- **Table Booking**: Real-time table reservation system catering to couples, families, and larger groups.
- **Chef Profiles**: Profiles for restaurant personnel highlighting experience and signature dishes.

The system is deployed using an **MVC (Model-View-Controller)** architecture to ensure scalable and maintainable code.

---

## 2. Database Schemas

The following documents represent the key MongoDB schemas deployed via Mongoose:

### **User Schema**
Stores authentication details and user profile data.
* **Fields:**
  * `name` (String): Full name of the user.
  * `email` (String): Unique email address.
  * `password` (String): Hashed password.
  * `role` (String): Defines authorization level (`"user"` or `"admin"`).
  * `provider` (String): Login method (`"local"`, `"google"`, or `"facebook"`).
  * `profileImage` (String): URL of the user's avatar.
  * `createdAt` (Date): Timestamp of account creation.

### **Menu Item Schema**
Represents individual food items available in the restaurant.
* **Fields:**
  * `name` (String): Name of the dish.
  * `description` (String): Detailed explanation of the meal.
  * `price` (Number): Cost of the item.
  * `category` (String): Food category (e.g., `"Burger"`, `"Pizza"`, `"Beverages"`).
  * `image` (String): Image URL for the item.
  * `ingredients` ([String]): Array of ingredients used.
  * `rating` (Number): Average customer rating.
  * `availability` (Boolean): Defines if the item is in stock.
  * `createdAt` (Date): Creation timestamp.

### **Order Schema**
Tracks user purchases and order fulfillment.
* **Fields:**
  * `userId` (ObjectId): Reference to the User who placed the order.
  * `items` ([Array]): Array of menu items ordered with their respective quantities.
  * `totalPrice` (Number): Total calculated cost of the order.
  * `orderStatus` (String): Current state of the order (`"pending"`, `"preparing"`, `"out_for_delivery"`, `"delivered"`, `"cancelled"`).
  * `paymentMethod` (String): Method of payment used (`"card"`, `"cash_on_delivery"`, `"stripe"`, `"paypal"`).
  * `deliveryAddress` (Object): Street, City, ZIP, and country formatting.
  * `createdAt` (Date): Timestamp of checkout.

### **Cart Schema**
Acts as temporary storage before checkout.
* **Fields:**
  * `userId` (ObjectId): Reference to the owner of the cart.
  * `items` ([Array]): Array containing `menuItemId` and `quantity`.
  * `quantity` (Number): Overall number of items in the cart.
  * `totalPrice` (Number): Active total cost of current cart items.

### **Table Booking Schema**
Handles dine-in reservations.
* **Fields:**
  * `name` (String): Name for the reservation.
  * `email` (String): Contact email.
  * `phone` (String): Contact phone number.
  * `date` (String/Date): Requested reservation date.
  * `time` (String): Requested time slot.
  * `guests` (Number): Total number of people attending.
  * `tableType` (String): Classification of the table (`"couple"`, `"friends"`, `"family"`).
  * `specialRequest` (String): Optional notes (e.g., birthday, allergies).
  * `status` (String): `"pending"`, `"confirmed"`, or `"cancelled"`.

### **Chef Schema**
Maintains personnel records for public display.
* **Fields:**
  * `name` (String): Chef's full name.
  * `position` (String): Role title (e.g., `"Executive Chef"`, `"Sous Chef"`).
  * `specialty` (String): Primary culinary expertise.
  * `experience` (Number): Years in the culinary industry.
  * `bio` (String): Short biography or philosophy.
  * `image` (String): Reference URL to their portrait.

---

## 3. Authentication API Routes

Documented endpoints managing user lifecycle and sessions.

### **Register User**
* **URL:** `POST /api/auth/register`
* **Access:** Public
* **Request Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123"
  }
  ```
* **Success Response:**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "token": "eyJhbGciOiJIUzI1NiIsInR5c...",
    "user": {
      "id": "60d21b4667d0d8992e610c85",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
  ```

### **Login User**
* **URL:** `POST /api/auth/login`
* **Access:** Public
* **Request Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "securepassword123"
  }
  ```
* **Success Response:**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "token": "eyJhbGciOiJIUzI1NiIsInR5c...",
    "user": {
      "id": "60d21b4667d0d8992e610c85",
      "email": "john@example.com",
      "role": "user"
    }
  }
  ```

---

## 4. Menu APIs

### **Get All Menu Items**
* **URL:** `GET /api/menu`
* **Access:** Public

### **Get Single Menu Item**
* **URL:** `GET /api/menu/:id`
* **Access:** Public

### **Create Menu Item**
* **URL:** `POST /api/menu`
* **Access:** Admin Only
* **Request Body:** Requires `name`, `description`, `price`, `category`, and `image`.

### **Update/Delete Menu Item**
* **URL:** `PUT /api/menu/:id` | `DELETE /api/menu/:id`
* **Access:** Admin Only

---

## 5. Cart APIs

### **Get User Cart**
* **URL:** `GET /api/cart`
* **Access:** Private (Logged in users)

### **Add Item to Cart**
* **URL:** `POST /api/cart/add`
* **Access:** Private
* **Request Body:**
  ```json
  {
    "menuItemId": "60d21b4667d0d8992e610c89",
    "quantity": 2
  }
  ```

### **Remove Item from Cart**
* **URL:** `DELETE /api/cart/:id`
* **Access:** Private

---

## 6. Order APIs

### **Create Order**
* **URL:** `POST /api/orders`
* **Access:** Private
* **Request Body:** Consumes active Cart or explicit `items`, `deliveryAddress`, and `paymentMethod`.

### **Get User Orders**
* **URL:** `GET /api/orders`
* **Access:** Private (Returns orders for the authenticated user).

### **Get Single Order**
* **URL:** `GET /api/orders/:id`
* **Access:** Private

### **Update Order Status**
* **URL:** `PATCH /api/orders/:id`
* **Access:** Admin Only
* **Request Body:**
  ```json
  {
    "orderStatus": "out_for_delivery"
  }
  ```

---

## 7. Table Booking APIs

### **Book a Table**
* **URL:** `POST /api/bookings`
* **Access:** Public / Private
* **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+1234567890",
    "date": "2024-12-25",
    "time": "19:00",
    "guests": 4,
    "tableType": "family",
    "specialRequest": "Window seat preferred"
  }
  ```

### **Get All Bookings**
* **URL:** `GET /api/bookings`
* **Access:** Admin Only (Users can view their own via `GET /api/bookings/my-bookings`)

### **Cancel Booking**
* **URL:** `DELETE /api/bookings/:id`
* **Access:** Private / Admin Only

---

## 8. Chef APIs

### **Get All Chefs**
* **URL:** `GET /api/chefs`
* **Access:** Public

### **Get Chef Details**
* **URL:** `GET /api/chefs/:id`
* **Access:** Public

### **Add New Chef**
* **URL:** `POST /api/chefs`
* **Access:** Admin Only

---

## 9. Middleware

The Express.js backend utilizes custom middleware to secure routes and process requests effectively:

* **`authMiddleware`**: 
  Extracts the JWT from the `Authorization: Bearer <token>` header, verifies the signature, and attaches the decoded `user` object to the request (`req.user`). Will reject requests with `401 Unauthorized` if invalid.
* **`adminMiddleware`**: 
  Runs after `authMiddleware`. Checks if `req.user.role === 'admin'`. If the user is a standard customer, it restricts access and returns a `403 Forbidden` response. Used heavily in creation/deletion routes (e.g., adding a Menu item).
* **`errorHandler`**: 
  A centralized, global Express error-handling middleware (`(err, req, res, next)`). It catches unhandled exceptions, Mongoose validation errors, or specific AppError instances and formats them cleanly into the standard error response format so the frontend doesn't crash.

---

## 10. Response Format

The backend enforces a strict and predictable JSON structure for all successful REST API responses:

```json
{
  "success": true,
  "message": "Resource accessed/created successfully",
  "data": { ... } 
}
```
* **`success`**: Always `true` for HTTP 200/201 status codes.
* **`message`**: A human-readable string clarifying what occurred.
* **`data`**: The actual payload requested (e.g., an array of Chef objects, or a single Order detail). Can be omitted on deletes.

---

## 11. Error Handling

When the API encounters an error (validation failure, unauthorized access, server crash), it responds with an appropriate HTTP status code (400, 401, 403, 404, 500) and standardizes the output:

```json
{
  "success": false,
  "message": "Invalid credentials or resource not found",
  "stack": "..." // (Only visible in development environments)
}
```
* **`success`**: Always `false`.
* **`message`**: Details explaining the exact error (useful for rendering Toast notifications in the frontend UI).
