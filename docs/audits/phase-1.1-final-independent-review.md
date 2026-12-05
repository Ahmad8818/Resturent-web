# Phase 1.1 Final Independent Security and Implementation Review

**Review date:** 2026-11-26
**Mode:** Read-only source, route, diff and test review
**Production database:** Not used
**Destructive scripts:** Not executed

## 1. Executive Verdict

**Verdict: REJECTED**

Phase 1.1 materially improves scope construction and adds several route-level concrete-branch checks. It is not a complete or consistently authoritative authorization foundation.

The implementation is strongest in:

- Owner restaurant ownership checks.
- Non-admin assigned-branch locking.
- Conflict detection for normalized concrete IDs.
- Inventory and recipe canonical scope in some controllers.
- Scoped product/category update/delete operations.
- Public branch tenant filtering.

The implementation is not acceptable for the stated Phase 1.1 stop condition because:

1. Several key services still perform mutations without restaurant ownership.
2. Inventory reads and restock/deduct/update operations remain branch-only in some persistence paths.
3. Recipe upsert lacks product and inventory cross-ownership validation.
4. Product update/delete are scoped, but earlier product lookup and create paths remain inconsistent.
5. Dynamic permissions are still duplicated and some stale in-memory arrays remain.
6. Tenant-wide analytics/report behavior is not implemented consistently.
7. The multi-owner admin scope can be ambiguous and the login/refresh payload does not expose explicit owned-restaurant selection.
8. Public menu and public menu-item handlers can still rely on branch lookup and may not independently prove every returned record is under the resolved restaurant.
9. Direct-ID modules outside the Phase 1.1 files remain materially exposed.
10. No database-backed authorization tests are present.

---

## 2. Previous Rejection Findings — Current Status

### A. Conflicting scope values

**Status: Partially corrected**

`getClientCandidates` now normalizes restaurant and branch values and rejects multiple differing concrete IDs.

Evidence: [authorizationScope.ts](/E:/My_Own_Project/Resturent-web/server/src/utils/authorizationScope.ts:49)

Remaining defects:

- `all` and concrete branch values are checked by separate logic and conflict blocks are duplicated.
- `x-restaurant-id: B` is checked against owner scope.
- Restaurant manager scope rejects a mismatched tenant ID.
- Branch manager scope rejects differing body/query/header values.

However, downstream controllers can still read a direct header/body branch separately instead of `req.scope.selectedBranchId`.

---

### B. Inventory

**Status: Partially corrected**

Positive evidence:

- Batch expire/delete routes now use `requireConcreteBranchMiddleware`.
- Inventory controllers obtain selected branch from `req.scope`.
- Batch lookup accepts optional restaurant ID.
- Inventory create stores canonical restaurant and branch.

Evidence:

- [inventory.routes.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/inventory/inventory.routes.ts:54)
- [inventory.controller.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/inventory/inventory.controller.ts:5)
- [inventory.service.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/inventory/inventory.service.ts:608)

Remaining defect:

- Restock and deduct persistence filters only `{ _id, branchId }`, not `restaurantId`.
- Update/delete lookup filters only `{ _id, branchId }`.
- Batch restock and wastage use branch-only lookup in transactions.
- The service receives branch from canonical scope for modified controllers, but it does not independently receive the tenant ID for most operations.

This remains a critical defense-in-depth gap if branch IDs are reused or an inventory document is reassigned to another branch.

---

### C. Recipes

**Status: Partially corrected**

Recipe controllers now use `req.scope.restaurantId` and `req.scope.selectedBranchId`.

Evidence:

- [recipe.controller.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/recipe/recipe.controller.ts:5)
- [recipe.service.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/recipe/recipe.service.ts:21)

Remaining defect:

- Recipe upsert does not verify that `productId` belongs to the scoped restaurant/branch.
- Recipe upsert does not verify each inventory item belongs to the scoped restaurant/branch.
- This allows a scoped branch to create a recipe linking another branch's product or inventory item if the IDs are known.

Severity: High.

---

### D. Product and category persistence

**Status: Correct for direct update/delete repository paths**

Product update/delete now use scoped repository filters.

