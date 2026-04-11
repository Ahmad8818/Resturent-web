# Dinora SaaS - Enterprise Restaurant Management System

[![Tech Stack](https://img.shields.io/badge/Stack-Node%20%7C%20React%20%7C%20MongoDB-blue)](https://github.com/Ahmad8818/Resturent-web)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg)](https://github.com/Ahmad8818/Resturent-web/graphs/commit-activity)

A production-grade, multi-tenant Restaurant SaaS Platform designed for high-scale enterprise operations. Inspired by global systems like **KFC** and **Albaik**, Dinora orchestrates complex workflows from customer order placement to kitchen fulfillment and inventory reconciliation.

---

## 1. Project Overview
Dinora is a comprehensive Full-Stack SaaS solution that streamlines restaurant operations across multiple branches. It provides a unified platform for customers to order via various channels and for staff to manage fulfillments through specialized dashboards.

- **Real-World Analogy**: Operates exactly like a digital KFC ecosystem where centralized inventory, branch-specific menus, and multi-role staff hierarchies must move in perfect synchrony.
- **Target Users**: Multi-branch restaurant chains, Cloud Kitchens, and Enterprise Food Groups.

---

## 2. Key Features
- **Hybrid Ordering Engine**: Native support for Dine-In (Table-mapped), Takeaway, and Online Delivery.
- **Micro-Inventory Precision**: Atomic stock deduction with automated rollback mechanisms on cancellation.
- **Multi-Role RBAC**: 6+ specialized roles (Admin, Manager, Kitchen, Waiter, Delivery, Customer).
- **Payment Strategy Integration**: Unified interface for COD, Stripe (Credit Card), and Bank Transfers.
- **Tenant Isolation**: Secure branch context resolution via specialized middleware.
- **Idempotent API Design**: Prevention of double-orders and duplicate payments.

---

## 3. System Architecture
Dinora follows a decoupled, three-tier architecture ensuring scalability and independent deployment.

### High-Level Request Flow
`Customer App` → `API Gateway (Express)` → `Service Layer` → `Persistence (MongoDB)`  
`Payment Webhooks (Stripe)` → `Idempotency Check` → `Inventory Service` → `Confirmation State`

### Component Separation
- **`/server`**: Headless RESTful API powered by Node.js and TypeScript.
- **`/client`**: High-performance consumer-facing React application.
- **`/admin`**: Enterprise dashboard for operational management and staff workflows.

---

## 4. Backend Architecture
The backend is built using the **Enterprise Service-Repository Pattern**, ensuring business logic is isolated from transport and persistence layers.

### Directory Structure
```text
server/src/
├── controllers/    # Transport layer (Request validation, Response shaping)
├── services/       # Domain logic (Business rules, Integrations)
│   ├── payment/    # Strategy Pattern implementations (Stripe, COD, Bank)
├── repositories/   # Data access layer (MongoDB/Mongoose operations)
├── models/         # Schema definitions and Type definitions
├── middleware/     # Tenancy, RBAC, and Security enforcement
```

### Core Design Patterns
- **Strategy Pattern**: Abstracting payment providers to allow seamless addition of new payment methods without modifying core order logic.
- **Service Layer Architecture**: Thick services, thin controllers. Ensures testability and code reuse.
- **Atomic Operations**: Utilizing MongoDB `$inc` for inventory safety, avoiding race conditions during high-volume flash sales.

---

## 5. Payment Flow
Dinora manages complex payment lifecycles through a state-machine approach.

### 💳 Stripe Flow (Event-Driven)
1. **Initiation**: Order is created in `pending_payment` state; inventory is **validated** but not deducted.
2. **Handoff**: A Stripe Checkout Session is generated and returned to the client.
3. **Execution**: User pays on Stripe's secure infrastructure.
4. **Resolution**: Stripe Webhook triggers the `order.payment.succeeded` event.
5. **Finalization**: `InventoryService` atomically deducts stock; order moves to `paid` and enters the kitchen queue.

### 💵 COD (Cash on Delivery)
- Instant order creation + immediate stock reservation to prevent overselling.

### 🏦 Bank Transfer
- Order held in `pending_verification`. Stock is Reserved → Staff manually verifies receipt → Order is Released.

---

## 6. RBAC & Tenancy System
Dinora implements a robust **Role-Based Access Control** system integrated with **Branch Isolation**.

| Role | Permissions |
| :--- | :--- |
| **Admin** | Full system control, analytics, multi-branch overview. |
| **Manager** | Branch-specific overrides, staff management, inventory restocking. |
| **Kitchen** | Real-time order fulfillment pipeline (Preparing → Ready). |
| **Waiter** | Table management, Dine-In specific order handling. |
| **Delivery** | Route management and order completion. |
| **User** | Ordering, live tracking, and order history. |

### Branch Isolation Logic
Every request is intercepted by the `tenantContext` middleware, which resolves the `branchId` from either the user profile, request headers, or geographic context, ensuring data never leaks between branches.

---

## 7. Frontend Architecture
Both Client and Admin apps utilize a modern React ecosystem.

- **State Management**: `React Query` for server-state synchronization and caching.
- **Real-time UX**: Polling-based order tracking and status badges for instant feedback.
- **Responsive Core**: Mobile-first design focusing on high-speed ordering flows.
- **Role-Based Views**: The Admin app dynamically renders distinct UI panels based on the staff role (e.g., Kitchen staff see a "KDS" view while Managers see "Analytics").

---

## 8. API Design
Example of the high-level API architecture:

- `POST /api/orders`: Unified endpoint for all order types with idempotency support.
- `GET /api/orders/:id/track`: Public-friendly tracking endpoint with guest support.
- `POST /api/payments/webhook`: Secure, signed webhook handler for Stripe events.
- `PATCH /api/admin/inventory`: Manual stock adjustments with audit logging.

---

## 9. Environment Variables
To run Dinora in production, the following variables must be configured:

```env
# Server
PORT=3000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Client/Admin
VITE_API_URL=https://api.your-system.com
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

---

## 10. Deployment
Dinora is designed for cloud-native deployment.

- **Vercel**: Currently deployed as Serverless Functions (Backend) and Static SPAs (Frontend).
- **Future Roadmap**: Moving to AWS ECS/Kubernetes for long-running processes (WebSockets) and enhanced vertical scaling.

---

## 11. Security & Reliability
- **Idempotency**: Prevents duplicate charges if a user clicks "Order" twice or a network retry occurs.
- **Atomic Inventory**: Guaranteeing that stock can never drop below zero even under extreme concurrency.
- **Webhook HMAC Validation**: Ensures only verified Stripe events can trigger domestic inventory changes.
- **Sanitized RBAC**: Every controller action is wrapped in role-enforcement middlewares (`protect`, `restrictTo`).

---

## 12. Challenges Solved
- **Race conditions**: Solved by moving from "Read-Then-Write" stock updates to atomic `$inc` updates.
- **Stock Inconsistency**: Implemented a "Compensating Transaction" pattern to restore stock immediately if a payment gateway handoff fails.
- **Serverless Limitations**: Optimized cold-start times and implemented stateless authentication to thrive in Vercel's environment.

---

## 13. Future Improvements
- **Real-time Engine**: Transitioning from Polling to WebSockets (Socket.io) for instant kitchen notifications.
- **Predictive Analytics**: Implementing AI-driven heatmaps for popular branch items.
- **Offline POS**: Progressive Web App (PWA) support for local branch survival during internet outages.

---

## 14. Conclusion
Dinora represents a mature, production-ready SaaS infrastructure. By leveraging established design patterns (Strategy, Repository) and prioritizing transactional integrity (Atomics, Idempotency), the system provides an enterprise-grade foundation capable of serving thousands of orders daily with zero data loss.

---
**Maintained by the Dinora Engineering Team.**
