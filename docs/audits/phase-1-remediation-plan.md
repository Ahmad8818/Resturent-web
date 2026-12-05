# Phase 1.1 — Authorization Foundation Remediation Plan

**Status:** Read-only implementation plan
**Scope:** Remaining Phase 1 acceptance blockers only
**Source documents:** 
- `docs/audits/server-admin-branch-isolation-security-audit.md`
- `docs/audits/phase-1-independent-code-review.md`

## Objective

Eliminate the remaining Phase 1 authorization blockers without modifying customer UI, admin UI, database schemas, or direct-object modules outside the explicitly required Phase 1 scope.

The result must establish one server-authoritative scope model that is used at route guards and in the final database operation.

---

# A. Scope Conflict and Middleware Correctness

## P1.1-F001 — Normalize and conflict-check all client scope candidates

**Files**

- `server/src/utils/authorizationScope.ts`
- `server/src/middleware/protect.ts`
- `server/src/middleware/authenticateAndAuthorize.ts`
- `server/src/middleware/auth.middleware.ts`
- `server/src/middleware/tenant.middleware.ts`
- `server/src/middleware/attachBranch.ts`
- `server/src/types/express.d.ts`
- `server/src/types/requests.ts`

**Relevant lines**

- Candidate collection: `authorizationScope.ts:49-90`
- Owner candidate selection: `authorizationScope.ts:118-179`
- Manager/staff candidate selection: `authorizationScope.ts:202-278`
- Scope attachment: `authorizationScope.ts:281-286`

**Current behavior**

The builder collects restaurant and branch candidates from:

- `x-restaurant-id`
- `x-branch-id`
- cookies
- query parameters
- body values

It converts each value to the first valid ID but does not require multiple concrete values to agree.

**Root cause**

Candidate normalization and authorization are conflated, with the first valid ID silently winning.

**Recommended change**

Create explicit helpers:

```ts
collectExplicitScopeCandidates(req)
normalizeConcreteScopeId(value)
resolveExplicitScopeSelection(sources)
assertNoScopeConflicts(candidates)
```

Rules:

1. Ignore absent values.
2. Reject malformed concrete IDs as `400`.
3. Treat `all` only in branch scope:
   - accepted only for explicit tenant-wide read operations;
   - rejected for write operations;
   - rejected for branch-locked managers and staff.
4. If multiple concrete restaurant IDs are supplied, all must normalize to the same ID.
5. If multiple concrete branch IDs are supplied, all must normalize to the same ID.
6. A supplied branch must belong to the selected authorized restaurant.
7. An owner/manager's database relationships remain authoritative; client IDs are selection requests.
8. Public requests should use public branch resolution helpers only and must not enter authenticated ownership logic.

**Affected routes**

Every route using:

- `protect`
- `authenticateAndAuthorize`
- `tenantMiddleware`
- `attachBranch`

**Compatibility risks**

- Requests currently sending different stale branch values in header and query may change from success to `400/403`.
- Admin APIs with no explicit restaurant selection but multiple owned restaurants must require explicit restaurant selection.

**Regression tests**

- Header/query/body branch values all equal A1 succeeds.
- Header A2 plus body A1 returns `400/403`.
- Header/query/body restaurant values all equal owned A succeed.
- Header B plus query A is rejected.
- Malformed ID returns `400`.
- `all` write returns `400/403`.

---

## P1.1-F002 — Attach one effective scope consistently

**Files**

- `authorizationScope.ts`
- `protect.ts`
- `authenticateAndAuthorize.ts`
- `auth.middleware.ts`
- `tenant.middleware.ts`
- `attachBranch.ts`
- `express.d.ts`
- `requests.ts`

**Relevant lines**

- `protect.ts:16-20`
- `authenticateAndAuthorize.ts:17-21`
- `auth.middleware.ts:105-109`
- `tenant.middleware.ts:21-22`
- `attachBranch.ts:45-46`
- `authorizationScope.ts:281-286`

**Current behavior**

Each middleware can rebuild scope. Most attach `req.scope`, `req.branchId`, `req.restaurantId` and `req.user`.

**Root cause**

No middleware ownership/order contract specifies when scope can be rebuilt or whether later middleware may change it.

**Recommended change**

