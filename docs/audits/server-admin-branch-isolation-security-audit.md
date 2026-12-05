# RMS Server, Admin, Branch Isolation and Security Audit

**Audit date:** 2026-11-26
**Repository:** Ahmad8818/Resturent-web
**Scope:** Backend, admin dashboard, customer application structure, MongoDB models, API integrations
**Audit mode:** Read-only static audit plus read-only builds/type checks

## A. Executive Summary

### Overall server condition

The backend is a large Express 5/Mongoose TypeScript application with a modular structure. It contains several branch-aware implementations, but branch and tenant isolation is not centralized. It mixes at least four authorization and context mechanisms:

- `protect` with `resolveBranchId`
- `authenticateAndAuthorize` with enterprise tenant/branch validation
- `tenantMiddleware`
- `enforceBranchScope`
- ad-hoc `req.user.branchId`, request headers and `DEFAULT_BRANCH_ID`

The TypeScript check passes (`npm run type-check` in `server`). This does **not** establish runtime security or isolation correctness.

### Overall admin condition

The admin dashboard is a Vite/React/React Query application. The production build passes. It has a broad branch context and mostly includes branch IDs in React Query keys, but branch state is persisted inconsistently (`selectedBranchId` is used by the live context and interceptor; older code and logout behavior refer to `lastSelectedBranchId`). Several modules use only the request interceptor for context while others also pass branch IDs as parameters.

### Most serious issues

1. Public branch and public menu flows are susceptible to cross-tenant access or accidental tenant mixing.
2. Login responses omit `branchId` and `restaurantId`, while the admin context depends heavily on current-user metadata stored in local storage.
3. Object-level operations on coupons, refunds, delivery records, report exports and public order details do not consistently revalidate branch/tenant ownership.
4. Inventory mutations are inconsistent: list operations use the selected branch header, but update/restock/deduct/delete operations often ignore the selected branch header and use `req.user.branchId` or a default branch.
5. WebSocket authentication reads `decoded._id`, but access-token payloads contain `decoded.id`, so socket user and branch context can be incorrect.
6. Product creation and menu mutations do not prove that every combination of restaurant, branch and category belongs together.
7. A public order detail/status endpoint exposes or validates order identifiers without a consistent branch lifecycle.

### Main reasons for branch data mixing

The code evidence indicates that mixing is not attributable to a single cache bug. The likely root causes are:

- `resolveBranchId` gives body IDs priority over authenticated user scope.
- Some middleware resolves branch context, while many controllers ignore `req.branchId` and use independent fallback logic.
- `enforceBranchScope` is used inconsistently and has a separate behavior model from `protect` and `authenticateAndAuthorize`.
- The admin interceptor has special priority logic that is not the same as backend resolution logic.
- "All branches" (`all`) is allowed for admins on the frontend, but modules interpret absence/`all`/default differently.
- Some queries omit branch and tenant filters.
- React Query keys include branch IDs in many modules, but slow responses may still be component-dependent and not all modules use branch-keyed caching.

### Production readiness risks

NOT VERIFIED / BLOCKED: No isolated database or authentication fixtures were available, and no runtime API tests were executed. Source evidence is strong enough to classify many issues as likely or confirmed static defects, but runtime exploitability should be verified in staging.

## B. System Architecture Map

### Repository layout

- Backend: `server/`
- Admin dashboard: `admin/`
- Customer application: `client/`
- Database: MongoDB/Mongoose
- Shared deployment: root contains separate Vite apps and a separate Node server

### Backend architecture

- Entry point: `server/src/server.ts`
- Express application: `server/src/app.ts`
- Runtime framework: Express 5.2.1
- Language: TypeScript 5.8.3
- Database: Mongoose 8.13.2
- Auth: JWT access/refresh tokens
- Real-time: Socket.IO
- Queue: BullMQ
- Cache/coordination: Redis/ioredis
- Payments: Stripe
- Storage: Cloudinary
- Validation: Zod plus custom middleware
- Security packages: Helmet, CORS, express-rate-limit

The backend mounts both `/api/v1` and `/api` on the same route sets. Public routes are mounted at `/api/public` and `/api/v1/public`.

### Admin architecture

- Entry point: `admin/src/main.tsx`
- Routing: `admin/src/App.tsx`
- State: React context plus TanStack React Query
- HTTP: shared Axios instance in `admin/src/config/api.ts`
- Branch state: `admin/src/context/BranchContext.tsx`
- Authentication state: `admin/src/context/AuthContext.tsx`
- API services: `admin/src/services/*.ts`
- Query hooks: `admin/src/hooks/**/*.ts`

The admin build succeeded. Vite reported a large bundle warning and mixed dynamic/static API module imports; these are maintainability/performance observations, not branch-isolation findings.

### Authentication flow

1. Login returns access and refresh tokens.
2. Cookies and bearer tokens are supported.
3. `protect` verifies the access token and loads the current user.
4. `authenticateAndAuthorize` additionally loads the role reference and derives restaurant and branch context.
5. Many older routes use `protect`.
6. Branch routes use `authenticateAndAuthorize`.
7. Report routes use `protect` followed by `tenantMiddleware`.

The system has two live middleware generations. Their request-context rules differ.

### Tenant and branch context flow

The intended request lifecycle is:

Admin/manager page → BranchContext → Axios params/header → Express middleware → route → controller → service/repository → MongoDB query.

In practice, branch scope is established by:

- `resolveBranchId`
- `authenticateAndAuthorize`
- `tenantMiddleware`
- `enforceBranchScope`
- controller-local headers
- service-local branches
- model-level branch fields

No single function owns the full policy. This is the architectural origin of inconsistent and intermittent behavior.

## C. Database and Models Audit

### User

`server/src/models/User.ts`

- Tenant: `restaurantId`
- Branch: `branchId`
- Role: enum, plus `roleRef`
- `branchId` and `restaurantId` default to `null`
- There is no compound tenant/branch index on User.
- Email is globally unique, which is appropriate for login but does not prove multi-tenancy.
- The schema does not model a user's multiple branches.

**Concern:** `managerScope` is used in staff logic but is not declared in the core `IUser` interface/schema. Evidence shows it is added by staff creation or repository projections, but the model contract is unclear.

### Restaurant

`server/src/models/Restaurant.ts`

- Owner reference
- Subscription and active status
- Name and slug are globally unique
- Owner index

