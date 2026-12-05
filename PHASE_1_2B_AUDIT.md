# Phase 1.2B Audit

**Status:** Audit complete; implementation in progress
**Scope:** Inventory persistence, movement consistency, expiry, wastage, recipe isolation and isolated tests

## Confirmed defects

### P12B-001 — Batch restock stale document save

- File: `server/src/modules/inventory/inventory.service.ts:824-871`
- Root: scoped lookup followed by `item.save({ session })`.
- Risk: concurrent restocks can overwrite stale batch arrays.
- Required correction: scoped `findOneAndUpdate` with `$push/$set`, then create InventoryLog in the same session.

### P12B-002 — Wastage stale document save

- File: `server/src/modules/inventory/inventory.service.ts:894-964`
- Root: batch allocation is calculated from loaded state and persisted with `item.save({ session })`.
- Risk: concurrent wastage can consume stale quantity/batch state.
- Required correction: conditional scoped batch updates or transaction-optimized re-read/versioning with movement writes in the same session.

### P12B-003 — Manual deduct and StockLog are separate transactions

- File: `server/src/modules/inventory/inventory.service.ts:679-728`
- Root: `findOneAndUpdate` runs without a session, then `StockLog.create()` runs separately.
- Risk: stock deducted without movement or orphaned movement if stock fails.
- Required correction: start session, conditional deduction, StockLog create and commit/abort together.

### P12B-004 — Automated expiry second lookup is unscoped

- File: `server/src/modules/inventory/inventory.service.ts:1006-1030`
- Root: initial discovery is global, then `findById(item._id)` loses snapshot tenant/branch/batch predicates.
- Risk: stale ownership or already-processed batch.
- Required correction: snapshot `_id`, restaurantId, branchId and target batch states; conditional scoped mutation.

### P12B-005 — Manual expiry stale save

- File: `server/src/modules/inventory/inventory.service.ts:1104-1146`
- Root: scoped batch lookup followed by `item.save({ session })`.
- Risk: reassignment or concurrent batch state change.
- Required correction: positional `findOneAndUpdate` with ACTIVE/not-deleted/expected-remaining/batch predicates.

### P12B-006 — Batch soft deletion stale save

- File: `server/src/modules/inventory/inventory.service.ts:1172-1189`
- Root: remaining quantity check is followed by `item.save()`.
- Risk: concurrent restock after check.
- Required correction: positional scoped update requiring remaining quantity zero.

### P12B-007 — Normal update stale reconstruction

- File: `inventory.service.ts:732-770`
- Root: reads document, mutates fields, reconstructs `$set`.
- Risk: stale concurrent quantity/reserved/invariant values.
- Required correction: validate input and issue field-specific scoped conditional updates.

### P12B-008 — Recipe populate can expose foreign inventory

- File: `recipe.service.ts:95-103`
- Root: `populate('ingredients.inventoryItemId')` is not filtered by canonical inventory scope.
- Risk: an existing corrupted recipe can expose another tenant's inventory document.
- Required correction: collect IDs and query inventory with restaurant/branch, then map verified records.

### P12B-009 — Duplicate ingredient IDs accepted

- File: `recipe.service.ts:25-68`
- Root: unique IDs are used only for validation; original array is written unchanged.
- Risk: duplicate reference entries and ambiguous quantity/availability behavior.
- Required correction: reject duplicate inventory IDs.

## Movement schema decision

No restaurantId migration is recommended for this phase.

Reason:

- InventoryLog, StockLog and WasteLog already carry branchId.
- Inventory and branch records carry restaurant ownership.
- Existing branch reassignment behavior is not confirmed.
- Adding fields would require a migration/backfill decision outside this phase.

Movement isolation remains branch-associated and relies on canonical inventory/branch scope.

## Implementation plan

1. Replace inventory batch restock save with positional scoped update.
2. Replace wastage save with transaction-safe scoped allocation update.
3. Replace manual expiry save with scoped positional update.
4. Replace soft-delete save with scoped positional update.
5. Replace normal update reconstruction with field-specific scoped updates.
6. Make deduct and StockLog one transaction.
7. Snapshot automated expiry ownership and batch state.
8. Replace recipe populate with scoped fetch-and-map.
9. Reject duplicate recipe ingredient IDs.
10. Add isolated test preparation and safe database tests if environment is configured.