Evidence:

- [product.repository.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/product/product.repository.ts:94)
- [categoryController.ts](/E:/My_Own_Project/Resturent-web/server/src/controllers/categoryController.ts:111)

Remaining defects:

- Product create is scoped by canonical context, but category membership is not explicitly verified against branch/restaurant.
- Product update initially performs a scoped read, then updates with ID/restaurant/branch scope.
- Category update/delete perform scoped lookup and then scoped persistence.

Race weakness remains only in unusual ownership reassignment, but it is much reduced.

Severity: Medium for cross-reference integrity.

---

### E. Dynamic permissions

**Status: Partially corrected**

Effective direct and roleRef permissions are combined in the canonical scope and mirrored onto `req.user.permissions`.

Evidence:

- [authorizationScope.ts](/E:/My_Own_Project/Resturent-web/server/src/utils/authorizationScope.ts:100)
- [permission.middleware.ts](/E:/My_Own_Project/Resturent-web/server/src/middleware/permission.middleware.ts:9)
- [authenticateAndAuthorize.ts](/E:/My_Own_Project/Resturent-web/server/src/middleware/authenticateAndAuthorize.ts:30)

Remaining defects:

- `IUser.permissions` is not declared as a persisted field/schema field, although runtime uses it.
- `roleRef` restaurant/branch ownership is not verified when permissions are inherited.
- Direct user permissions are not part of the actual Mongoose schema.
- `checkPermission` now enforces permissions but route usage is uneven.
- `requirePermission` and `checkPermission` should share one helper rather than separate implementations.

Severity: High.

---

### F. Reports and analytics

**Status: Partially corrected**

Branch-only analytics now reject tenant-wide scope instead of falling back to a branch.

Evidence:

- [analytics.controller.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/analytics/analytics.controller.ts:36)

Report controllers have mostly removed `req.user.branchId`.

Multi-branch comparison now includes restaurant and allowed branch filters.

Evidence:

- [reports.service.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/reports/reports.service.ts:1759)

Remaining defects:

- Tenant-wide reporting is not implemented for standard sales/product/payment report controllers.
- Tenant-wide scope falls through to `req.branchId`, which is undefined, and returns a missing branch error.
- This breaks legitimate All Branches workflows instead of performing tenant-wide aggregation.
- The report service functions accept one `branchId`, not a tenant-wide branch list.
- Analytics service accepts only one branch ID.

Severity: High compatibility/design defect.

---

### G. Multiple owned restaurants

**Status: Correctly enforced but incomplete**

Owner/admin scope checks ownership and includes `ownedRestaurantIds`.

However:

- Login and refresh response payloads do not expose the owned restaurant list or explicit selection state.
- Multiple owned restaurants require a supplied ID but the UI has no server response contract for requesting selection.
- One owner may use `user.restaurantId` stale if reassigned.
- The implementation does not silently choose the first restaurant, which is correct.

Severity: Medium.

---

### H. Public tenant isolation

**Status: Improved, but not fully verified**

Public branch list and single branch detail are tenant-scoped.

Evidence:

- [publicRoutes.ts](/E:/My_Own_Project/Resturent-web/server/src/routes/publicRoutes.ts:65)

Remaining defects:

- Public menu service verifies branch and loads branch's restaurant before building product filters.
- Public menu still accepts arbitrary `x-restaurant-id` in the client, but the service compares some values inconsistently.
- Public middleware is applied globally to every public route and may interpret a menu item ID or branch path parameter incorrectly if no branch is supplied.
- Public branch listing in a multi-tenant deployment requires an explicit slug/branch/configured tenant and currently can return 400 for ambiguous multi-restaurant deployments.
- Public cart validation and booking/order paths do not have a complete public tenant-attached menu/branch matrix.

Severity: Medium to High, not fully verified.

---

### I. Inventory batch route guards

**Status: Correct at the route, incomplete in persistence**

Both batch expire/delete routes now use `requireConcreteBranchMiddleware`.

Batch lookup includes branch and optional restaurant.

Remaining defect:

- Optional restaurant parameter can be omitted by another caller.
- Batch expire/delete should require restaurant rather than accept it optionally.