Restaurant is the tenant boundary.

### Branch

`server/src/models/Branch.ts`

- Required `restaurantId`
- Required location/contact/capacity fields
- Branch active status
- No compound unique name constraint
- Restaurant index on `restaurantId`

Cross-tenant branch assignment is not guaranteed by schema alone.

### Order

`server/src/modules/order/order.model.ts`

- Required `restaurantId`
- Required `branchId`
- User, table, item, payment and delivery fields
- Branch and restaurant indexes exist, but no compound `{ restaurantId: 1, branchId: 1 }` index is confirmed in the displayed model section.

**Concern:** The public status endpoint selects no ownership fields. Public order detail fetches by ID/code and is only owner/admin-gated for orders with a user.

### MenuItem

`server/src/modules/product/product.model.ts`

- Required restaurant and branch
- Category reference
- Availability and cost cache fields
- Compound restaurant/branch index

The main integrity risk is cache fields that are recalculated asynchronously.

### Inventory

`server/src/modules/inventory/inventory.model.ts`

- Required restaurant and branch
- SKU has a global unique index
- Compound restaurant/branch indexes exist

**Confirmed model concern:** SKU should normally be tenant/branch scoped if different restaurants are allowed to define their own SKU. The global unique index prevents independent tenants/branches from using the same SKU.

### StaffProfile

`server/src/modules/staff/staff.model.ts`

- Required restaurant and branch
- Unique user
- Unique employee code globally
- Optional sparse unique CNIC globally

Employee code/CNIC uniqueness may unintentionally cross tenant boundaries.

### Reports and exports

`server/src/modules/reports/export.model.ts`

- Both restaurant and branch fields
- Export status
- Creator reference

`getReportExportStatus` does not filter the export record by restaurant or branch.

## D. Backend API Audit

### Authentication middleware

#### `protect`

`server/src/middleware/protect.ts`

- Verifies JWT
- Loads user
- Checks status
- Calls `resolveBranchId`

It does not itself validate `req.branchId` against the authenticated user's assigned branch or tenant. Downstream code must do so.

#### `resolveBranchId`

`server/src/utils/resolveBranchId.ts`

Candidate priority:

1. body `branchId`
2. query `branchId`
3. `x-branch-id`
4. user's `branchId`
5. `DEFAULT_BRANCH_ID`

The first valid ObjectId wins.

**LIKELY finding:** This order is unsafe for write routes protected only by `protect`. An authenticated caller can supply a body branch ID and influence `req.branchId` even if the downstream route does not use `enforceBranchScope`.

#### `authenticateAndAuthorize`

`server/src/middleware/authenticateAndAuthorize.ts`

- Stronger than `protect` for branch routes
- Admin branch is selected from header/query/token
- Non-admin roles are forced to `user.branchId`
- Branch is checked against restaurant

This middleware is confirmed safer for the branch routes that use it.

#### `tenantMiddleware`

`server/src/middleware/tenant.middleware.ts`

- Reads tenant from header/cookie/query or user context
- Admin ownership is not verified for arbitrary tenant IDs supplied in headers
- Non-admin users are checked against their branch tenant

**LIKELY finding:** The admin branch is trusted for tenant ID supplied by header when the middleware is used; downstream route does not necessarily prove restaurant ownership.

### Role behavior

`restrictTo` only checks a role. It does not check object ownership or branch assignment. It must be combined with a scoped query/filter.

`enforceBranchScope`:

- Admin: branch header only, no tenant automatic filter.
- Manager: restaurant filter, branch filter only for branch-scoped managers.
- Other staff: user restaurant and branch.

The owner/admin distinction differs across middleware and is not fully expressed in a single model.

## E. Multi-Branch Root Cause Report

### RMS-SRV-001 — Public branch endpoint exposes all active branches

- **Category:** Cross-tenant data exposure
- **Severity:** Critical
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Public branches
- **Exact paths:** `server/src/routes/publicRoutes.ts:82-112`
- **Related endpoint:** `GET /api/public/branches`, `GET /api/public/branches/:id`
- **Related model:** `Branch`

**Root cause**

`getPublicBranches` calls `BranchModel.find({ isActive: true })` without a `restaurantId` filter, despite comments claiming restaurant scoping.

**Failing execution path**

Public request → public route → no tenant middleware → global branch query → all active branches.

**Business/security impact**

Branches from all tenants can be returned to a customer. The location and operating data may expose contact, address and capacity information.

**Recommended fix**

Resolve and validate a public tenant identifier. Filter every public branch query by that tenant. If a truly global discovery endpoint is intentional, define it explicitly and return only approved public fields.

**Regression tests**

- Tenant A public branch list excludes Tenant B.
- Public branch ID for Tenant B is rejected for Tenant A context.
- Public response fields do not expose unintended private data.

### RMS-SRV-002 — Public menu requires caller-provided branch context

- **Category:** Branch isolation
- **Severity:** High
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Public menu
- **Exact paths:** `server/src/modules/product/product.service.ts:11-47`, `server/src/routes/publicRoutes.ts:136-152`
- **Related endpoint:** `GET /api/public/menu`
- **Related model:** MenuItem, Branch

**Root cause**

The public menu service requires a branch ID but does not prove that the supplied branch belongs to the intended public tenant. It then loads by branch and restaurant independently.

**Recommended fix**

Derive a tenant-scoped branch allowlist, validate header/query branch against it, and fail closed. Do not return an empty list if tenant context is missing unless an explicit global public mode is intentionally supported.

**Regression tests**

- Branch A1 request with Tenant B context is rejected.
- Menu item from Branch A2 is not returned for A1.

### RMS-SRV-003 — Login response omits branch and restaurant context

- **Category:** Client context bootstrap
- **Severity:** Critical
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Authentication/admin state
- **Exact paths:** `server/src/controllers/authController.ts:180-205`, `admin/src/context/AuthContext.tsx:35-75`, `admin/src/context/BranchContext.tsx:542-720`
- **Related endpoint:** `POST /api/auth/login`

**Root cause**

The login response stores only `_id`, `name`, `email`, `role`, and `avatar` in `response.data.user`. It does not return `restaurantId` or `branchId`. The admin stores this incomplete object in `currentUser`. BranchContext initially sees no assigned branch and therefore loads branches and may select a first/default branch.

**Falling execution path**