1. Define a function `attachVerifiedAuthorizationScope(req, scope)` as the only scope writer.
2. Prevent later middleware from replacing scope with direct header/body resolution.
3. Rebuilding scope is allowed only before route handling and must produce identical scope.
4. If scope already exists, validate requested scope against it rather than rebuilding with a conflicting value.
5. Add a helper that validates the selected branch is in `allowedBranchIds`.
6. Add a helper that validates the selected restaurant is the scope restaurant.

**Affected middleware chains**

- `settings`: auth + tenant middleware
- `reports`: protect + tenant middleware
- refund/coupon/delivery/loyalty: attachBranch plus protect
- shift staff route: duplicate enterprise middleware

**Compatibility risks**

Duplicate middleware will continue to query additional records unless made idempotent.

**Regression tests**

- Repeat scope middleware yields same scope.
- Conflicting second middleware candidate is rejected.
- Scope remains stable through route handlers.

---

## P1.1-F003 — Separate public and authenticated branch attachment

**Files**

- `middleware/attachBranch.ts`
- `middleware/extractUser.ts`
- `app.ts`
- `routes/publicRoutes.ts`
- `modules/order/order.routes.ts`

**Relevant lines**

- `attachBranch.ts:8-48`
- `app.ts:70-75` global middleware registration
- `publicRoutes.ts:88-145`
- `order.routes.ts:36-49`

**Current behavior**

Global `attachBranch` runs before authentication and manually builds public scope if no `req.user`.

Authenticated middleware later rebuilds authenticated scope.

**Root cause**

Public and authenticated scopes share an attachment function.

**Recommended change**

Create two explicit paths:

```ts
attachPublicBranchContext
attachAuthenticatedAuthorizationScope
```

Keep public branch resolution outside JWT logic.

Global `attachBranch` should only attach public context, or remain a compatibility adapter that detects auth in a later middleware.

Do not let public branch lookup grant access to authenticated data.

**Public compatibility**

Preserve:

- Public branches
- Public menu
- Public categories
- Public booking availability
- Public order creation
- QR/table branch IDs

**Regression tests**

- Public no-token menu works.
- Public valid branch works.
- Public invalid branch returns controlled `400/404`.
- Public branch cannot access protected route.
- Authenticated branch route ignores public-only scope and uses database-owned scope.

---

# B. Controller and Persistence Migration

## P1.1-F004 — Inventory add/write controllers must use canonical scope

**Files**

- `modules/inventory/inventory.routes.ts`
- `modules/inventory/inventory.controller.ts`
- `modules/inventory/inventory.service.ts`
- `modules/inventory/inventory.model.ts`

**Relevant lines**

- Route guards: `inventory.routes.ts:54-75`
- Header/default fallbacks: `inventory.controller.ts:18-19,31,57,64,79,91,102,115,128,141,152`
- Scoped service operations: `inventory.service.ts:608-612,628-630,670-680,706-742`
- Batch operations: `inventory.service.ts:1027-1098`

**Current behavior**

The route guard validates canonical scope, but mutation handlers independently use:

- `req.headers['x-branch-id']`
- `req.user.branchId`
- `DEFAULT_BRANCH_ID`

**Root cause**

Route guard and persistence context are separate.

**Recommended change**

Add controller helpers:

```ts
getVerifiedConcreteScope(req)
assertRecordScope(scope, recordRestaurantId, recordBranchId)
```

Every mutation must receive:

- `restaurantId = req.scope.restaurantId`
- `branchId = req.scope.selectedBranchId`

Remove:

- `DEFAULT_BRANCH_ID` in authenticated inventory controllers.
- Direct header fallback in mutation handlers.
- `req.user.branchId` fallback for owner and restaurant-scope managers.

Preserve `req.user.branchId` only for branch-locked roles and enforce it through canonical scope.

**Final persistence**

- Restock: `{ _id: itemId, restaurantId, branchId }`
- Deduct: `{ _id: itemId, restaurantId, branchId, availableQuantity: { $gte } }`
- Update: `{ _id: itemId, restaurantId, branchId }`
- Delete: `{ _id: itemId, restaurantId, branchId }`
- Batch: `{ branchId, restaurantId, 'stockBatches._id': batchId }`

