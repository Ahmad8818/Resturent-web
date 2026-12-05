# Phase 1.2A — Database Ownership and Cross-Reference Remediation Plan

**Status:** Read-only planning
**Scope:** Inventory, recipes, product/category ownership and tenant-aware persistence
**Database migrations:** None proposed
**Destructive testing:** Prohibited

## A. Execution Summary

Phase 1.2A should close the remaining database-layer ownership gaps identified after Phase 1.1. It does not implement direct-object authorization for unrelated modules.

The target pattern is:

```ts
{
  _id: recordId,
  restaurantId: verifiedRestaurantId,
  branchId: verifiedBranchId,
}
```

For tenant-wide operations, branch scope must be an explicit `$in` allowlist and must include the authorized restaurant.

For branch-specific writes, both tenant and branch must be concrete.

---

# B. Inventory Ownership Remediation

## P1.2A-INV-001 — Restock filter omits restaurant ownership

**Severity:** Critical

**Exact files**

- `server/src/modules/inventory/inventory.controller.ts`
- `server/src/modules/inventory/inventory.service.ts`

**Functions and lines**

- `restockItem`: controller line 20
- `InventoryService.restockItem`: service around line 650
- `InventoryItemModel.findOneAndUpdate`: service around line 657

**Current implementation**

The controller passes only:

```ts
itemId
branchId
quantity
unit
```

The service performs:

```ts
InventoryItemModel.findOneAndUpdate(
  { _id: itemId, branchId },
  ...
)
```

**Root cause**

Restaurant ownership is available in `req.scope.restaurantId` but is not passed to the service.

**Expected policy**

Every inventory mutation must match:

```ts
{ _id: itemId, restaurantId, branchId }
```

**Recommended correction**

1. Add `restaurantId` to every inventory controller/service input.
2. Thread restaurant scope through restock, deduct, update and delete.
3. Add restaurant scope to stock movement records.
4. Include restaurant and branch in availability recalculation input if not already derived.

**Affected routes**

- `PATCH /api/inventory/:id/restock`
- `PATCH /api/inventory/:id/deduct`
- `PATCH /api/inventory/:id`
- `DELETE /api/inventory/:id`

**Regression tests**

- Tenant A A1 item restocks successfully.
- Tenant A A2 item is inaccessible from A1.
- Tenant B item ID cannot be restocked by Tenant A.

**Compatibility risk**

Low. Owner and manager branch workflows remain the same if the canonical scope is passed correctly.

---

## P1.2A-INV-002 — Deduct filter omits restaurant ownership

**Severity:** Critical

**Exact files**

- `inventory.controller.ts`
- `inventory.service.ts`
- `stockLog.model.ts`

**Functions and lines**

- `deductItem`: controller around line 49
- `InventoryService.deductItem`: service around line 670
- Final update: `{ _id: itemId, branchId, availableQuantity }`

**Current implementation**

The final stock update is branch-scoped but no restaurant is included.

**Root cause**

Branch is assumed to be globally unique enough for authorization, despite the tenant model.

**Recommended correction**

Use:

```ts
{
  _id: itemId,
  restaurantId,
  branchId,
  availableQuantity: { $gte: deductedBaseQty }
}
```

The existence check must repeat the same scoped filter.

StockLog creation must include:

- `restaurantId`
- `branchId`
- inventory item ID
- user ID

If `StockLog` has no restaurant field today, use existing branch relationship as the initial tenant lookup and add a repository-level inclusion if schema changes are approved later.

**Regression tests**

- Concurrent cross-tenant deduct cannot succeed.
- Insufficient stock with correct tenant returns expected error.
- Wrong tenant item ID returns not found.

---

## P1.2A-INV-003 — Update/delete operations omit restaurant ownership

**Severity:** Critical

**Exact files**

- `inventory.controller.ts`
- `inventory.service.ts`

**Functions**

- `updateInventoryItem`
- `deleteInventoryItem`

**Current implementation**

Both perform:

```ts
findOne({ _id: itemId, branchId })
```

Update uses `item.save()`.

Delete soft-deactivates the item after a branch lookup.

**Root cause**