Login → incomplete currentUser → BranchProvider refresh → branch API response → role/branch lock check cannot use missing branch → admin/default or first branch selection.

**Business impact**

Incorrect branch selection after login, mixed branch state, and a stale or tenant-wrong first branch.

**Recommended fix**

Return a canonical current-user object with `_id`, role, status, restaurant and effective branch/manager scope. BranchContext should not accept a selected branch that is not in the returned available branch set. Add `GET /auth/me` bootstrap that always resolves assignments from server data.

**Regression tests**

- Manager login immediately locks to assigned branch.
- Waiter/staff login immediately locks to assigned branch.
- Admin refresh restores only an authorized branch.
- Cross-tenant branch ID is absent from available branches.

### RMS-SRV-004 — Request interceptor and backend disagree on branch priority

- **Category:** Branch context propagation
- **Severity:** Critical
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Admin API client/backend middleware
- **Exact paths:** `admin/src/config/api.ts:29-75`, `server/src/utils/resolveBranchId.ts:4-21`

**Root cause**

The admin chooses `config.params.branchId`, then `user.branchId`, then `selectedBranchId`. The backend chooses body, query, header, assigned user branch, default. This produces different contexts for GET and write operations.

**Intermittent behavior**

A selected branch can appear correct while a write request uses a stale body/query branch or a stale user object. Conversely, a stale Axios response can remain visible until React Query is invalidated.

**Recommended fix**

Create one server-side branch resolver and stop trusting separate client headers for writes. The Axios interceptor should send exactly one selected branch field, and the backend should derive all authorization from the authenticated user, then validate the requested branch.

**Regression tests**

- Param/header/body disagreement is rejected or safely normalized.
- Manager cannot select another branch with a parameter.
- Switching branch changes every request and never reuses old query data.

### RMS-SRV-005 — Inventory mutations ignore selected branch

- **Category:** Branch authorization/data integrity
- **Severity:** Critical
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Inventory
- **Exact paths:** `server/src/modules/inventory/inventory.controller.ts:31-152`
- **Related endpoints:** `/api/inventory/:id/restock`, `/deduct`, PATCH/DELETE `/:id`, batch operations

**Root cause**

Several inventory mutation handlers derive branch solely from `req.user.branchId` or `DEFAULT_BRANCH_ID`. They do not read the selected branch header used by list operations.

**Execution path**

Admin in Branch A changes UI to Branch B; list requests use header B, but restock/update requests use A? In the implementation, fallback is `req.user.branchId` or default, so for admins with no assigned branch they use default instead of header. This can mutate or fail against an unintended branch.

**Recommended fix**

For every inventory mutation, resolve and validate the selected branch against authenticated ownership, then include both `_id` and branch in `findOne/findOneAndUpdate`. Remove the default branch fallback for authenticated mutations.

**Regression tests**

- Admin restocks Branch A and cannot mutate Branch B item ID.
- Branch manager mutation cannot cross branch.
- Direct mutation with manipulated item ID is rejected.

### RMS-SRV-006 — Public order detail lookup bypasses branch scope

- **Category:** IDOR/BOLA
- **Severity:** High
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Orders
- **Exact paths:** `server/src/modules/order/order.repository.ts:116-129`, `server/src/modules/order/order.controller.ts:300-327`
- **Related endpoints:** `GET /api/orders/:id`

**Root cause**

`findByIdOrCode` queries by ID/code alone. The controller only compares the order's user to the authenticated user or allows admin. It does not check branch or restaurant for a manager or staff role. The public route can also reach guest dine-in orders.

**Recommended fix**

Use an ownership filter in the repository before response population. Include tenant and branch for authenticated staff and manager access. Keep a narrowly designed public status payload but not a full order detail endpoint.

**Regression tests**

- A1 manager cannot fetch A2 order.
- A1 user cannot fetch Tenant B order.
- Guest order status exposes only the approved public fields.

### RMS-SRV-007 — Refund detail and mutation operations lack branch ownership

- **Category:** IDOR/cross-branch writes
- **Severity:** Critical
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Refunds
- **Exact paths:** `server/src/modules/refund/refund.controller.ts:55-120`, `server/src/modules/refund/refund.service.ts:68-75,108-192`
- **Related endpoints:** `GET/PATCH /api/refunds/:refundId`

**Root cause**

List endpoints use branch context, but `getRefundById`, approve and reject accept only a refund ID and perform `findById` or `findByIdAndUpdate` without a branch filter.

**Impact**

Admin or manager can read or approve a refund belonging to another branch if the ID is known.

**Recommended fix**

Pass both branch and restaurant scope to refund methods and use `findOne({ _id, branchId, restaurantId })` or equivalent update filters.

**Regression tests**

- A1 manager cannot fetch/refuse/approve A2 refund.
- B tenant refund ID is rejected by A tenant.

### RMS-SRV-008 — Coupon detail/update/delete lacks ownership filter

- **Category:** IDOR/cross-tenant writes
- **Severity:** High
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Coupons
- **Exact paths:** `server/src/modules/coupon/coupon.controller.ts:150-202`, `server/src/modules/coupon/coupon.service.ts:193-207`
- **Related endpoints:** `GET/PATCH/DELETE /api/coupons/:couponId`

**Root cause**

The coupon ID is used directly with `findById`, `findByIdAndUpdate` and `findByIdAndDelete`. The routes attach branch context, but the object operations do not include branch/restaurant ownership.

**Recommended fix**

Use a scoped coupon filter and validate branch membership during create/update/delete.

**Regression tests**

- A1 manager cannot update Tenant B/A2 coupon.
- Coupon code is unique within tenant/branch scope according to policy.

### RMS-SRV-009 — Report export status is not tenant/branch scoped

- **Category:** Data exposure
- **Severity:** Critical
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Report exports
- **Exact paths:** `server/src/modules/reports/reports.controller.ts:360-405`
- **Related endpoint:** `GET /api/reports/export/:id`

**Root cause**

The export ID is fetched with `findById(id)` without checking `restaurantId`, `branchId`, or creator. An authenticated manager/admin can potentially read another tenant's export metadata or future download URL.

**Recommended fix**

Filter by `_id`, `restaurantId` and allowed branch scope. Verify the download URL is not stored for an unauthorized context.

**Regression tests**

- A1 manager cannot fetch A2 export.
- Admin cannot fetch export outside owned restaurant.