The batch service already starts with branch filter but should also enforce `restaurantId` in `findItemAndBatchByBatchId`.

**Affected operations**

- Add inventory
- Restock
- Deduct
- Update
- Delete
- Batch restock
- Wastage
- Batch expire
- Batch soft delete
- Low stock and expiring read operations

**Regression tests**

- Owner A2 restocks A2 item.
- Owner A1 cannot restock A2 item by record ID.
- Restaurant manager A2 can mutate A2.
- Branch manager A1 cannot mutate A2.
- Batch expire/deletion in A1 cannot address A2 batch.
- Missing canonical branch rejects write.
- No default branch mutation occurs.

---

## P1.1-F005 — Add concrete scope guards to inventory batch routes

**File**

- `server/src/modules/inventory/inventory.routes.ts:70-71`

**Current behavior**

These routes lack:

```ts
requireConcreteBranchMiddleware
```

**Recommended change**

Apply the concrete guard before validation/controller execution on:

- `PATCH /batch/:batchId/expire`
- `PATCH /batch/:batchId/delete`

The persistence operation must separately include restaurant and branch filters.

**Regression tests**

- Tenant-wide scope rejects batch expire/delete.
- Missing branch rejects batch operations.
- Cross-branch batch IDs return `404/403`.

---

## P1.1-F006 — Recipe reads and writes use canonical scope

**Files**

- `modules/recipe/recipe.routes.ts`
- `modules/recipe/recipe.controller.ts`
- `modules/recipe/recipe.service.ts`
- `modules/recipe/recipe.model.ts`

**Relevant lines**

- Route guards: `recipe.routes.ts:15-20`
- Header/default resolution: `recipe.controller.ts:8-9,23-25,40-42,58-60`
- Scoped update/delete: `recipe.service.ts:21-31,34-51`

**Current behavior**

Route guard validates canonical scope, but controllers independently resolve header/user/default.

Recipe service uses the passed tenant and branch in Mongo filters.

**Root cause**

Two branch resolvers feed one operation.

**Recommended change**

1. Read `req.scope.restaurantId` and `req.scope.selectedBranchId`.
2. For reads, tenant-wide mode must be converted into an explicit:
   - single branch read,
   - or tenant-wide branch list,
   as determined by route policy.
3. For writes, require concrete branch scope.
4. Remove header and default fallbacks from authenticated recipe handlers.
5. Verify product belongs to `{ restaurantId, branchId }` before upsert.
6. Verify inventory ingredients belong to the same restaurant and branch.
7. Keep recipe compound uniqueness `{ productId, restaurantId, branchId }`.

**Affected workflows**

- Create recipe
- Update recipe
- Read recipe
- Delete recipe
- Product availability recalculation

**Compatibility risks**

- Existing clients send header and body values.
- Backward compatibility can continue by validating header/body against canonical scope.
- No response shape change is required.

**Regression tests**

- A2 owner writes A2 recipe.
- Branch manager A1 cannot write A2 recipe.
- Product A2 cannot be paired with A1 branch.
- Inventory item from A2 cannot be paired with A1 recipe.
- Delete recipe uses `_id?` or compound scoped filter.

---

## P1.1-F007 — Product update/delete persistence becomes atomic and scoped

**Files**

- `modules/product/product.service.ts`
- `modules/product/product.repository.ts`
- `modules/product/product.controller.ts`
- `modules/product/product.routes.ts`

**Relevant lines**

- Route guards: `product.routes.ts:22-24`
- Scoped lookup: `product.service.ts:231-250`
- Bare repository mutations: `product.repository.ts:93-104`

**Recommended change**

Change repository methods to accept a filter:

```ts
updateScoped(filter: {
  _id,
  restaurantId,
  branchId,
}, data)

deleteScoped(filter: {
  _id,
  restaurantId,
  branchId,
})
```

Use `findOneAndUpdate` and `findOneAndDelete` rather than bare `findById`.

Create must derive restaurant and branch solely from canonical scope and validate branch relationship.

**Affected routes**

- `POST /api/menu`
- `PATCH /api/menu/:id`
- `DELETE /api/menu/:id`
- Public menu remains separately scoped and no write middleware change.

**Regression tests**