The scope is incomplete and update/delete is not one atomic restaurant+branch mutation.

**Recommended correction**

1. Pass `restaurantId` and `branchId`.
2. Perform atomic `findOneAndUpdate` for quantity/name/min-threshold changes.
3. Perform soft-delete with a scoped `findOneAndUpdate`.
4. Do not mutate by `item.save()` unless a scoped document was first fetched and ownership is revalidated.

Delete recipe check must include restaurant and branch.

**Regression tests**

- Update wrong tenant item ID.
- Delete wrong branch item ID.
- Item reassigned between branches concurrently cannot be updated under stale scope.

---

## P1.2A-INV-004 — Batch restock lacks restaurant scope

**Severity:** High

**Exact file**

- `inventory.service.ts`

**Function**

- `restockItemBatch`

**Current implementation**

Transaction lookup:

```ts
InventoryItemModel.findOne({
  _id: input.productId,
  branchId: input.branchId,
}).session(session)
```

**Expected policy**

The batch operation must include restaurant and branch.

**Recommended correction**

Add `restaurantId` to `RestockBatchInput`.

Use:

```ts
{ _id: input.productId, restaurantId, branchId }
```

Create all inventory log records with the same tenant and branch.

**Regression tests**

- Batch restock Tenant A A1.
- Batch restock Tenant B B1.
- Batch restock A1 item ID in A2 context rejects.

---

## P1.2A-INV-005 — Wastage lacks restaurant scope

**Severity:** High

**Exact file**

- `inventory.service.ts`

**Function**

- `reportWastage`

**Current implementation**

Transaction lookup is `{ _id: inventoryItemId, branchId }`.

**Recommended correction**

Add restaurant:

```ts
{ _id: inventoryItemId, restaurantId, branchId }
```

Verify batch allocations and waste logs remain on the same tenant/branch.

**Regression tests**

- Wastage A1 succeeds.
- Wastage A2 item from A1 context rejects.
- Cross-tenant item ID rejects.

---

## P1.2A-INV-006 — Batch expiration/deletion optional restaurant scope

**Severity:** High

**Exact files**

- `inventory.controller.ts`
- `inventory.service.ts`
- `inventory.routes.ts`

**Functions**

- `manuallyExpireBatch`
- `softDeleteBatch`
- `findItemAndBatchByBatchId`

**Current implementation**

The route requires branch. Restaurant is passed for these handlers, but the service signature marks it optional.

**Recommended correction**

Make `restaurantId` required.

Change lookup to:

```ts
{
  restaurantId,
  branchId,
  "stockBatches._id": batchId,
}
```

Do not run batch mutation if tenant or branch is missing.

**Regression tests**

- A1 batch expires under A1 tenant.
- A2 batch cannot expire in A1 scope.
- B1 batch cannot expire under A tenant.
- Missing tenant rejects before transaction.

---

## P1.2A-INV-007 — Inventory read operations need tenant matching

**Severity:** Medium

**Exact file**

- `inventory.controller.ts`

**Current implementation**

`getInventoryItems` uses `enforceBranchScope`.

Low-stock and expiring reads use branch only.

**Recommended correction**

Every inventory read should include:

- `restaurantId`
- `branchId`

For tenant-wide reads, owner/manager scope must pass an allowed branch list and `$in`.

**Regression tests**

- A1 list excludes B1/A2.
- Tenant-wide manager list includes only authorized restaurants.

---

## P1.2A-INV-008 — Transaction and bulk mutation atomicity

**Severity:** Medium

**Current implementation**

Several operations use sessions for batches and wastage.

Other operations use one `findOneAndUpdate` or `item.save()`.

**Recommended correction**

Preserve existing transactions where present.

For stock quantity updates, add conditional atomic updates on available quantity.

For batch allocation and soft deletion, use session and scoped item lookup.

Do not resolve ownership after a mutation starts.

**Regression tests**

- Two concurrent deductions do not overspend stock.
- Batch restock and log commit or abort together.
- Stale branch reassignment cannot mutate wrong branch.

---

# C. Recipe Cross-Reference Remediation

## P1.2A-RCP-001 — Product reference is not validated