### RMS-SRV-010 — Product update/delete repository is not scope-safe at persistence

- **Category:** Cross-branch write
- **Severity:** High
- **Confidence:** Medium
- **Verification status:** CONFIRMED for static behavior / runtime NOT TESTED
- **Affected module:** Menu/products
- **Exact paths:** `server/src/modules/product/product.service.ts:214-245`, `server/src/modules/product/product.repository.ts:93-105`

**Root cause**

The service first checks a branch-scoped filter, but then calls `updateById(id, body)` or `deleteById(id)` after the ownership check. The update/delete repository methods do not themselves include branch/restaurant filters.

**Impact**

This is safe in the current service only if no race or query bug changes ownership between the check and update. It is nevertheless a TOCTOU-prone and reusable unsafe pattern.

**Recommended fix**

Make update/delete repository methods require scoped filter, rather than a bare ID. Include `{ _id, restaurantId, branchId }` in the persistence operation.

**Regression tests**

- Concurrent branch reassignment does not permit cross-branch update.
- Direct repository call with bare ID is impossible or rejected.

### RMS-SRV-011 — Product create can combine mismatched restaurant and branch

- **Category:** Data integrity
- **Severity:** High
- **Confidence:** Medium
- **Verification status:** LIKELY
- **Affected module:** Menu/products
- **Exact paths:** `server/src/modules/product/product.controller.ts:55-90`, `server/src/modules/product/product.service.ts:206-225`

**Root cause**

Creation uses `restaurantId` from `req.user.restaurantId` or an `x-restaurant-id` header, while branch comes from header or assigned branch. It does not explicitly validate that the branch belongs to the chosen restaurant.

**Recommended fix**

Resolve branch first, load its `restaurantId`, and derive restaurant ownership from the branch. Reject mismatches between request tenant and branch.

### RMS-SRV-012 — WebSocket token field mismatch

- **Category:** Real-time authorization
- **Severity:** High
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Socket.IO
- **Exact paths:** `server/src/websocket/socketManager.ts:42-56`, `server/src/utils/generateToken.ts:28-42`

**Root cause**

Access payload uses `id`, `role`, `restaurantId`, `branchId`. Socket middleware reads `decoded._id` and `decoded.branchId`. `_id` is undefined; branch is read but user identity is wrong.

**Impact**

User-specific rooms use `socket.id` fallback, while branch rooms may rely on stale JWT branch context or `default`. New order and status events are emitted to role/branch rooms.

**Recommended fix**

Read `decoded.id`, reload current user server-side, verify tenant and branch, and join rooms only after server validation.

**Regression tests**

- Socket with Tenant A/A1 token joins only A1 rooms.
- Socket cannot join arbitrary rooms.
- JWT user reassignment to a branch after login is reflected.

### RMS-SRV-013 — Public endpoint exposes all branches instead of tenant scope

Already documented as RMS-SRV-001. It is a direct implementation of permissive public mode.

### RMS-SRV-014 — `all` branch state semantics vary

- **Category:** Cross-branch aggregation
- **Severity:** High
- **Confidence:** High
- **Verification status:** CONFIRMED (source evidence)
- **Affected module:** Admin dashboard and backend
- **Exact paths:** `admin/src/context/BranchContext.tsx:542-720`, `server/src/utils/security.ts:24-60`

**Root cause**

Some code treats `all` as no branch filter. `enforceBranchScope` can allow admins to see all branches and managers with restaurant scope to omit branch. This is an intentional restaurant-wide mode in some modules, but it is also the source of dashboards combining data if a selected branch state leaks across modules.

**Recommended fix**

Define separate policies:

- `unrestricted_tenant` for explicitly authorized tenant-wide reports
- `single_branch`
- `manager_assigned_branch`

Never infer policy from a string alone.

## F. Admin API and State Management Audit

### Axios and authentication

- Shared Axios instance: `admin/src/config/api.ts`
- Bearer token from local storage
- Cookie credentials enabled
- Refresh-token rotation is not shown; endpoint refresh is present
- Branch header: `x-branch-id`
- Restaurant header: `x-restaurant-id`
- 401 refresh queue with failed request replay

**Risk:** Failed request replay may replay a request after branch selection changed because `originalRequest` is mutated/reused and branch context may differ from the original request. This is not confirmed as data mixing but is a race risk.

### Branch context

The branch provider:

- Restores `selectedBranchId`
- Locks non-admin users to `user.branchId`
- Defaults admin to first available branch
- Uses React state

The active implementation stores `selectedBranchId`, while earlier blocks use `lastSelectedBranchId`. Logout clears only `lastSelectedBranchId`, not `selectedBranchId`. A stale `selectedBranchId` can remain after logout, although user and token are removed.

**Confirmed inconsistency:** branch storage keys differ between code sections.

### React Query

Many dashboard, order, inventory and analytics hooks key requests by branch. This is a positive control. However:

- Several hooks do not include `selectedBranchId` in mutation payload or invalidation scope.
- The dashboard analytics hooks use branch in the key and service.
- `useLiveOrders` includes branch in the key and 20-second polling.
- Global default `staleTime` is 5 minutes, while per-query stale values vary.
- Mutations often invalidate broad query prefixes rather than only branch scope.

### In-flight race

React Query can prevent an old query from rendering by a branch-keyed cache, but the code does not verify every component. If a response arrives after branch switch and a component is not branch-keyed, it can overwrite local state. The code evidence for branch-keyed dashboard hooks is strong, but no exhaustive module-by-module race test was run.

### Missing branch propagation

Some pages use local branch state or read their own branch variables instead of the shared BranchContext. `TablesView` is an example. This can lead to widgets within the same admin using different branch scope models.

## G. Security Audit

### Authentication

- Access/refresh JWT implementation is present.
- Password hashing uses bcrypt with cost 12 in schema save hook.
- Login has brute-force lockout.
- Password reset uses one-time OTP.
- Refresh tokens are stored in user document.
- Logout clears cookies and refresh token server-side.

**Concern:** Login/refresh response handling stores access tokens and refresh tokens in local storage. XSS can expose them. This is not a branch leak but increases account compromise risk.

### Authorization

- Role RBAC exists.
- Branch-specific middleware exists in stronger branch routes.
- Object-level authorization is inconsistent.
- Managers can have branch or restaurant scope depending on `managerScope`.
- Some staff fields rely on `managerScope`, which is not part of all user response contracts.