- A1 cannot update/delete A2 product.
- Owner A cannot update Tenant B product.
- Concurrent branch reassignment does not permit cross-branch mutation.
- Valid owner/manager branch update succeeds.

---

## P1.1-F008 — Category update/delete persistence becomes atomic and scoped

**Files**

- `routes/categoryRoutes.ts`
- `controllers/categoryController.ts`
- `models/Category.ts`

**Relevant lines**

- Route guards: `categoryRoutes.ts:19-21`
- Header resolution/create: `categoryController.ts:61-84`
- Bare update/delete: `categoryController.ts:113-137`

**Recommended change**

- Create: use canonical `scope.restaurantId`, `scope.selectedBranchId`.
- Update/delete: use `{ _id, restaurantId, branchId }`.
- Remove body/header mutation of ownership fields.
- Delete associated image only after successful scoped database mutation.

**Regression tests**

- A1 category cannot be mutated using A2 selected branch.
- Tenant B category ID is not mutable.
- Valid owner/manager category operations continue to work.

---

# C. Permissions and Reporting

## P1.1-F009 — Establish one canonical effective-permission source

**Files**

- `utils/authorizationScope.ts`
- `middleware/permission.middleware.ts`
- `middleware/authenticateAndAuthorize.ts`
- `models/User.ts`
- `modules/role/role.model.ts`
- `middleware/rbac.middleware.ts`
- `middleware/scope.middleware.ts`

**Relevant lines**

- Effective role permissions: `authorizationScope.ts:67-72`
- `requirePermission`: `authenticateAndAuthorize.ts:30-76`
- `checkPermission`: `permission.middleware.ts:9-34`

**Current behavior**

Effective permissions exist in `AuthorizationScope.permissions`, but `req.user.permissions` is not populated.

`checkPermission` permits every non-admin role.

`requirePermission` reads `req.user.permissions`, which is not guaranteed.

**Root cause**

Two permission sources and one permissive implementation.

**Recommended change**

Define effective permissions as:

```ts
direct user permissions + active roleRef permissions
```

Within the auth context:

1. Populate `scope.permissions`.
2. Populate `req.user.permissions` as a compatibility mirror.
3. Make `checkPermission` and `requirePermission` read `req.scope.permissions`.
4. Keep role checks separate from permission checks.
5. Retain existing role behavior if no roleRef exists.
6. Do not grant `*` or dynamic permissions to another tenant merely because a role record is active.
7. Verify roleRef belongs to `scope.restaurantId` and matches allowed branch scope if branch-specific.

**Preserve workflows**

- Admin bypass remains for owner/admin.
- Existing staff role transition matrix remains.
- Existing `restrictTo` role gates remain for routes not yet using dynamic permissions.

**Regression tests**

- Active roleRef permission allows required route.
- Inactive roleRef permission denies.
- RoleRef for another restaurant denies.
- Missing permission denies.
- Direct permissions remain compatible.
- Admin bypass remains scoped to owned tenant.

---

## P1.1-F010 — Introduce explicit report access modes

**Files**

- `modules/analytics/analytics.routes.ts`
- `modules/analytics/analytics.controller.ts`
- `modules/analytics/analytics.service.ts`
- `modules/reports/reports.routes.ts`
- `modules/reports/reports.controller.ts`
- `modules/reports/reports.service.ts`

**Relevant lines**

- Analytics branch fallback: `analytics.controller.ts:38,66,87`
- Report branch fallback: `reports.controller.ts:61,80,100,...,314,333,381`
- Reports route: `reports.routes.ts:85-86`
- Report service branch-only model: `reports.service.ts:1271-1299,1759-1798`

**Recommended change**

Add scope helpers:

```ts
resolveSingleBranchRead(scope)
resolveTenantWideRead(scope)
resolveAllowedBranchIds(scope)
requireConcreteBranchWrite(scope)
```

Define:

```ts
type ReportReadScope =
  | { mode: 'branch'; restaurantId; branchId }
  | { mode: 'restaurant-wide'; restaurantId; branchIds };
```

Tenant-wide reports must:

- use `{ branchId: { $in: allowedBranchIds } }`;
- add `restaurantId` if the report model has it;
- never accept `x-branch-id` or `branchId` as an unauthorized override;
- never use `req.user.branchId`;
- never use `DEFAULT_BRANCH_ID`.

