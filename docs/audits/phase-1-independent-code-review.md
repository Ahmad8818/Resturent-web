# Phase 1 Independent Code Review

**Review date:** 2026-11-26
**Scope:** Actual Phase 1 implementation changes
**Mode:** Read-only source and Git-diff review
**Production database:** Not used
**Destructive test runner:** Not executed

## 1. Executive Verdict

**Verdict: REJECTED**

The implementation introduces a useful canonical scope structure and improves authentication middleware, but it does not yet establish reliable server-authoritative tenant and branch behavior across the actual routes.

Phase 1 should not be considered accepted until the blocking findings below are corrected or explicitly and safely constrained.

### Blocking reasons

1. Several selected write routes are guarded only at the route level, while controllers continue using unverified header, user or default branch fallbacks.
2. Inventory batch expire/delete write routes are missing concrete-branch guards.
3. Canonical scope does not currently detect conflicting branch or restaurant values supplied simultaneously in header/query/body.
4. `tenantMiddleware` and `protect` can be duplicated, but tenant-wide report and analytics paths can still fall back to a user's assigned branch or `DEFAULT_*`.
5. Dynamic permission middleware is inconsistent: `requirePermission` does not receive the effective permissions loaded by the canonical scope.
6. Direct record persistence remains ID-based for product and category update/delete paths.
7. Public branch discovery remains cross-tenant.

## 2. Files Reviewed

- `server/src/utils/authorizationScope.ts`
- `server/src/utils/resolveBranchId.ts`
- `server/src/utils/security.ts`
- `server/src/middleware/protect.ts`
- `server/src/middleware/authenticateAndAuthorize.ts`
- `server/src/middleware/auth.middleware.ts`
- `server/src/middleware/tenant.middleware.ts`
- `server/src/middleware/attachBranch.ts`
- `server/src/middleware/extractUser.ts`
- `server/src/models/User.ts`
- `server/src/types/express.d.ts`
- `server/src/types/requests.ts`
- `server/src/modules/inventory/inventory.routes.ts`
- `server/src/modules/inventory/inventory.controller.ts`
- `server/src/modules/product/product.routes.ts`
- `server/src/modules/product/product.controller.ts`
- `server/src/modules/recipe/recipe.routes.ts`
- `server/src/modules/recipe/recipe.controller.ts`
- `server/src/routes/categoryRoutes.ts`
- `server/src/controllers/categoryController.ts`
- `server/src/modules/reports/reports.controller.ts`
- `server/src/modules/analytics/analytics.controller.ts`
- `server/src/scripts/authorization_scope_checks.ts`
- Route definitions across the server that consume authentication, tenant or branch middleware

## 3. Actual Implementation Changes Verified

### Correctly implemented foundation pieces

- `buildAuthorizationScope` derives tenant and branch relationships from database-backed `User`, `Restaurant` and `Branch` records.
- Owner/admin branch scope verifies the selected branch belongs to an owned restaurant.
- Branch-locked roles use `user.branchId`.
- Restaurant-scope managers can receive a list of active branches in their assigned restaurant.
- `managerScope` is now declared on `IUser` and the Mongoose schema.
- `protect` and `authenticateAndAuthorize` both attach canonical scope fields.
- `resolveBranchId` no longer reads `DEFAULT_BRANCH_ID`.
- Public `attachBranch` validates public branch IDs and rejects inactive/missing branches.
- Concrete-write middleware rejects tenant-wide scope for selected routes.

### Confirmed owner/admin behavior

The owner/admin branch resolution in [authorizationScope.ts](/E:/My_Own_Project/Resturent-web/server/src/utils/authorizationScope.ts:118) checks `Restaurant.owner === user._id`.

It verifies supplied restaurant IDs and supplied branches against owned restaurants and active branches.

This is correct for a simple one-restaurant owner and for a header-selected owned branch.

### Confirmed branch-lock behavior

For non-restaurant-scope roles, [authorizationScope.ts](/E:/My_Own_Project/Resturent-web/server/src/utils/authorizationScope.ts:252) forces `selectedBranchId` to the user's assigned branch.

If body/query/header supplies a different valid branch, it rejects the request.

This correctly covers branch-scope managers and staff when the canonical scope builder is reached.

## 4. Security Vulnerabilities Remaining

### P1-REV-001 — Owner and restaurant-manager client sources are not internally conflict-checked