### Critical API issues

- Public branch cross-tenant exposure.
- Coupon/refund/report export direct-ID operations.
- Public order detail scope gap.
- Delivery operations find/update by delivery ID without order ownership.
- Inventory mutations use default/fallback branch.
- Product update repository split.

### MongoDB security

No evidence of direct string-to-Mongo query injection in validated routes. However, use of spread objects and ad-hoc query construction may produce unsafe `$or` or filter precedence.

### CORS and HTTP

- CORS is allowlist-based.
- Credentials enabled.
- Allowed origins are environment variables or local defaults.
- Helmet enabled.
- Global rate limiter enabled.
- API cache headers disabled in app middleware.
- CSRF: not implemented explicitly. Because cookies are `sameSite=lax` and bearer auth is also used, CSRF risk depends on deployment, but there is no origin validation beyond CORS.

### Sensitive data

- Auth responses correctly omit password and OTP in normal `getMe`.
- Login may not include tenant/branch data.
- Webhook and payment data require separate verification.
- Several debug `console.log` statements print cart and order information.
- OTPs are generated and stored; no evidence of OTP hashed at rest.

### File upload

Multer and Cloudinary are used. Mime/type and size restrictions should be verified in `multer.ts` and route schema. Static inspection is not sufficient to confirm all routes reject dangerous files.

### WebSocket

- JWT verified.
- Room names include branch.
- No room join by arbitrary client ID from socket events.
- Token payload mismatch reduces identity correctness.
- Socket middleware does not reload user and verify current assignment.
- Admin socket branch room may be stale if JWT payload branch is not refreshed.

### Background jobs

- Reservation cleanup and expiry cron are started.
- BullMQ report queue is configured.
- Some report jobs are commented out.
- Queue payload includes export/tenant IDs but the export status operation lacks ownership.

## H. API-to-Database Trace Matrix

| Method | Actual path | Route/controller/service | Model | Auth | Tenant scope | Branch scope | Issues | Status |
|---|---|---|---|---|---|---|---|---|
| GET | `/api/public/branches` | publicRoutes/getPublicBranches | Branch | Public | Missing | Missing | Returns all active tenants | Confirmed |
| GET | `/api/public/branches/:id` | publicRoutes/getPublicBranchById | Branch | Public | Missing | ID only | Cross-tenant public branch by ID | Confirmed |
| GET | `/api/public/menu` | product routes/controller/service | MenuItem | Public | Branch-derived in service | Caller branch | Tenant/branch mismatch risk | Likely |
| POST | `/api/auth/login` | authRoutes/authController | User | Public | No response tenant | No response branch | Context bootstrap incomplete | Confirmed |
| GET | `/api/branches` | branchRoutes/authenticateAndAuthorize/getAllBranches | Branch | Enterprise auth | Derived/validated | Admin or assigned non-admin | Strongest middleware, verify runtime | Likely |
| GET | `/api/orders` | orderRoutes/protect/getAllOrders/OrderService | Order | admin/manager/etc | `enforceBranchScope` | Header | Manager scope depends on managerScope | Likely |
| GET | `/api/orders/stats` | orderRoutes/protect/getOrderStats | Order | admin/manager | `enforceBranchScope` | Header | Header ignored for branch-scoped manager | Verified static |
| GET | `/api/orders/:id` | orderRoutes/getOrder/OrderRepository | Order | Optional | Missing | Missing | Public/IDOR scope gap | Confirmed |
| PATCH | `/api/orders/:id/status` | orderRoutes/protect/OrderService | Order | admin/manager | enforce branch scope | Header/user | Direct status scope mostly enforced | Likely |
| GET | `/api/analytics/overview` | analyticsRoutes/protect/restrictTo/service | Order/MenuItem | admin/manager | Branch only | `req.branchId`/default | Missing tenant in all analytics queries | Likely |
| GET | `/api/menu` | productRoutes/controller/service | MenuItem | Public in route | Branch's restaurant | Caller/header | Better than most public flows | Likely |
| POST | `/api/menu` | protect/restrictTo/controller/service | MenuItem | admin/manager | Header/user fallback | Header/user fallback | Mismatched restaurant/branch possible | Likely |
| PATCH/DELETE | `/api/menu/:id` | protect/restrictTo/service/repository | MenuItem | admin/manager | Scope check then bare update/delete | Scope check then bare update/delete | Persistence operation must retain scope | Confirmed pattern |
| GET | `/api/inventory` | inventoryRoutes/protect/getInventoryItems | InventoryItem | admin/manager | `enforceBranchScope` | Header | Tenant/branch mostly checked | Likely |
| PATCH/DELETE | `/api/inventory/:id` | inventoryRoutes/controller/service | InventoryItem | admin/manager | Missing/partial | User/default, not header | Selected branch ignored | Confirmed |
| GET | `/api/reports/sales` | reportsRoutes/protect/tenantMiddleware/service | Order | admin/manager | tenantMiddleware | req.branchId/user fallback | Branch validation incomplete for manager | Likely |
| POST | `/api/reports/export` | reportsRoutes/controller/job | ReportExport | admin/manager | tenant and branch context | Context | Queue ownership source should be revalidated | Likely |
| GET | `/api/reports/export/:id` | reportsRoutes/controller | ReportExport | admin/manager | Missing | Missing | Direct ID exposure | Confirmed |
| GET | `/api/refunds/:refundId` | refundRoutes/protect/refundService | Refund/Order | admin/manager | Missing | Missing | Cross-branch direct lookup | Confirmed |
| PATCH | `/api/refunds/:refundId/approve` | refundRoutes/protect/refundService | Refund/Order | admin/manager | Missing | Missing | Cross-branch approval | Confirmed |
| GET | `/api/coupons/:couponId` | couponRoutes/protect/couponController | Coupon | admin/manager | Missing | Missing | Direct coupon ID exposure | Confirmed |
| PATCH/DELETE | `/api/coupons/:couponId` | couponRoutes/protect/couponService | Coupon | admin/manager | Missing | Missing | Cross-branch mutation | Confirmed |
| POST | `/api/delivery/*` | delivery routes/service | Delivery/Order | role routes | Missing in several methods | Tracking IDs | Direct tracking/order mutations | Likely |