**Severity:** High

**Exact file**

- `server/src/modules/recipe/recipe.service.ts`

**Function**

- `upsertRecipe`

**Current implementation**

Recipe upsert directly converts `productId` and writes `restaurantId/branchId`.

It does not query `MenuItem`.

**Recommended correction**

Before upsert:

```ts
MenuItemModel.findOne({
  _id: productId,
  restaurantId,
  branchId,
  isDeleted: { $ne: true },
})
```

If the model's business policy allows restaurant-wide products with branch availability, use an explicit allowed branch policy; do not infer automatically.

**Regression tests**

- A1 product + A1 branch succeeds.
- A2 product + A1 branch rejects.
- Tenant B product + Tenant A rejects.

---

## P1.2A-RCP-002 — Inventory references are not validated

**Severity:** Critical

**Exact file**

- `server/src/modules/recipe/recipe.service.ts`

**Current implementation**

Inventory IDs are converted to ObjectIds and stored directly.

**Recommended correction**

Before upsert, load all inventory IDs with:

```ts
InventoryItemModel.find({
  _id: { $in: inventoryIds },
  restaurantId,
  branchId,
  isActive: true,
})
```

Require returned count equal to requested unique count.

For intentional shared inventory, establish a separate policy and validate against an allowed branch/restaurant list.

**Regression tests**

- Cross-branch inventory rejects.
- Cross-tenant inventory rejects.
- Mixed valid/invalid ingredient rejects entire recipe.

---

## P1.2A-RCP-003 — Deleted/inactive product or inventory handling

**Severity:** Medium

**Exact file**

- `recipe.service.ts`

**Current implementation**

Upsert does not check active status.

**Recommended correction**

Define:

- Inactive inventory: reject new recipe references.
- Deleted product: reject new recipe or update.
- Existing recipe referencing an item that becomes inactive: preserve read behavior but block recalculation/writes.

**Regression tests**

- Inactive inventory cannot be newly referenced.
- Deleted product cannot receive recipe.
- Existing recipe remains safe and read-only unless policy chooses cleanup.

---

## P1.2A-RCP-004 — Existing recipe reads/populates remain scoped

**Severity:** Medium

**Exact file**

- `recipe.service.ts`

**Current implementation**

Read/delete include restaurant and branch.

Populate can potentially expose inventory documents based on embedded IDs but no relationship mismatch check is run.

**Recommended correction**

After populate, verify inventory items match the recipe branch/tenant.

Or remove populated unauthorized records and return not found.

**Regression tests**

- A1 recipe populated with A1 inventory.
- Corrupt cross-branch recipe record does not expose A2 inventory.

---

# D. Product and Category Relationships

## P1.2A-PC-001 — Product creation does not validate category scope

**Severity:** High

**Exact files**

- `modules/product/product.controller.ts`
- `modules/product/product.service.ts`
- `modules/product/product.repository.ts`
- `models/Category.ts`

**Current implementation**

Create menu item receives:

- canonical restaurant
- canonical branch
- caller body category ID

It does not look up the category under restaurant/branch ownership.

**Recommended correction**

Before create/update:

```ts
CategoryModel.findOne({
  _id: categoryId,
  restaurantId,
  branchId,
  isActive: true,
})
```

If shared category behavior is intentional, document and validate the approved restaurant/branch allowlist instead.

**Regression tests**

- A1 category with A1 product succeeds.
- A2 category with A1 product rejects.
- Tenant B category rejects.

---

## P1.2A-PC-002 — Product update can reattach category across branch

**Severity:** High

**Exact file**

- `product.service.ts`

**Current implementation**

Scoped product update accepts request body category without final category validation.

**Recommended correction**

Validate category inside update when `body.category` changes.

The final `findOneAndUpdate` must include:

```ts
{ _id, restaurantId, branchId }
```

Do not update ownership fields.

**Regression tests**

- Update A1 product to A2 category rejects.
- Update A1 product to Tenant B category rejects.
- Valid category update succeeds.

---

## P1.2A-PC-003 — Category update/delete are correctly scoped but share save/race risks

**Severity:** Medium