- **Severity:** High
- **Affected files:** [authorizationScope.ts](/E:/My_Own_Project/Resturent-web/server/src/utils/authorizationScope.ts:49)
- **Evidence:** `getClientCandidates` collects restaurant and branch candidates but then chooses only the first converted candidate.
- **Root cause:** A header/query/body conflict is not rejected. Only one source wins.
- **Impact:** The canonical scope may select a valid branch A, while an old downstream controller may read a different body/query branch B. The selected branch is not consistently propagated across routes.
- **Recommended correction:** Normalize all supplied tenant/branch candidates. Require all supplied concrete IDs to agree. Reject conflicting IDs with 400/403. Do not choose one arbitrarily.

This is especially important because several controllers still read request headers, bodies and `req.user.branchId` directly.

### P1-REV-002 — Inventory write controllers still bypass canonical selected branch

- **Severity:** High
- **Affected file:** [inventory.controller.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/inventory/inventory.controller.ts:31)
- **Evidence:** Restock, deduct, update and delete use `req.user.branchId || DEFAULT_BRANCH_ID`. They do not use `req.scope.selectedBranchId`.
- **Execution evidence:** An owner or restaurant-scope manager can pass the route guard with a selected header branch, but the controller mutates the assigned/default branch instead.
- **Root cause:** Route guard and persistence code disagree on source of truth.
- **Impact:** Valid owner/restaurant-manager branch workflows can target the wrong branch or fail; manipulated branch context can be inconsistent between middleware and persistence.
- **Recommended correction:** Every inventory mutation must use `req.scope.restaurantId` and `req.scope.selectedBranchId`, including batch operations.

### P1-REV-003 — Recipe write controllers can bypass canonical selected branch

- **Severity:** Medium to High
- **Affected file:** [recipe.controller.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/recipe/recipe.controller.ts:8)
- **Evidence:** Branch priority is header, then `req.user.branchId`, then `DEFAULT_BRANCH_ID`.
- **Root cause:** The route guard validates the canonical scope, but the controller independently resolves branch context.
- **Impact:** A stale header or default branch can disagree with canonical scope.
- **Recommended correction:** Derive recipe branch and restaurant exclusively from canonical scope for guarded writes.

### P1-REV-004 — Inventory batch write routes lack concrete-branch guards

- **Severity:** High
- **Affected file:** [inventory.routes.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/inventory/inventory.routes.ts:70)
- **Evidence:** `/batch/:batchId/expire` and `/batch/:batchId/delete` have no `requireConcreteBranchMiddleware`.
- **Root cause:** Only some inventory mutation routes were updated.
- **Impact:** Tenant-wide or missing-branch inventory operations can reach batch controllers.
- **Recommended correction:** Add the concrete-write guard to both routes.

### P1-REV-005 — Product update/delete persist with bare IDs

- **Severity:** High
- **Affected files:** [product.service.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/product/product.service.ts:230), [product.repository.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/product/product.repository.ts:93)
- **Evidence:** The service performs a scoped lookup, then calls bare `updateById(id, body)` or `deleteById(id)`.
- **Root cause:** Ownership is checked before persistence but not enforced atomically in the update/delete operation.
- **Impact:** Direct-ID mutation remains reusable and race-prone.
- **Recommended correction:** Pass the canonical restaurant/branch filter into repository update/delete operations.

### P1-REV-006 — Category update/delete persist with bare IDs

- **Severity:** High
- **Affected file:** [categoryController.ts](/E:/My_Own_Project/Resturent-web/server/src/controllers/categoryController.ts:95)
- **Evidence:** A scoped lookup is followed by `findByIdAndUpdate` or `findByIdAndDelete`.
- **Root cause:** Ownership is not included in the persistence operation.
- **Impact:** The pattern retains direct-ID mutation risk.
- **Recommended correction:** Use scoped `findOneAndUpdate`/`findOneAndDelete` filters.

### P1-REV-007 — Dynamic permissions are not attached to the canonical user

- **Severity:** High
- **Affected files:** [authorizationScope.ts](/E:/My_Own_Project/Resturent-web/server/src/utils/authorizationScope.ts:67), [authenticateAndAuthorize.ts](/E:/My_Own_Project/Resturent-web/server/src/middleware/authenticateAndAuthorize.ts:33), [permission.middleware.ts](/E:/My_Own_Project/Resturent-web/server/src/middleware/permission.middleware.ts:24)
- **Evidence:** Effective permissions are stored in `AuthorizationScope.permissions`, but `req.user.permissions` is never populated.
- **Root cause:** `requirePermission` reads `user.permissions`.
- **Impact:** Non-admin users with valid active role permissions can receive 403, or route permission behavior remains inconsistent.
- **Recommended correction:** Attach one effective permission array to `req.user.permissions` and verify `req.scope.permissions` is the source of truth.