## I. Functional and Regression Test Matrix

### Fixtures

- Tenant A
  - Restaurant A
  - Branch A1
  - Branch A2
- Tenant B
  - Restaurant B
  - Branch B1
- Users
  - Owner A (admin)
  - Manager A1 branch scope
  - Manager A1 restaurant scope
  - Manager A2
  - Staff A1
  - Owner B

### Required negative tests

| ID | Test | Expected | Status |
|---|---|---|---|
| T1 | A1 manager gets A1 dashboard | A1 only | NOT TESTED |
| T2 | A1 manager gets A2 dashboard | 403 or empty A1 scope | NOT TESTED |
| T3 | A1 manager gets B1 dashboard | 403 | NOT TESTED |
| T4 | Owner A sees only Tenant A branches | A1/A2 only | NOT TESTED |
| T5 | Admin manipulates `branchId`, header and body inconsistently | 400 or normalized safely | NOT TESTED |
| T6 | Manager switches UI branch | Stays locked to A1 | NOT TESTED |
| T7 | Admin switches A1→A2 | Cached A1 data not rendered | NOT TESTED |
| T8 | Slow A1 response arrives after A2 switch | A1 response cannot overwrite A2 state | NOT TESTED |
| T9 | Direct order detail for A2 using A1 token | 403/404 | NOT TESTED |
| T10 | Direct refund approval for A2 using A1 token | 403/404 | NOT TESTED |
| T11 | Direct coupon update for A2 using A1 token | 403/404 | NOT TESTED |
| T12 | Inventory restock ID in A2 while selected A1 | 404/403 | NOT TESTED |
| T13 | Product update by A1 with A2 item ID | 404/403 | NOT TESTED |
| T14 | Report export status for cross-tenant ID | 403/404 | NOT TESTED |
| T15 | Public branch list in Tenant A context | No Tenant B branches | NOT TESTED |
| T16 | Public menu with Branch B ID | 404/403/empty | NOT TESTED |
| T17 | WebSocket cross-branch event | No recipient leak | NOT TESTED |
| T18 | Aggregations and lookups | All records pre-matched by tenant/branch | NOT TESTED |

### Safe execution commands

The repository has no established Jest/Vitest test suite. No test database connection was used.

Future commands after adding isolated staging tests:

```bash
cd server
npm run type-check
npx ts-node-dev --transpile-only src/scripts/api_test_runner.ts
cd ../admin
npm run build
```

Only staging or ephemeral test databases should be used. Do not run seed, migration or destructive scripts against production.

## J. Maintainability Findings

### RMS-MNT-001 — Mixed middleware generations

The repository contains commented and active implementations of auth middleware, routes and controllers. Branch context should be implemented once and reused, not repeatedly reconstructed.

### RMS-MNT-002 — Controller/service duplication

There are duplicate routes, duplicate middleware imports and commented legacy implementations. This makes it difficult to identify which implementation is deployed.

### RMS-MNT-003 — Unsafe repository split

Some repositories support scope-safe methods, while update/delete methods use bare IDs and rely on upstream checks.

### RMS-MNT-004 — Fallback to environment default IDs

Multiple services use `DEFAULT_BRANCH_ID` or `DEFAULT_RESTAURANT_ID` for authenticated operations. Defaults can unintentionally turn missing authorization context into a real branch mutation.

### RMS-MNT-005 — Type safety gaps

The backend uses `any` for user and filter objects in important authorization functions. The admin also uses `any` and dynamic response transformations. This obscures whether branch fields are present.

### RMS-MNT-006 — Excessive query variation

Branch filtering is implemented in middleware, services, repositories and controllers. Each implementation has different fallback behavior.

## K. Prioritized Remediation Roadmap

### P0 — Security/data isolation

1. Add one server-side branch/tenant context resolver.
   - Reject missing context for branch-required operations.
   - Derive branch scope from authenticated assignments.
   - Validate body/query/header against server scope.
   - Remove `DEFAULT_BRANCH_ID` fallback for authenticated writes.
   - Required tests: T2-T6, T9-T14.

2. Replace public branch/menu tenant gaps.
   - Add explicit public tenant resolution.
   - Filter every public branch and menu query.
   - Required tests: T15-T16.

3. Add scoped object operations.
   - Coupons: branch/restaurant filter
   - Refunds: branch/restaurant filter
   - Report exports: branch/restaurant/creator filter
   - Delivery: order/branch/tenant filter
   - Product: repository update/delete filter
   - Required tests: T9-T14.

4. Fix Socket.IO identity.
   - Use `decoded.id`
   - Reload user and validate current branch
   - Required tests: T17.

### P1 — Functional isolation

1. Fix login/bootstrap user payload.
   - Return restaurant, branch and manager scope.
   - Use `/auth/me` after refresh.
   - Required tests: T1-T4.

2. Standardize admin branch state storage.
   - Use one key.
   - Clear it on logout.
   - Include tenant and branch in React Query keys.
   - Required tests: T7-T8.

3. Fix inventory mutation scope.
   - Use the server-resolved selected branch.
   - Include branch in update/delete.
   - Remove default fallback.
   - Required tests: T12.

4. Standardize analytics/report scope.
   - Apply tenant and branch before aggregation and `$lookup`.
   - Required tests: T18.

### P2 — Maintainability

1. Remove duplicate routes/controllers and commented legacy implementations.
2. Introduce typed request scope:
   - `restaurantId`
   - `allowedBranchIds`
   - `branchId`
   - `role`
   - `permission`
3. Make repositories require scope arguments rather than bare IDs.
4. Add endpoint-level integration tests.
5. Replace `any` authorization/filter types with explicit interfaces.

### P3 — Performance/operations

1. Add compound indexes for tenant/branch queries.
2. Split the admin bundle where appropriate.
3. Reassess SKU and employee-code uniqueness for tenant scope.
4. Replace OTP-at-rest plaintext storage with hashed OTP values.
5. Audit upload MIME and size controls.

## L. Release Readiness Assessment

### Verified safe

- Backend TypeScript type check passes.
- Admin production build passes.
- Branch routes using `authenticateAndAuthorize` have stronger static validation.
- Many order/analytics/inventory read paths include branch filters.
- React Query branch keys exist in several important dashboard hooks.

### Needs fixing

