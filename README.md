# 🍽️ Restaurant Management System

A robust, full-stack MERN (MongoDB, Express, React, Node.js) restaurant management system designed for multi-branch operations. This highly scalable platform provides dedicated interfaces for both administrators and customers, supporting an omni-channel dining experience including **Dine-In**, **Takeaway**, **Online Delivery**, and **Table Booking**.

---

## 📌 1. Project Overview

This monolithic repository contains three tightly integrated applications:
- **Backend API (`server/`)**: Acts as the central brain handling multi-branch logic, order processing, secure payments, and persistent datastoring.
- **Admin Panel (`admin/`)**: A role-based dashboard for restaurant owners and staff to manage menus, track orders, oversee branch operations, and administer staff roles.
- **Client App (`client/`)**: A beautifully engaging, interactive frontend for customers to browse the menu, process secure payments, track their order statuses, and place multi-faceted orders.

### 🍱 Supported Order Types:
* **Dine-in:** Facilitates direct-to-table ordering (likely optimized via QR/table context).
* **Takeaway:** Pre-ordered meals optimized for pick-up.
* **Online Delivery:** Managed dispatchment flows coupled with address validation.
* **Booking:** Intuitive table reservations scheduling and management.

---

## 🛠️ 2. Tech Stack

### Backend
* **Runtime / Framework:** Node.js, Express (v5)
* **Language:** TypeScript
* **Database:** MongoDB (via Mongoose)
* **File Uploads / Storage:** Cloudinary
* **Payments:** Stripe integration
* **Security & Validation:** Helmet, validation via Zod
* **Authentication:** JWT (JSON Web Tokens) with explicit access & refresh expiry mechanisms.

### Frontend 
* **Framework:** React 19 (Client), React 18 (Admin) via Vite
* **State Management:** Zustand (Client app) / Context & React Query (Data Fetching syncing state)
* **Styling:** Tailwind CSS (v4 in Client, v3 in Admin)
* **Animations:** GSAP & Framer Motion (Client app)
* **Routing:** React Router DOM
* **Mapping/Geocoding:** React Leaflet, Turf
* **Form Handling:** React Hook Form + Zod resolvers

> _Note: Currently, real-time connection frameworks like Socket.io are not utilized in the core dependencies. Live updates are potentially handled through traditional polling or webhook integrations._

---

## 📂 3. Folder Structure Explanation

### `server/` (Backend / REST API)
The core business logic and API hub.
* `src/routes/`: RESTful endpoint definitions (e.g., `/auth`, `/orders`, `/menu`).
* `src/controllers/`: Application logic bound to routes handling data processing.
* `src/models/`: Mongoose schemas defining MongoDB collections like `Order`, `Branch`, `TableBooking`.
* `src/middleware/`: Reusable validation, error catching, and RBAC authorization functions.

### `client/` (Customer-Facing UI)
The dynamic and performant user interface for end customers.
* `src/pages/`: Main view containers (Home, Menu, Checkout, OrderTracking).
* `src/components/`: Reusable UI elements structured systematically.
* `src/stores/`: Globals Zustand slice stores (managing cart, user sessions, etc.).
* `src/services/` & `src/hooks/`: React Query fetching implementations and API wrappers calling the `server/`.

### `admin/` (Management Dashboard)
The internal tool for branch managers, admins, and chefs.
* `src/pages/`: Administrative views (Dashboard, Menu Editor, User Index).
* `src/components/`: Charts (via Recharts), Data Tables, Modal structures.
* `src/context/` & `src/store/`: Handling auth state and complex filtering states for Admin tables.

---

## 🏗️ 4. Backend Architecture

The backend implements a classic layered monolithic architecture with a heavy focus on multi-tenancy (via branches). 

* **Authorization & RBAC**: The system utilizes JWT tokens containing hierarchical roles (e.g., `Admin`, `Manager`, `Chef`, `Customer`). Endpoints are protected recursively using `authMiddleware`.
* **Branch-Based Handling**: MongoDB documents (Orders, MenuItems, Chefs) often require `branchId` references. This segregates data queries locally so branch managers only govern their designated ecosystem.
* **Separation of Concerns**: Requests flow sequentially from `Router` -> `Controller` -> `Services` (such as Email or Stripe Payments) -> `Models` (DB). 
* **Webhooks**: Stripe Webhook integration manages asynchronous payment success events mapped to corresponding active orders.

---

## 🌐 5. API Documentation (Abridged)

Below is an outline of core functional endpoints mapped from the `routes` directory:

### Authentication (`/api/auth`)
* `POST /register`: Registers a new user.
* `POST /login`: Authenticates user, returns JWT and user profile. 

### Menu (`/api/menu`)
* `GET /`: Retrieves all menu items (filterable by category/branch).
* `POST /`: (Admin) Add a new dish to the menu mapping `branchId`.