**Exact file**

- `controllers/categoryController.ts`

**Current implementation**

Scoped lookup and scoped persistence are now present.

**Recommended correction**

Use no `item.save()` patterns for ownership-critical fields.

Before delete, determine whether products or recipes reference the category.

Do not rely only on record existence.

**Regression tests**

- Category reassignment race cannot cross branch.
- Category with active products may require policy decision before delete.

---

# E. Reusable Tenant-Aware Persistence Pattern

## P1.2A-RPO-001 — Add minimal scope helper

**Proposed helper location**

- `server/src/utils/authorizationScope.ts`

**Functions**

```ts
buildBranchOwnershipFilter(scope, recordId)
buildTenantOwnershipFilter(scope)
assertBranchOwnership(scope, branchId)
assertRestaurantOwnership(scope, restaurantId)
```

Do not create a broad repository framework.

Existing repository patterns should remain in services/models.

**Use cases**

- Inventory item
- Inventory batch
- Inventory movement
- Recipe
- Product
- Category

**Compatibility**

Public routes should use separate public scope helpers, not authenticated owner filters.

---

# F. Test Plan

## Existing infrastructure

No Jest/Vitest test files exist.

`server/src/scripts/api_test_runner.ts` calls `mongoose.connection.db?.dropDatabase()` and must not be executed.

The safe approach is to add a non-destructive test runner or use a separate isolated test database with `mongodb-memory-server` only if approved later.

No testing dependency should be installed unless no existing infrastructure can support the cases.

## Safe isolated fixture structure

- Tenant A / Restaurant A
- Branch A1
- Branch A2
- Tenant B / Restaurant B
- Branch B1
- Owner A
- Owner B
- Restaurant manager A
- Branch manager A1
- Staff A1

## Required tests

1. Tenant A inventory restock succeeds.
2. Tenant B inventory restock succeeds.
3. A1 branch tries A2 inventory ID and rejects.
4. Tenant A tries Tenant B inventory ID and rejects.
5. Batch restock includes Tenant A/Branch A1.
6. Wastage includes Tenant A/Branch A1.
7. Cross-branch recipe product rejects.
8. Cross-tenant recipe inventory rejects.
9. Product assigned to Tenant B category rejects.
10. Product A1 update to A2 category rejects.
11. Concurrent inventory deduction cannot overspend.
12. Concurrent batch restock and item reassignment cannot mutate wrong branch.

## Test safety

Use an explicit test database URI that rejects production-like hosts.

Never call `dropDatabase()` on a configured `MONGODB_URI`.

Create and remove only named test collections or temporary fixtures.

---

# G. Ordered Implementation Plan

## 1. Inventory tenant inputs

Add `restaurantId` to service interfaces and controller calls.

## 2. Inventory persistence filters

Update restock/deduct/update/delete/batch/wastage/batch expire/delete.

## 3. Inventory movement records

Ensure stock/inventory movement records include restaurant and branch.

## 4. Recipe cross-reference validation

Validate product and inventory relationships under restaurant/branch.

## 5. Product/category cross-reference validation

Validate category ownership during create/update.

## 6. Repository helper

Add only the minimal scope filter helpers used across these modules.

## 7. Safe tests

Use isolated fixtures and add non-destructive tests.

---

# H. Compatibility Risks

- Existing cross-branch shared inventory policy may be intentional.
- Existing shared category policy may be intentional.
- Existing branch-exclusive assumption may need confirmation for products/categories.
- Batch restock and wastage response shapes remain unchanged.
- Adding restaurant fields to movement records could require index changes later, but no schema migration is proposed.
- Existing inventory API clients should continue sending selected branch; server will derive restaurant.

---

# I. Acceptance Criteria

Phase 1.2A is complete only if:

1. Every inventory final mutation includes restaurant and branch.
2. Batch/wastage/movement records include tenant and branch.
3. Recipe products and inventory references are validated.
4. Product/category cross-reference ownership is validated.
5. Scoped repository operations include record ID, restaurant and branch.
6. Isolated safe tests prove cross-branch and cross-tenant rejection.
7. Existing branch-owner workflows remain operational.