Branch-specific reports require:

- one concrete `scope.selectedBranchId`;
- verification against `scope.allowedBranchIds`.

Preserve:

- Owner tenant-wide dashboard/report.
- Restaurant-scope manager tenant-wide report if authorized.
- Branch-scope manager branch-only report.

**Affected reports**

- Sales
- Product
- Payment
- Kitchen
- Cash drawer
- Employee financial
- Order type
- Waste
- Par levels
- Employee performance
- Inventory batch
- Multi-branch comparison
- Fraud/void-refund

**Regression tests**

- Owner A tenant-wide report includes A1+A2 only.
- Owner A tenant-wide report excludes B1.
- Restaurant manager A includes allowed A branches.
- Branch manager A1 includes A1 only.
- Branch manager A1 cannot send A2 header/query.
- All Branches + write route is rejected.

---

# D. Public Tenant Resolution

## P1.1-F011 — Tenant resolution for public branches and menu

**Files**

- `routes/publicRoutes.ts`
- `models/Branch.ts`
- `models/Restaurant.ts`
- `modules/product/product.controller.ts`
- `modules/product/product.service.ts`
- `client/src/services/menu.service.ts`
- `client/src/services/booking.service.ts`
- `client/src/context/BranchContext.tsx`

**Relevant lines**

- Public branch query: `publicRoutes.ts:92-112`
- Public menu route mounting: `publicRoutes.ts:136-155`
- Public branch/client service: `client/src/services/booking.service.ts:39-40`
- Public context: `client/src/context/BranchContext.tsx:34-51`

**Current behavior**

Public branch discovery returns every active branch.

Public menu accepts branch/restaurant selection but does not establish one canonical public tenant.

The public customer app sends branch and restaurant IDs as headers/query values.

**Root cause**

No public tenant resolver exists. The application has restaurant `slug`, but no public tenant middleware or route parameter consumes it.

**Recommended design**

Preferred options in priority order:

1. Resolve public restaurant by the verified active branch ID.
2. Resolve public restaurant by unique restaurant slug or existing route parameter.
3. Resolve by configured custom domain if deployed.
4. QR/table links should encode a branch or restaurant short mapping, not arbitrary restaurant IDs.

Do not trust an arbitrary `x-restaurant-id`.

For public branch/menu:

```ts
resolvePublicTenantContext(req):
  branchId?
  restaurantSlug?
  host?
  qrContext?
```

Then:

```ts
resolvePublicRestaurant(record):
  Restaurant active
  Branch restaurantId matches
```

Public branch list:

- Filter `{ restaurantId: resolvedRestaurantId, isActive: true }`.
- Reject unknown public tenant context.

Public menu:

- Verify branch belongs to resolved restaurant.
- Return 404/400 for mismatches.

Preserve:

- `/api/public/branches`
- `/api/public/menu`
- Public QR/table links
- Existing branch selection state

**Compatibility risks**

- The current one-tenant deployment can continue with fallback to a configured public tenant mapping.
- Do not use `DEFAULT_RESTAURANT_ID` as a silent tenant for multi-tenant public requests.
- QR/table payloads may need a canonical branch mapping migration.

**Regression tests**

- Tenant A branch list excludes Tenant B.
- Public menu for A1 excludes A2? It should include only A1.
- Public A1 branch cannot serve a B1 branch by query/header substitution.
- Public menu with unknown branch is rejected.
- QR/table A1 creates A1 booking/order.
- Existing single-restaurant deployment works.

---

# E. Multiple-Restaurant Owner Support

## P1.1-F012 — Explicit owned-restaurant selection

**Files**

- `utils/authorizationScope.ts`
- `models/Restaurant.ts`
- `models/User.ts`
- `controllers/authController.ts`
- `middleware/attachBranch.ts`
- `controllers/branchController.ts`
- `services/branchService.ts`

**Relevant lines**

- Owner scope: `authorizationScope.ts:118-179`
- Multiple-owner ambiguity: `authorizationScope.ts:144-148`
- Login user payload: `authController.ts:180-205`

**Current behavior**

An owner with one restaurant is implicitly selected.

An owner with multiple restaurants receives:

```ts
Concrete restaurant context is required.
```