### Orders (`/api/orders`)
* `POST /`: Places a new order (Dine-in, Takeaway, Online). Expected Body: `items[]`, `orderType`, `branchId`, `total`.
* `GET /:id`: Retrieves exact details of an active/past order by ID.
* `PUT /:id/status`: (Staff/Admin) Transitions order state (e.g., Pending -> Preparing -> Finished).

### Table Bookings (`/api/bookings`)
* `POST /`: User requests a time/date slot for a table at a set branch.
* `GET /`: Retrieves bookings filtered temporally.

### Branches (`/api/branches`)
* `GET /`: Returns globally available branches.

---

## 👑 6. Admin Panel Features

* **Branch Management**: Central Admins can create new locale hubs, customize details, and dictate regional boundaries.
* **Menu Management**: Ability to categorize offerings, add images, modify rich descriptions, and toggle item availability per individual branch to adjust for stock fluctuations.
* **Order Handling**: Central command for tracking incoming dining requests. Features structured tables for Staff/Chefs to mutate states.
* **User/Staff Management**: Capability to elevate standard users to 'Staff' or 'Managers', adjusting their RBAC permissions.
* **Role-Based UI**: Interface dynamically restricts tabs or functions dependent on the user's fetched role context.

---

## 📱 7. Client App Features

* **Advanced Menu Browsing**: Highly interactive UI incorporating GSAP and Framer Motion for buttery-smooth categorization viewing.
* **Complex Cart System**: Evaluates different order constraints. 
* **Omni-channel Ordering**: Tailored checkout flows adapting form fields logically based on order selection (Delivery inputting address, Dine-in asking for Table Number).
* **Interactive Booking System**: A cohesive UI allowing date, time, and table capacity choices.
* **Event-Driven Order Tracking**: Provides updates post-checkout, offering users deep visibility into their order's lifecycle.

---

## 🚀 8. Setup Instructions

Follow these step-by-step instructions to boot the system locally.

### 1. Clone the repository
```bash
git clone <repository_url>
cd <repository_name>
```

### 2. Install dependencies dynamically
```bash
# Backend dependencies
cd server
npm install

# Return to root, setup Admin dependencies
cd ../admin
npm install

# Return to root, setup Client dependencies
cd ../client
npm install
```

### 3. Environment Compilation
Navigate back to `/server` and duplicate `.env.example` (or create a `.env` specific to the backend):
```bash
cd ../server
cp .env.example .env
```
*(Proceed to fill securely with details per Sec 9)*

### 4. Running the Development Servers
Open 3 separate terminals, inside each project directory:
```bash
# Terminal 1: Run Backend API
cd server
npm run dev

# Terminal 2: Run Customer Web Client
cd client
npm run dev

# Terminal 3: Run Admin Dashboard
cd admin
npm run dev
```

---

## 🔐 9. Environment Variables

Below is a required `.env` schema for the `server/` instance:

```env
# Server
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174

# Database
MONGODB_URI=your_mongodb_cluster_uri

# Security (Auth)
JWT_SECRET=your_super_secret_jwt_key
JWT_ACCESS_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Email Transporter (Nodemailer config)
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=587
EMAIL_USER=your_smtp_username
EMAIL_PASS=your_smtp_password
EMAIL_FROM="Your Restaurant <no-reply@restaurant.com>"

# Cloud Asset Storage
CLOUDINARY_CLOUD_NAME=name
CLOUDINARY_API_KEY=key
CLOUDINARY_API_SECRET=secret

# Payment Gateway
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## 🚧 10. Known Limitations & Analysis

* **Lack of Real-Time Bi-Directional Sockets:** Without tools like `socket.io` or `pusher`, real-time updates for kitchen dashboards natively require aggressive client-side polling, which drastically reduces scaling efficiency.
* **Testing Void:** No extensive end-to-end (E2E via Cypress/Playwright) or structural Unit testing definitions exist natively in `package.json` configurations.
* **Rate Limiting Gaps / Caching:** While `express-rate-limit` is actively installed, advanced request caching mechanisms (like Redis) are absent, meaning high-traffic routes (like raw `GET /menu`) will persistently ping MongoDB.
* **Image Processing Optimization:** Directly uploading via `multer` to Cloudinary needs careful implementation checks to ensure oversized raw assets inherently have constraints enforced natively prior to transit. 

---

## 📈 11. Future Improvements

* **Performance: Implement Redis** Integrates seamlessly with MongoDB arrays for aggressively speeding up invariant requests (Menu catalogues, Active Branch locations via geospatial queries).
* **Architecture: WebSockets Migration** Transitioning critical tracking paths away from REST polling towards generic WebSocket channels for instantly syncing updates straight from the kitchen (Admin) to the user (Client).
* **Architecture: Monorepo Bootstrapping** Transitioning to a strict monorepo layout leveraging tools like **Nx** or **Turborepo** would permit sharing TypeScript models and typings fluidly between `server/models`, `admin/`, and `client/`.
* **Security & Observability**: Introduce external logging logic (Datadog or Sentry) to catch runtime anomalies inside the Node instance, alongside robust Unit Tests mapping intricate Edge Cases during multi-branch interactions.
