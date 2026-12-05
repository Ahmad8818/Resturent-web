# Phase 1.2A Independent Database Ownership and Persistence Review

**Review date:** 2026-11-26
**Mode:** Read-only source, Git-diff and test review
**Database:** Not connected
**Destructive scripts:** Not executed

## 1. Executive Verdict

**Verdict: REJECTED**

Phase 1.2A improved tenant and branch lookups and final product/category and recipe filters. It does not yet establish consistently atomic, concurrency-safe persistence at every mutation boundary.

Confirmed blocking issues:

1. Batch restock uses scoped lookup followed by `item.save({ session })`.
2. Wastage uses scoped lookup, batch calculation and `item.save({ session })`.
3. Manual batch expiry and soft deletion use scoped lookup plus stale document save.
4. Automated expiry performs an unscoped `findById` after global discovery.
5. Manual deduct changes inventory outside the StockLog transaction.
6. Normal update reconstructs stale values and writes without a condition tied to the current quantity/reserved state.
7. Recipe populate can expose inventory data from an existing corrupted recipe reference.
8. Duplicate recipe ingredient IDs are not rejected.
9. No database-backed integration or concurrency tests exist.

## 2. Files Reviewed

- `server/src/modules/inventory/inventory.controller.ts`
- `server/src/modules/inventory/inventory.service.ts`
- `server/src/modules/inventory/inventory.model.ts`
- `server/src/modules/inventory/inventoryLog.model.ts`
- `server/src/modules/stock/stockLog.model.ts`
- `server/src/models/WasteLog.ts`
- `server/src/modules/inventory/inventory.routes.ts`
- `server/src/modules/recipe/recipe.controller.ts`
- `server/src/modules/recipe/recipe.service.ts`
- `server/src/modules/recipe/recipe.model.ts`
- `server/src/modules/product/product.controller.ts`
- `server/src/modules/product/product.service.ts`
- `server/src/modules/product/product.repository.ts`
- `server/src/modules/product/product.model.ts`
- `server/src/models/Category.ts`
- `server/src/controllers/categoryController.ts`
- `server/src/modules/stock/stock.controller.ts`
- `server/src/scripts/phase_1_2a_scope_checks.ts`
- `server/src/scripts/authorization_scope_checks.ts`
- `server/src/scripts/api_test_runner.ts`

## 3. Inventory Persistence Findings

### P12A-INV-001 — Restock is ownership scoped

**Severity:** Low

**File and lines**

- `server/src/modules/inventory/inventory.service.ts:655-675`

**Verified filter**

```ts
{ _id: itemId, restaurantId: ObjectId, branchId: ObjectId }
```

The update uses `$inc` atomically and is tenant/branch scoped. No cross-tenant restock mutation was found.

**Remaining concern**

Availability recalculation is asynchronous and not transaction-coupled.

### P12A-INV-002 — Deduct update is atomic but movement logging is not

**Severity:** High

**File and lines**

- `server/src/modules/inventory/inventory.service.ts:679-728`

**Verified filter**

```ts
{
  _id: itemId,
  restaurantId: ObjectId,
  branchId: ObjectId,
  availableQuantity: { $gte: deductedBaseQty },
}
```

The conditional update cannot make `availableQuantity` negative.

**Defect**

`StockLogModel.create()` is outside the stock update session/transaction.

A stock deduction can commit and movement logging can fail.

**Correction**

Create `StockLog` using the same MongoDB session and commit or abort together.

### P12A-INV-003 — Update reconstructs stale values

**Severity:** High

**File and lines**

- `server/src/modules/inventory/inventory.service.ts:732-770`

The service first performs a scoped lookup, mutates returned fields and writes a reconstructed `$set`.

Concurrency can overwrite a concurrent stock or reserved quantity change.

**Correction**

Build a field-specific `$set` from validated input and use a scoped conditional update for quantity/reserved-state invariants.

### P12A-INV-004 — Delete is scoped but not transaction coupled

**Severity:** Medium

**File and lines**

- `server/src/modules/inventory/inventory.service.ts:788-816`

Recipe lookup and final soft-delete filter include tenant and branch.

A concurrent recipe creation may occur after the reference check.

**Correction**

Use a transaction or a final conditional soft-delete predicate for cross-reference integrity.

### P12A-INV-005 — Batch restock uses stale document save

**Severity:** Critical

**File and lines**

- `server/src/modules/inventory/inventory.service.ts:824-871`

Initial lookup includes `_id`, `restaurantId` and `branchId`.

The batch array is appended to a loaded document and persisted with `item.save({ session })`.

**Risk**

Concurrent restocks can overwrite stale batch arrays or lose concurrent batch additions.

**Correction**

Use scoped `findOneAndUpdate` with `$push` and `$set` inside the session, followed by `InventoryLog.create()` in the same transaction.

### P12A-INV-006 — Wastage uses stale document save

**Severity:** Critical

**File and lines**

- `server/src/modules/inventory/inventory.service.ts:894-964`

The initial lookup is scoped.

Batch allocation is calculated from loaded state and persisted with `item.save({ session })`.

**Risks**

- Concurrent wastage can consume the same remaining stock.
- Concurrent reassignment can make document save target stale state.
- Available quantity and batch remaining quantities can diverge.

**Correction**

Use conditional scoped updates with expected batch state or optimistic versioning. Wastage, WasteLog and InventoryLog must commit together.