No canonical owned-restaurant list or explicit selection state is attached.

**Recommended change**

Add scope fields:

```ts
ownedRestaurantIds: string[];
selectedRestaurantId?: string;
```

1. Query all active restaurants with `owner: user._id`.
2. Attach IDs to the authorization context.
3. If one owned restaurant exists, it may be auto-selected.
4. If multiple exist, require an explicit selected restaurant ID.
5. Never select the first array element.
6. Validate selected restaurant against `ownedRestaurantIds`.
7. Load branches only for selected restaurant.
8. Validate branch selection against those branches.

Login/me payload can include:

- `ownedRestaurantIds`
- `selectedRestaurantId`
- `availableBranches`

The implementation may preserve the existing `restaurantId` field as a compatibility mirror.

**Affected routes**

- Branch management
- Owner dashboard
- Restaurant management
- Tenant-wide reports
- All authenticated owner writes

**Regression tests**

- Owner with one restaurant auto-selects only owned restaurant.
- Owner with two restaurants and no selection gets explicit selection requirement.
- Owner selects owned A2; scope branch list is A2 only.
- Owner tries B1; restaurant/branch rejected.
- Branch A1 cannot be used while A2 restaurant is selected.

---

# F. Route Compatibility Sweep

## P1.1-F013 — Route classification

### Correctly using canonical scope

- Enterprise branch route
- Enterprise staff route
- Enterprise payroll route
- Enterprise attendance route
- Enterprise shift route
- Enterprise leave route
- Enterprise manager routes
- Selected inventory routes have a route guard
- Selected product write routes
- Selected recipe write routes
- Selected category write routes

### Requires Phase 1.1 correction

- Inventory batch expire/delete
- Inventory controller mutations
- Recipe controller read/write resolution
- Product and category persistence
- Reports and analytics
- All routes still using `protect` + direct controller branch/tenant fallback
- Staff create route using body/`req.branchId` fallback
- Branch create/update/delete routes to ensure `req.scope` only

### Requires later direct-object authorization

- Refund detail/approve/reject
- Coupon detail/update/delete
- Report export direct status
- Order direct detail/update
- Booking direct update/delete/status
- Table direct update/delete
- Delivery direct delivery tracking mutations
- Review direct moderation
- Deal direct update/delete
- Staff/payroll/leave/shift direct record mutations

### Public routes

- Public branches
- Public branch details
- Public menu
- Public categories
- Public booking availability
- Public booking creation
- Public order creation/status

These require public tenant resolution but should not receive authenticated owner scope by default.

### Not applicable

- `auth/register`, login and password flows must remain authentication operations, not branch authorization operations.
- Public health and root routes.

---

# G. Ordered Implementation Sequence

## Phase 1.1 step 1 — Add scope primitives

Modify:

- `authorizationScope.ts`
- `express.d.ts`
- `requests.ts`
- `User.ts` only if owner selection fields are stored

Deliver:

- conflict validation
- explicit `ownedRestaurantIds`
- explicit selected restaurant
- `scopeMode: branch | restaurant-wide | customer`
- effective permissions

## Phase 1.1 step 2 — Make middleware idempotent

Modify:

- `protect.ts`
- `authenticateAndAuthorize.ts`
- `auth.middleware.ts`
- `tenant.middleware.ts`
- `attachBranch.ts`
- `resolveBranchId.ts`

Deliver:

- one scope writer
- no direct default fallback
- public/authenticated split

## Phase 1.1 step 3 — Migrate inventory

Modify only inventory route/controller/service needed for canonical scope.

Deliver:

- all mutation controllers consume canonical scope
- batch expire/delete guards
- batch persistence includes restaurant and branch
- no authenticated default fallback

## Phase 1.1 step 4 — Migrate recipe

Modify recipe route/controller/service read/write path.

Deliver:

- canonical scope only
- product and inventory cross-reference validation
- scoped persistence

## Phase 1.1 step 5 — Scoped product/category persistence

Modify repository/controller/service operations.

Deliver:

- atomic scoped update/delete
- canonical branch/restaurant create fields

## Phase 1.1 step 6 — Permission architecture

Modify:

- `permission.middleware.ts`
- `authenticateAndAuthorize.ts`
- `authorizationScope.ts`