- Public branch and public tenant isolation.
- Login branch/tenant bootstrap.
- Refund/coupon/report direct-ID operations.
- Inventory selected-branch mutations.
- Socket identity.
- Product update/delete scoped persistence.
- Delivery direct record operations.

### Needs runtime verification

- Cross-branch negative tests.
- Real branch switching/race behavior.
- Report exports and background jobs.
- WebSocket event rooms.
- Payment webhooks and external ownership.
- File upload restrictions.

### Not tested

- Database runtime isolation.
- Authentication in staging.
- React Query stale response behavior.
- Load/concurrency behavior.
- Background worker tenant scope.
- External payment/webhook event ownership.

### Blocked

- No isolated database credentials were used.
- No safe seed/test database fixture was available.
- No destructive or production operations were attempted.
- Runtime API exploitability was not claimed.

## M. Final Recommendations

The safest repair sequence is to establish server-side scope primitives before changing frontend behavior:

1. Canonicalize tenant and branch resolution.
2. Rework admin login/bootstrap state.
3. Add scoped repository operations to every direct-ID mutation.
4. Remove default branch fallbacks from authenticated writes.
5. Fix public tenant filtering.
6. Correct Socket.IO token identity and room membership.
7. Fix inventory, refund, coupon and report export operations.
8. Add isolated negative API tests.
9. Add React Query branch-switch and stale-response tests.
10. Only then remove legacy middleware/duplicate routes.

## PHASE 1.2A IMPLEMENTATION RESULTS

**Implementation status:** Implemented source changes with static verification only.

### Root causes fixed

- Inventory restock, deduct, update and delete now receive canonical restaurant and branch scope.
- Inventory mutations use restaurant and branch predicates in actual MongoDB operations.
- Batch restock and wastage lookups include restaurant and branch.
- Manual batch expiration/deletion require restaurant and branch and use scoped batch lookup.
- Recipe upsert validates the product and every unique inventory reference under restaurant/branch scope.
- Product create/update validates category under restaurant/branch scope.
- Product update/delete and category update/delete retain scoped MongoDB filters.

### Final MongoDB ownership filters

- Inventory restock: `{ _id, restaurantId, branchId }`
- Inventory deduct: `{ _id, restaurantId, branchId, availableQuantity: { $gte } }`
- Inventory update: `{ _id, restaurantId, branchId }`
- Inventory delete: `{ _id, restaurantId, branchId }`
- Batch restock: `{ _id: productId, restaurantId, branchId }`
- Wastage: `{ _id: inventoryItemId, restaurantId, branchId }`
- Batch lookup: `{ restaurantId, branchId, stockBatches._id: batchId }`
- Recipe upsert/read/delete: `{ productId, restaurantId, branchId }`
- Recipe inventory validation: `{ _id: { $in }, restaurantId, branchId, isActive: true }`
- Product update/delete: `{ _id, restaurantId, branchId }`
- Category update/delete: `{ _id, restaurantId, branchId }`

### Files modified

- `server/src/modules/inventory/inventory.controller.ts`
- `server/src/modules/inventory/inventory.service.ts`
- `server/src/modules/recipe/recipe.service.ts`
- `server/src/modules/product/product.service.ts`
- `server/src/modules/product/product.repository.ts`
- `server/src/modules/product/product.controller.ts`
- `server/src/scripts/phase_1_2a_scope_checks.ts`

### Movement and transaction behavior

- Existing inventory/stock/waste transactions remain in place.
- Batch restock and wastage abort on transaction failure.
- Waste and stock movement records remain branch-associated; movement schemas do not currently contain restaurantId.
- No schema or migration change was introduced.

### Tests executed

- Backend `npm run type-check`: passed.
- Existing authorization scope script: passed.
- New Phase 1.2A ownership predicate script: passed.
- `git diff --check`: passed.
- No MongoDB database connection was made.
- `api_test_runner.ts` was not executed.

### Tests blocked

- Database-backed inventory cross-tenant tests.
- Transaction/concurrent deduction tests.
- Database-backed recipe cross-reference tests.
- Product/category cross-scope tests.

Blocked because no isolated `RMS_TEST_MONGODB_URI` environment or existing database test suite was available.

### Remaining issues

- Inventory movement schemas do not include restaurantId.
- Batch restock and wastage movement logs should be reviewed with tenant fields before declaring full movement isolation.
- Existing inactive/deleted recipe references require a policy decision.
- Shared category behavior now follows branch ownership unless explicitly changed later.

## PHASE 1.1 REMEDIATION RESULTS

**Implementation status:** Implemented with static verification only.

### Findings corrected

- Conflicting concrete branch and restaurant candidates now fail instead of selecting the first candidate.
- Owner/admin scope includes owned restaurant IDs and rejects restaurants outside ownership.
- `all` is only interpreted for explicit tenant-wide scope and is rejected for concrete writes.
- Branch-scope users reject conflicting branch candidates.
- Restaurant-scope managers may select only branches in their authorized restaurant.
- Inventory, recipe, product, category and report controllers were migrated to use canonical scope in relevant paths.
- Inventory batch expire/delete routes now require a concrete branch.
- Inventory batch persistence accepts optional restaurant scope.
- Product and category update/delete persistence now include restaurant and branch filters.
- Effective direct and role permissions are combined into canonical scope and mirrored onto `req.user.permissions`.
- Report export status/list operations now add restaurant scope and optional branch scope.
- Public branch discovery is now tenant scoped by public slug, branch, configured tenant or single active tenant fallback.
- Public single branch lookup validates the branch and resolved tenant match.
- Multi-branch reports include tenant and allowed branch filters before aggregation.

### Findings still open

- Database-backed negative tests were not executed.
- The existing analytics service still requires explicit tenant-wide aggregation support for All Branches.
- Reports outside the modified controller paths may still have separate fallback logic.
- Direct-ID modules outside selected Phase 1.1 scope remain open.
- Public menu handlers should receive a full cross-file integration test for QR/table flows.
- No production or staging database was accessed.

### Files modified

- `server/src/utils/authorizationScope.ts`
- `server/src/middleware/permission.middleware.ts`
- `server/src/modules/inventory/inventory.controller.ts`
- `server/src/modules/inventory/inventory.routes.ts`
- `server/src/modules/inventory/inventory.service.ts`
- `server/src/modules/recipe/recipe.controller.ts`
- `server/src/modules/product/product.controller.ts`
- `server/src/modules/product/product.service.ts`
- `server/src/modules/product/product.repository.ts`
- `server/src/controllers/categoryController.ts`
- `server/src/modules/analytics/analytics.controller.ts`
- `server/src/modules/reports/reports.controller.ts`
- `server/src/modules/reports/reports.service.ts`
- `server/src/routes/publicRoutes.ts`
- Supporting request, model and middleware files already in the Phase 1 implementation.