### P1-REV-008 — Tenant-wide reports and analytics can silently fall back to a branch

- **Severity:** High
- **Affected files:** [reports.controller.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/reports/reports.controller.ts:43), [analytics.controller.ts](/E:/My_Own_Project/Resturent-web/server/src/modules/analytics/analytics.controller.ts:36)
- **Evidence:** Reports and analytics use `req.branchId || req.user.branchId` or `DEFAULT_BRANCH_ID`.
- **Root cause:** Canonical tenant-wide scope does not yet have an operation-specific report branch contract.
- **Impact:** Tenant-wide reporting can return assigned-branch data instead of restaurant-wide data. It may also use a default branch.
- **Recommended correction:** Add explicit read modes and pass a branch list/no branch filter from canonical scope; remove authenticated default fallbacks.

### P1-REV-009 — Multiple owned restaurants require an extra mode only in some cases

- **Severity:** Medium
- **Affected file:** [authorizationScope.ts](/E:/My_Own_Project/Resturent-web/server/src/utils/authorizationScope.ts:139)
- **Evidence:** If the admin owns multiple restaurants and has no `restaurantId` or restaurant selection, the scope builder throws 400.
- **Root cause:** No tenant selector is part of JWT or canonical context.
- **Impact:** Valid owner multi-tenant navigation can become unusable after login or refresh.
- **Recommended correction:** Return an explicit tenant-selection state or require a selected owned restaurant consistently. Never infer by the first restaurant.

## 5. Authorization Inconsistencies

### Owner/admin

Correct for a concrete owned branch, with the important exceptions in P1-REV-001.

Owner/admin tenant-wide scope is not a branch write target only where concrete-write middleware is used. Many old routes do not call that middleware.

### Restaurant-scope manager

Canonical scope is correct for assigned restaurant and active branch membership.

It can still lose the selected branch in downstream controllers that read `req.user.branchId` or `DEFAULT_BRANCH_ID`.

### Branch-scope manager/staff

Canonical scope locks assigned branch correctly.

This policy is undermined on routes that do not consume canonical scope and directly use user/body/header/default values.

### Other roles

The implementation gives all non-user roles an assigned-branch scope.

However, actual route permissions remain inconsistent:

- `kitchen`, `chef`, `waiter`, `delivery`, `cashier`, `cleaner`, `security`, `other` are assigned branch scope.
- No role-specific branch policy exists for public `user`.
- Dynamic roleRef permissions are not attached correctly.
- `checkPermission` remains non-enforcing for non-admin users.
- `requirePermission` does not read canonical scope permissions.

## 6. Middleware Integration Findings

### Correct integration

- `protect` attaches canonical scope before downstream handlers.
- `authenticateAndAuthorize` attaches canonical scope before staff/payroll/branch routes.
- `tenantMiddleware` rebuilds canonical scope after `protect`.
- `attachBranch` rebuilds canonical scope for authenticated routes.
- Public `extractUser` can preserve guest order flows.

### Integration defects

- Global `attachBranch` runs before authentication on every request. It is compatible only because it returns as public context until `protect` or enterprise middleware overwrites it.
- `/refund`, `/coupon`, `/delivery` and `/loyalty` execute `attachBranch` before or after authentication in route-specific positions. The duplicate execution is mostly harmless but creates unnecessary database lookups.
- `/reports` executes `protect`, then `tenantMiddleware`, then controllers. Tenant-wide scope may be lost in controller fallback logic.
- `/settings` executes `authMiddleware`, then `tenantMiddleware`, rebuilding scope twice.
- `/shift/:id/staff` applies `authenticateAndAuthorize` twice.
- Many routes still use `protect` only and do not call `requireConcreteBranch` or `tenantMiddleware`.

## 7. Fallback Search

### `DEFAULT_BRANCH_ID`

Still used outside tenant-wide Phase 1 work in:

- Orders
- Booking service
- Inventory controller
- Recipe controller
- Analytics
- Stock/audit fallbacks

Authenticated usage remains unsafe if branch-specific write fallback is used.

No change in this review can prove these routes are tenant-safe until they are migrated.

### `DEFAULT_RESTAURANT_ID`

Still used in:

- Deals
- Orders
- Booking service
- Analytics
- Recipe controller
- Stock/audit

Authenticated deal creation explicitly uses an environment restaurant instead of owner scope, leaving a serious later migration requirement.

### Direct `req.user.branchId`

Still used by controllers and services.

It is safe only for branch-locked roles and where no selected branch is allowed.

It is unsafe for owner and restaurant-scope manager writes because it ignores the selected branch.

### Client branch/restaurant headers