Deliver:

- effective permission source
- active roleRef validation
- compatibility mirror

## Phase 1.1 step 7 — Reporting and analytics

Modify report/analytics controllers and service signatures.

Deliver:

- single branch read
- tenant-wide read
- concrete branch write
- no default branch in tenant-wide mode

## Phase 1.1 step 8 — Public tenant resolution

Modify public routes only.

Deliver:

- slug/domain/branch public tenant resolver
- public branch and menu scope
- preserved QR/table workflows

## Phase 1.1 step 9 — Integration tests

Add isolated database tests. Do not use existing destructive API runner.

---

# H. Integration Test Matrix

## Scope tests

1. Owner A one restaurant.
2. Owner A multiple restaurants.
3. Owner A no explicit selection.
4. Owner A selects A1 or A2.
5. Owner A tries Tenant B.
6. Conflicting branch sources.
7. Conflicting restaurant sources.
8. Malformed scope IDs.
9. `all` read.
10. `all` write.

## Role tests

1. Branch manager A1 reads A1.
2. Branch manager A1 tries A2.
3. Branch manager A1 tries B1.
4. Restaurant manager A reads A1/A2.
5. Restaurant manager A tries B1.
6. Kitchen/chef/waiter/delivery/cashier/staff read and write A1.
7. Staff cross-branch request rejected.

## Inventory tests

1. Add A1 inventory.
2. Add A2 inventory.
3. Owner A2 restocks A2 only.
4. A1 owner/manager cannot restock A2.
5. Batch expire/delete stay in selected branch.
6. Batch cross-branch ID rejected.
7. Missing branch write rejected.
8. No default branch mutation.

## Recipe tests

1. A1 recipe read/write.
2. A2 recipe read/write.
3. Branch manager A1 cannot write A2 recipe.
4. Cross-branch product/inventory references reject.

## Product/category tests

1. Scoped update succeeds.
2. Scoped delete succeeds.
3. Cross-branch update ID rejected.
4. Cross-tenant delete ID rejected.
5. No fallback to user/default branch.

## Permission tests

1. RoleRef permission allowed.
2. RoleRef for wrong tenant denied.
3. Inactive roleRef denied.
4. Direct permission compatibility.
5. Missing permission denied.

## Reporting tests

1. A tenant-wide report includes A1+A2.
2. Tenant-wide report excludes B1.
3. Branch report includes only selected branch.
4. Branch manager cannot request tenant-wide report.
5. Restaurant manager tenant-wide report works if permission allows.
6. Report export branch/tenant fields are consistent.

## Public tests

1. Public branch list is tenant scoped.
2. Public menu is tenant scoped.
3. Public QR A1 order/booking remains A1.
4. Public branch substitution rejects Tenant B.

---

# I. Dependency Map

1. Scope conflict normalization depends on owner/manager role data.
2. Inventory migration depends on canonical scope attachment.
3. Recipe migration depends on canonical scope and product/ingredient ownership validation.
4. Product/category persistence depends on canonical scope.
5. Dynamic permissions depend on roleRef loading and scope attachment.
6. Reporting depends on canonical scope plus product/report service signatures.
7. Public tenant resolution depends on public branch/restaurant mapping.
8. Multi-restaurant support depends on explicit owner restaurant selection and branch allowlists.
9. Integration tests depend on all above and isolated MongoDB fixtures.

---

# J. Acceptance Criteria for Phase 1.1

Phase 1.1 is complete only if:

1. No conflicting concrete scope candidates are silently accepted.
2. Every concrete authenticated write uses canonical restaurant and branch scope.
3. No authenticated write silently uses `DEFAULT_BRANCH_ID` or `DEFAULT_RESTAURANT_ID`.
4. Inventory batch expire/delete have concrete branch guards and scoped persistence.
5. Recipe writes and reads use canonical scope.
6. Product/category update/delete include scope in the actual database operation.
7. Effective permissions come from one verified source.
8. Tenant-wide reports aggregate only authorized branches.
9. Multiple owned restaurants require explicit selection.
10. Public branch/menu resolution is tenant scoped.
11. Database-backed negative tests pass on isolated fixtures.
12. Existing owner/manager/staff workflows remain compatible.

