# Phase 1.2B Implementation Report

## Final implementation status

The active inventory service now uses:

- scoped conditional restock updates
- transaction-coupled manual deduct and StockLog creation
- scoped conditional wastage allocation
- snapshot and positional updates for expiry
- positional scoped soft batch deletion
- field-specific normal inventory updates
- scoped recipe inventory fetch-and-map
- duplicate recipe inventory rejection

No model or migration file was changed.

## Corrected behavior

- Manual deduct and StockLog are in one transaction.
- Batch restock uses scoped `$push`, `$inc` and `$set`.
- Wastage uses scoped conditional batch quantity updates and transaction-coupled movement writes.
- Manual expiry uses scoped positional batch update and expected state predicates.
- Automated expiry snapshots restaurant, branch and batch IDs and uses conditional updates.
- Batch soft deletion uses a positional remaining-zero predicate.
- Normal update uses field-specific `$set` from validated input.
- Recipe reads use scoped inventory fetch-and-map instead of unfiltered populate.
- Duplicate recipe ingredient IDs are rejected.

## Files modified

- `server/src/modules/inventory/inventory.service.ts`
- `server/src/modules/recipe/recipe.service.ts`
- `server/src/scripts/phase_1_2a_scope_checks.ts`

No model or schema files were changed.

## Remaining risks

- Database-backed concurrency tests were not executed.
- MongoDB transaction behavior was not verified against an isolated real deployment.
- Movement schemas remain branch-only.
- Automated expiry batch iteration should be reviewed under real concurrent reassignment.

## Phase 1.2B-R1 wastage correction

`InventoryService.reportWastage()` now:

- reads the inventory item and current batch snapshot inside the transaction;
- validates `availableQuantity` and converts the requested quantity to base units;
- allocates FIFO/expiry consumption from the current snapshot;
- applies one exact-snapshot conditional inventory update;
- verifies inventory `_id`, restaurant, branch, quantity, reserved quantity, available quantity and complete batch array;
- decrements quantity and available quantity once;
- updates only allocated batch remaining quantities and sets exhausted allocated batches to `DEPLETED`;
- creates WasteLog and InventoryLog records only after the inventory update succeeds;
- retries transient and snapshot conflicts with a bounded retry count.

No schema or movement model was changed.