Canonical middleware validates them only for routes that reach canonical scope.

Old controllers also consume them directly, so the final database operation is not always canonical.

## 8. Public Route Compatibility

### Correct public behavior

Public menu and branch routes do not pass through a required authenticated user check.

Guest order creation still uses `extractUser`, then `attachBranch`.

The public branch candidate is validated only against active branch existence.

Public scope is attached without attempting JWT authentication.

### Public route regressions

No direct crash was found from the changed `attachBranch` for public routes.

Potential public regression:

- A public request with a valid branch ID works.
- A public request with no branch ID continues.
- A public request with an invalid non-ObjectId branch ID is silently ignored by `attachBranch`, while a downstream handler may apply its own fallback.

### Existing public tenant issue

`GET /api/public/branches` still calls `BranchModel.find({ isActive: true })` without a restaurant filter.

This is not introduced by Phase 1 but remains a cross-tenant public disclosure.

`server/src/routes/publicRoutes.ts:93`

## 9. Write Route Protection

### Inventory

Route guards exist for most writes.

Missing:

- Batch expire.
- Batch delete.

Controller persistence still ignores selected branch in many mutations.

### Product

Write routes use concrete branch guards.

Update/delete persistence remains direct-ID/repository split.

Create tenant/branch combination must still be validated before persistence.

### Recipe

Write routes use concrete branch guards.

Controller fallback logic must migrate to canonical scope.

### Category

Write routes use concrete branch guards.

Update/delete persistence remains direct-ID.

Create uses both canonical middleware and potentially stale `req.user.restaurantId`/header data.

### Missed write routes

Concrete guard review found missed or unguarded branch writes in:

- Inventory batch expire/delete
- Table create/update/delete
- Booking create/update/status/delete
- Deals
- Refunds
- Coupons
- Delivery
- Orders
- Staff/payroll/leave/shift/attendance writes

These routes are outside Phase 1 object-mutation scope but remain Phase 1 foundation compatibility risks.

## 10. Type Safety and Error Handling

### Correct

- Typed `AuthorizationScope` is added.
- Express request types include scope and token payload.
- Invalid ObjectId tenant/branch values return 400.
- Inactive/invalid branch and restaurant states fail rather than broaden scope.
- Missing user assignment fails with 403.
- Concrete-write scope helper prevents mode `restaurant-wide`.

### Defects

- Scope and direct request fields can disagree because `req.scope`, `req.branchId`, `req.restaurantId`, `req.user.branchId` are independently maintained.
- `scope.restaurantId` is optional, while many middleware assumptions require it.
- `scope.mode: restaurant` is ambiguous for tenant-wide reads.
- Multiple owned restaurants are not represented in the scope as `ownedRestaurantIds`; only one `restaurantId` is selected.
- `IUser.permissions` is declared but not persisted by schema.
- Effective role permissions are not attached to `req.user.permissions`.

## 11. Test Review

### Existing pure script

[authorization_scope_checks.ts](/E:/My_Own_Project/Resturent-web/server/src/scripts/authorization_scope_checks.ts:1) tests helper functions only:

- Owner can select Tenant A.
- Owner cannot select Tenant B.
- Owner branch membership.
- Branch manager membership.
- Restaurant manager membership.
- Tenant-wide scope cannot be used as a write.

It does not test:

- Database ownership.
- `buildAuthorizationScope`.
- `protect`.
- `authenticateAndAuthorize`.
- `tenantMiddleware`.
- `attachBranch`.
- Inactive restaurants or branches.
- Conflicting header/query/body sources.
- Middleware execution order.
- Direct controller persistence.
- JWT refresh reassignment.
- Multiple owned restaurants.
- Public route behavior.
- Admin/manager/staff API integration.

It does not establish runtime authorization correctness.

### Destructive existing runner

`server/src/scripts/api_test_runner.ts` calls `mongoose.connection.db?.dropDatabase()` around line 91.

It was not executed.

It is unsuitable for isolated MongoDB authorization testing until destructive behavior is removed or strictly isolated.

## 12. False Positives in the Original Audit

- Type-check success was not evidence of runtime authorization; this is now clearly distinguished.
- The implementation does improve middleware context but does not repair direct-ID mutations.
- Product update/delete is a confirmed scope-persistence pattern issue, but not proven as a runtime exploit.
- Public branch cross-tenant exposure remains real, but was not changed by this implementation.
- Branch mixing cannot be attributed solely to React Query based on Phase 1 code.

## 13. Required Corrections