### Tests executed

- Backend `npm run type-check`: passed.
- Authorization policy script: passed.
- `git diff --check`: passed.
- No database-backed test runner was executed.
- `server/src/scripts/api_test_runner.ts` was not executed because it calls `dropDatabase`.

### Backward compatibility risks

- Owners with multiple restaurants require explicit restaurant selection.
- Conflicting header/query/body scope values now fail.
- Branch-specific write routes fail if canonical scope has no concrete branch.
- Restaurant-wide analytics currently reject unsupported tenant-wide operations instead of silently selecting a branch.
- Public multi-tenant requests now require slug/branch/configured/single-tenant context.

### Remaining out-of-scope vulnerabilities

- Refund, coupon, delivery, booking, table, deal and direct order object authorization.
- Socket.IO identity and room scope.
- Public menu item direct-ID ownership across branch and tenant.
- Background/export worker object ownership beyond report export model scope.

## PHASE 1 IMPLEMENTATION RESULTS

**Implementation status:** Implemented foundation changes only; not production-tested.

### Root causes addressed

- Replaced the independent branch resolution in `protect`, `authenticateAndAuthorize`, `tenantMiddleware`, and `attachBranch` with one canonical scope builder.
- Owner/admin restaurant ownership is now verified through `Restaurant.owner`.
- Staff, managers and other authenticated roles derive tenant scope from their assigned branch and restaurant records.
- Branch-locked users reject conflicting client branch selections.
- Restaurant-scope managers can select only active branches in their verified restaurant.
- Concrete branch writes require `req.scope.selectedBranchId`.
- Client tenant and branch values are selection requests and must pass ownership validation.
- `resolveBranchId` no longer reads `DEFAULT_BRANCH_ID`.
- `enforceBranchScope` now uses verified scope context when available and rejects unverified admin tenant filters.
- `managerScope` was added to the `IUser` interface and `User` schema contract.

### Files modified

- `server/src/utils/authorizationScope.ts`
- `server/src/utils/resolveBranchId.ts`
- `server/src/utils/security.ts`
- `server/src/middleware/protect.ts`
- `server/src/middleware/authenticateAndAuthorize.ts`
- `server/src/middleware/auth.middleware.ts`
- `server/src/middleware/tenant.middleware.ts`
- `server/src/middleware/attachBranch.ts`
- `server/src/models/User.ts`
- `server/src/types/express.d.ts`
- `server/src/types/requests.ts`
- `server/src/modules/inventory/inventory.routes.ts`
- `server/src/modules/product/product.routes.ts`
- `server/src/modules/recipe/recipe.routes.ts`
- `server/src/routes/categoryRoutes.ts`
- `server/src/scripts/authorization_scope_checks.ts`

Minimal authentication guards were also added to existing review/menu handlers to satisfy strict request typing. No application business logic was changed.

### Authorization behavior changes

#### Owner/admin

- At least one active owned restaurant is required.
- Supplied tenant IDs must belong to the owner.
- Supplied branch IDs must belong to the owned restaurant and active branch set.
- Tenant-wide reads remain allowed through `restaurant-wide` scope.
- Branch-specific writes require a concrete branch.

#### Restaurant-scope manager

- Tenant scope is derived from the assigned restaurant.
- Branch selection is allowed only against active branches in that restaurant.
- `all` remains a tenant-wide read mode.
- A concrete branch is required for branch-specific writes.

#### Branch-scope manager and staff

- Scope is locked to `User.branchId`.
- Body/query/header branch conflicts are rejected.
- `all` is rejected.
- Tenant mismatch between the user, branch and restaurant is rejected.

#### Public paths

Public `attachBranch` compatibility validates an active branch and attaches branch/restaurant context without impersonating an authenticated user.

### Tests executed and results

- Backend `npm run type-check`: passed.
- `npx ts-node --transpile-only src/scripts/authorization_scope_checks.ts`: passed.
- Policy checks cover owner tenant mismatch, owner branch membership, branch-manager branch locks, restaurant-manager branch selection, tenant-wide write rejection and missing-write-branch rejection.
- `git diff --check`: passed.

### Tests not executed

Database-backed owner/manager/branch negative tests were not executed because no isolated MongoDB credentials or test database fixture were available.

The existing `api_test_runner.ts` is destructive and calls `dropDatabase`; it was not run.

No production or shared database was contacted.

### Remaining vulnerabilities

Phase 1 does not repair direct-ID mutations in:

- Coupons
- Refunds
- Reports/export status
- Orders
- Bookings
- Tables
- Categories
- Products
- Delivery
- Deals
- Reviews

Legacy middleware consumers may still contain local fallback logic using `DEFAULT_BRANCH_ID` or `DEFAULT_RESTAURANT_ID`.

The permission middleware remains only partially centralized; dynamic role permissions require separate verification and hardening.

No public menu/branch tenant discovery change was included.

No Socket.IO identity change was included.

### Known compatibility risks

- Admin users with multiple owned restaurants now require a concrete restaurant context where ambiguous.
- Branch-scoped users with conflicting branch selections receive a 403 instead of silent branch fallback.
- Missing branch context on guarded create/update/delete routes now returns 400.
- Existing code that expected `protect` alone to return a default branch may need migration.
- The API runner may need fixture updates because it creates branches without restaurant ownership and now owner/admin scope resolution requires an owned restaurant.

### Recommended next phase

Phase 2 should:

1. Add scoped direct-ID filters to the remaining mutation modules.
2. Replace remaining authenticated `DEFAULT_*` fallbacks.
3. Enforce object ownership in reports, refunds, coupons, delivery, bookings and tables.
4. Add isolated MongoDB integration tests and route-level fixtures.
5. Complete public tenant resolution and Socket.IO scope repair separately.

Do not perform a rewrite. The existing application has working domain logic and many module boundaries that can be retained. The root fix is to make branch and tenant ownership authoritative in middleware and persistence operations, not only in individual dashboard widgets.