Severity: Medium.

---

## 3. Backend Fallback Audit

### Unsafe authenticated fallbacks

#### Orders

`order.service.ts` still contains:

- `input.branchId || DEFAULT_BRANCH_ID || DEFAULT_RESTAURANT_ID`

Evidence:

- [order.service.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/order/order.service.ts:203)

Classification: Unsafe later-migration fallback.

#### Deals

`deal.service.ts` uses `DEFAULT_RESTAURANT_ID` for create/list.

Evidence:

- [deal.service.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/deal/deal.service.ts:115)
- [deal.service.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/deal/deal.service.ts:225)

Classification: Unsafe authenticated fallback.

#### Booking

`bookingService.ts` still falls back to `DEFAULT_BRANCH_ID`.

Evidence:

- [bookingService.ts](/E:/My_Own_Project/Resturent-web/server/src/services/bookingService.ts:356)

Classification: Unsafe for authenticated writes but some public/availability uses require a separate public branch context.

#### Inventory

The modified controller no longer uses `DEFAULT_BRANCH_ID`, but the inventory service receives branch and some operations lack restaurant in the persistence filter.

Classification: Branch-safe with restaurant defense gap.

#### Recipe

The modified controller no longer uses header or default fallback.

Recipe service receives canonical branch/restaurant and stores both.

Classification: Safe scope source, but cross-reference validation is missing.

#### Analytics/report

Modified analytics/report controllers no longer use authenticated default branch fallbacks.

Several report methods still require exactly one branch and tenant-wide aggregation is incomplete.

Classification: Safe from branch fallback, but incomplete for legitimate tenant-wide reads.

### Safe public compatibility

Public `resolvePublicRestaurantId` uses:

- Unique restaurant slug.
- Active branch relationship.
- Configured single tenant fallback.
- Single active restaurant fallback.

Classification: Safe when public context is explicit. The `DEFAULT_RESTAURANT_ID` fallback remains configuration-dependent and must not be used for authenticated writes.

### Safe branch-locked usage

The following are safe when canonical scope is attached:

- Staff branch field.
- `protect` assigned branch.
- `authenticateAndAuthorize` branch locking.
- Branch-specific inventory and recipe controllers.

---

## 4. Route Coverage Matrix

| Module | Authentication | Canonical scope | Concrete branch | Database ownership | Verdict |
|---|---|---|---|---|---|
| Orders | protect/extractUser | Partial | Mixed | findById/code or branch filters | Bypass direct-ID remains |
| Inventory | protect | Yes on selected routes | Yes on writes | Branch filter; some no restaurant | Conditional |
| Products | protect | Yes | Yes | Scoped update/delete | Improved |
| Categories | protect | Yes | Yes | Scoped update/delete | Improved |
| Recipes | protect | Yes | Yes | Restaurant+branch filter | Cross-reference gap |
| Reports | protect+tenantMiddleware | Partial | Mixed | Single branch mostly | Tenant-wide incomplete |
| Analytics | protect | Branch only | Yes | Branch-only | Tenant-wide unsupported |
| Deals | protect+permissions | Partial | Not guaranteed | Service uses default tenant | Unsafe |
| Coupons | protect+attachBranch | Partial | Not route guard | Direct ID operations | Remaining direct-ID risk |
| Refunds | protect+attachBranch | Partial | Not route guard | Direct ID operations | Remaining direct-ID risk |
| Bookings | protect/public | Partial | Mixed | Direct ID operations | Remaining direct-ID risk |
| Tables | protect | Partial | Mixed | Mixed direct scope | Remaining risk |
| Delivery | protect+attachBranch | Partial | Not guard | Direct tracking IDs | Remaining risk |
| Staff | enterprise middleware | Yes | Assigned/selected | Staff repository scope varies | Needs integration tests |
| Payroll | enterprise middleware | Yes | Assigned/selected | Repositories often scoped | Conditional |
| Leave | enterprise middleware | Yes | Assigned/selected | Repositories mixed | Conditional |
| Shifts | enterprise middleware | Yes | Assigned/selected | Repository scoped likely | Conditional |
| Attendance | enterprise middleware | Yes | Assigned/selected | Repository mixed | Conditional |
| Reviews | protect | Partial | Not canonical in all paths | Direct order/review lookup | Remaining risk |
| Loyalty | protect+attachBranch | Partial | Not route guard | User/branch records mixed | Remaining risk |
| Public branches/menu | Public resolver | Public tenant | Branch selection | Branch/restaurant filters partly | Improved |