### P12A-INV-007 — Automated expiry has an unscoped second lookup

**Severity:** Critical

**File and lines**

- `inventory.service.ts:1006-1030`

Initial discovery is global, as required for a system job.

After discovery, the code uses `findById(item._id)` and mutates the returned document.

**Risk**

If the item or batch is reassigned or already processed, stale state can be expired under incorrect ownership.

**Correction**

Retain snapshot `_id`, `restaurantId`, `branchId`, batch IDs and expected batch states. Use scoped conditional updates and skip stale records.

### P12A-INV-008 — Manual batch expiry uses stale save

**Severity:** High

**File and lines**

- `inventory.service.ts:1104-1133`

Batch lookup includes restaurant and branch.

The state is then mutated on a document and saved without a positional ownership predicate.

**Correction**

Use a scoped `findOneAndUpdate` matching item, restaurant, branch, batch ID, ACTIVE state and expected remaining quantity.

### P12A-INV-009 — Batch soft deletion uses stale save

**Severity:** High

**File and lines**

- `inventory.service.ts:1172-1189`

Remaining quantity is checked in a loaded document, then `item.save()` is used.

Concurrent restock can invalidate the check.

**Correction**

Use positional `findOneAndUpdate` with restaurant, branch, batch ID, remaining quantity zero and not already deleted predicates.

## 4. Quantity and Concurrency

Unit conversion for kg/l/piece is preserved and base quantities are consistent.

Manual deduct is atomic and cannot make `availableQuantity` negative.

Manual deduct is not atomic with `StockLog`.

Batch restock, wastage, manual expiry and soft deletion remain susceptible to stale document overwrites or concurrent-state changes.

No database-backed concurrency test proves these operations are safe.

## 5. Movement Record Ownership

### InventoryLog

**Model**

- `branchId`
- `inventoryItemId`
- No `restaurantId`

### StockLog

**Model**

- `branchId`
- `itemId`
- No `restaurantId`

### WasteLog

**Model**

- `branchId`
- `inventoryItem`
- No `restaurantId`

Branch is the only tenant-associated key in movement records.

This can be sufficient only if branch IDs are globally unique and branch reassignment is not permitted.

No migration is recommended by this review; movement `restaurantId` should be a separate approved schema/backfill decision.

Reads in `stock.controller.ts:8-21` use canonical branch scope. Reports should also verify canonical branch scope before aggregation.

## 6. Recipe Cross-Reference Review

### Product validation

Upsert validates:

```ts
{ _id: productId, restaurantId, branchId, isAvailable: true }
```

This prevents cross-tenant and cross-branch product references under current branch-exclusive behavior.

### Inventory validation

Upsert validates all unique inventory IDs:

```ts
{ _id: { $in: ids }, restaurantId, branchId, isActive: true }
```

The validated count must equal unique requested count.

### Duplicate IDs

Duplicate IDs are collapsed for validation but retained in the written ingredient array.

**Required correction**

Reject duplicates or normalize and merge quantities.

### Recipe populate

`getRecipeByProduct` uses unfiltered populate:

```ts
.populate('ingredients.inventoryItemId')
```

An existing corrupted recipe could expose a foreign inventory document.

**Required correction**

Fetch inventory records with the recipe's restaurant and branch, then map only matching records.

### Existing invalid references

No foreign reference is exposed during upsert because validation occurs before write.

Existing recipes are not proactively checked or rewritten.

## 7. Product and Category Ownership

Product create/update validates category by `_id`, `restaurantId`, `branchId` and `isActive`.

Product update/delete use `_id + restaurantId + branchId`.

Category update/delete use `_id + restaurantId + branchId`.

The source models require branchId on products and categories, so the current implementation appears branch-exclusive. No evidence supports restaurant-wide shared categories.

## 8. Test Evidence

### Pure tests

`phase_1_2a_scope_checks.ts` checks filter shapes and test URI validation only.

It does not connect to MongoDB.

### Database tests

No MongoDB integration suite exists.

`api_test_runner.ts` calls `dropDatabase()` and was not executed.

No concurrent deduction, wastage, restock or reassignment test executed.

### Required isolated test environment

Future tests must require `RMS_TEST_MONGODB_URI`.

They must not fall back to `MONGODB_URI`.

They must not call `dropDatabase`.

They must clean only explicit fixtures.

## 9. Required Corrections

1. Replace batch restock `item.save()` with a scoped conditional `$push/$set` update.
2. Replace wastage `item.save()` with conditional scoped batch/quantity updates.
3. Replace manual expiry `item.save()` with a positional scoped batch update.
4. Replace soft deletion `item.save()` with a zero-remaining positional delete update.
5. Snapshot-scope automated expiry and use `_id + restaurantId + branchId + batch predicates`.
6. Put deduct stock and StockLog creation in one session/transaction.
7. Replace stale normal update reconstruction with input-driven scoped updates.
8. Reject duplicate recipe inventory IDs.
9. Filter recipe populate using scoped inventory queries.
10. Add isolated MongoDB integration and concurrency tests.

## 10. Final Acceptance Decision

**Verdict: REJECTED**

The implementation improves ownership predicates and recipe validation, but stale-document saves, untransactional deduct logging and unscoped automated expiry prevent acceptance.

No database-backed test evidence was produced.