1. Add conflict validation across header/query/body tenant and branch candidates.
2. Store `ownedRestaurantIds` in canonical scope or use an explicit selection state.
3. Attach effective permissions to `req.user.permissions` and `req.scope.permissions`.
4. Use canonical branch and restaurant fields in inventory, recipe and analytics/report controllers.
5. Remove authenticated `DEFAULT_BRANCH_ID` and `DEFAULT_RESTAURANT_ID` fallbacks.
6. Add concrete-branch guards to inventory batch expire/delete.
7. Make product/category update/delete persistence scoped.
8. Make tenant-wide reports explicitly tenant-wide and prevent branch fallback.
9. Add database-backed middleware and route tests.
10. Split write and tenant-wide read scope rules so `restaurant` and `restaurant-wide` are unambiguous.

## 14. Missing Integration Test Plan

Use an isolated MongoDB database and fixtures:

### Fixtures

- Tenant A / Restaurant A
- Branch A1
- Branch A2
- Tenant B / Restaurant B
- Branch B1
- Owner A
- Owner B
- Restaurant-scope Manager A
- Branch-scope Manager A1
- Branch-scope Manager A2
- Staff A1
- Staff A2
- Customer

### Required cases

1. Owner A reads A1.
2. Owner A reads A2.
3. Owner A cannot read B1.
4. Owner A with unauthorized x-restaurant-id gets 403.
5. Owner A with unauthorized x-branch-id gets 403.
6. Branch Manager A1 reads A1.
7. Branch Manager A1 rejects A2 header/query/body.
8. Branch Manager A1 rejects B1.
9. Restaurant Manager A reads A1 and A2.
10. Restaurant Manager A rejects B1.
11. Restaurant Manager tenant-wide report does not substitute branch A1.
12. Conflicting header/query/body branch IDs are rejected.
13. Conflicting tenant/header/body IDs are rejected.
14. Missing branch on guarded write returns 400.
15. Admin tenant-wide read works.
16. Tenant-wide scope cannot update/delete any inventory record.
17. Owner selected Branch A2 inventory mutates A2, not default/user branch.
18. Restaurant Manager selected A2 recipe/product/category mutates A2.
19. Branch Manager inventory batch expire/delete stays on A1.
20. Public branch/menu/booking flows remain functional.

Do not run `api_test_runner.ts` against any database it may reset.

## 15. Backward Compatibility Risks

- Owner with multiple restaurants may now receive 400 until explicitly selecting restaurant context.
- Branch-scope manager with conflicting request values receives 403.
- Restaurant-scope managers with missing write branch now receive 400.
- Inventory owner writes may become incorrect until controllers consume canonical scope.
- Recipe writes may become inconsistent between header and canonical scope.
- Dynamic permission behavior may break valid non-admin permission workflows.
- Public QR/table links may depend on branch query/body behavior and should be integration-tested.
- Existing reports may not support tenant-wide scope despite UI “All Branches”.

## 16. Phase 1 Acceptance Decision

**REJECTED**

Phase 1 has a valid foundational architecture, but actual write and report paths do not consistently consume it.

The implementation cannot be accepted as the tenant/branch authorization foundation until:

- conflicting client scope candidates are rejected,
- guarded controllers consume canonical scope,
- tenant-wide reports do not fall back to default/assigned branch,
- direct-ID persistence patterns are corrected or their routes remain outside acceptance scope,
- inventory batch writes are guarded,
- effective permissions are attached consistently,
- database-backed integration tests prove the policy.

## PHASE 1.1 REMEDIATION RESULTS

### Findings corrected

- Concrete scope candidates are normalized and conflicting restaurant/branch values fail safely.
- `AuthorizationScope` now carries owned restaurant IDs and effective permissions.
- `checkPermission` and `requirePermission` use canonical scope permissions.
- Inventory and recipe authenticated handlers now use canonical branch/restaurant scope.
- Inventory batch expire/delete routes require concrete scope and pass restaurant context to persistence.
- Product update/delete and category update/delete use scoped MongoDB filters.
- Public branch discovery resolves active restaurant context and filters branches.
- Multi-branch report aggregation includes restaurant and allowed branch filters.
- Report export list/status operations include tenant scope and optional branch scope.

### Findings still open

- Database-backed authorization tests were not executed.
- Tenant-wide analytics/report implementations require more complete aggregation work.
- Direct-ID modules outside this remediation remain out of scope.
- Public menu and QR/table flows need isolated end-to-end verification.
- Duplicate middleware chains require route-level integration review.

### Tests executed

- Backend TypeScript type-check passed.
- Safe authorization policy script passed.
- Git diff whitespace check passed.
- `api_test_runner.ts` was not executed.