---

## 5. Persistence Verification

### Inventory

Correct:

- Create stores restaurant and branch.
- Batch lookup includes branch and optional restaurant.
- Restock/deduct/update/delete use branch in persistence.

Not correct enough:

- Restock/deduct/update/delete do not include restaurant in final filter.
- Batch restock and wastage service operations should include restaurant in every item lookup.

### Recipes

Correct:

- Recipe upsert uses restaurant and branch in the Mongo filter.
- Recipe read/delete use restaurant and branch.

Missing:

- Product ownership validation.
- Inventory ownership validation.

### Products

Correct:

- Update uses `_id + restaurantId + branchId`.
- Delete uses `_id + restaurantId + branchId`.

Risk:

- Create does not validate category against branch/restaurant.
- Product repository read uses ID-first for some public/order flows.

### Categories

Correct:

- Update/delete use `_id + restaurantId + branchId`.

Risk:

- Create adds canonical ownership, but repeated controller reads may differ.

---

## 6. Dynamic Permission Verification

The effective permission source is:

- Direct `IUser.permissions`.
- Active populated `roleRef.permissions`.

Problems:

- Direct permissions are not in the Mongoose schema.
- RoleRef tenant/branch relationship is not validated.
- `checkPermission` and `requirePermission` should accept `req.scope.permissions` as the only source.
- The route has no database-backed test for role/permission combinations.

Verdict: Partially implemented.

---

## 7. Public Workflow Compatibility

Public tenant filtering improved branch listing and branch detail.

Public menu service loads branch ownership and filters product data by branch/restaurant.

QR/table flows remain likely compatible because they use branch IDs.

Risks:

- Public global middleware may treat a public menu item ID or booking route param as branch candidate only if no branch/header/query is supplied.
- Public booking and order controllers still call fallback branch resolution, so complete tenant consistency is not proven.

---

## 8. Test Evidence

Available evidence:

- `authorization_scope_checks.ts` pure assertions.
- Backend TypeScript type-check.
- No Jest/Vitest test files matched.
- No MongoDB integration test suite matched.
- No browser test suite matched.
- `api_test_runner.ts` is destructive and was not executed.

Database-backed negative tests are not present.

No runtime database isolation was established.

---

## 9. Required Corrections

1. Add tenant filter to every inventory mutation and batch lookup.
2. Validate recipe product and inventory item ownership.
3. Add category and product cross-reference validation.
4. Validate roleRef restaurant/branch permissions.
5. Persist or reliably populate effective direct permissions.
6. Implement tenant-wide report and analytics aggregation.
7. Rework login/refresh for explicit multiple-restaurant selection.
8. Remove authenticated `DEFAULT_*` fallbacks from orders, booking, deals and stock paths.
9. Add scoped persistence to refund/coupon/delivery/booking/table/order modules in later direct-object remediation.
10. Add isolated MongoDB integration tests and route/API authorization tests.

---

## 10. Final Acceptance Decision

**Verdict: REJECTED**

The canonical scope is a better foundation, but it is not yet consistently authoritative through actual MongoDB mutations.

The implementation has not demonstrated:

- Tenant + branch ownership in every selected inventory mutation.
- Recipe product/inventory cross-ownership validation.
- Complete tenant-wide reporting.
- Safe login/refresh multiple-restaurant selection.
- Database-backed authorization tests.

Phase 1.1 should remain blocked until these remaining gaps are closed or moved to an explicitly bounded subsequent phase with no acceptance ambiguity.

## PHASE 1.2A IMPLEMENTATION STATUS

Phase 1.2A source remediation has added scoped inventory, recipe and product/category operations.

Database-backed isolation remains unverified. Movement schemas still lack restaurantId, and no migration is proposed in this implementation.
