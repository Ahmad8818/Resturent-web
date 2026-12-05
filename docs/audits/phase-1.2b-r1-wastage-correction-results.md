# Phase 1.2B-R1 - Wastage Atomicity and Concurrency Correction

**Status:** Implemented
**Mode:** Read-only database testing not performed
**MongoDB runtime:** Not connected
**Destructive scripts:** Not executed

## 1. Original Root Cause

`InventoryService.reportWastage()` previously read and allocated batches from a stale inventory document, then applied separate conditional updates for each batch.

The stale allocation could diverge from concurrent restock or wastage state. Per-batch remaining quantity predicates prevented individual batch quantities from becoming negative, but did not provide one authoritative snapshot-validated mutation for the complete wastage.

## 2. Corrected Execution Flow

The corrected flow is implemented in `server/src/modules/inventory/inventory.service.ts:912`:

1. Unit conversion is performed before the transaction.
2. A bounded retryable transaction reads the inventory item using `_id`, `restaurantId` and `branchId`.
3. The current `availableQuantity`, `quantity`, `reservedQuantity` and batch array are read in-session.
4. FIFO/expiry allocation is recalculated from active, non-deleted current batches.
5. Available quantity is checked against the complete wastage quantity.
6. One `findOneAndUpdate()` validates the exact inventory snapshot and applies `$inc` plus indexed batch `$set` operations.
7. WasteLog and InventoryLog records are created only after inventory mutation succeeds.
8. The transaction commits all inventory and movement changes together.

## 3. Actual MongoDB Predicates

The authoritative update is scoped by:

- `_id`
- `restaurantId`
- `branchId`
- exact `quantity`
- exact `reservedQuantity`
- exact `availableQuantity`
- exact complete `stockBatches` array

The update contains:

- `quantity: -wasteBaseQty`
- `availableQuantity: -wasteBaseQty`
- indexed `stockBatches[i].remainingQty`
- `stockBatches[i].status = DEPLETED` only for an allocated batch reaching zero

Reserved quantity is not modified. Unaffected batches and unrelated inventory fields are preserved.

## 4. Atomicity Guarantees

One inventory document update is the only stock mutation. It succeeds only while all exact snapshot fields still match the document.

If snapshot state changed:

- the inventory update returns no document;
- a bounded snapshot-conflict retry rereads and recalculates FIFO allocation;
- no movement log is created for the failed attempt;
- the transaction aborts before movement writes.

If WasteLog or InventoryLog creation fails, the session transaction abort removes the inventory mutation and all movement writes.

## 5. Retry Behavior

`runTransactionWithRetry()` creates a fresh Mongoose session for each attempt, starts and commits or aborts each transaction, and ends sessions in success and failure paths.

It retries:

- `TransientTransactionError`;
- MongoDB write conflicts;
- unknown transaction labels;
- explicit wastage snapshot conflicts.

Normal `AppError` business validation failures are not retried.

Unknown transaction commit results are not retried; this avoids re-running movement writes after an ambiguous commit.

## 6. Static Tests

Added `server/src/scripts/phase_1_2b_wastage_checks.ts` for safe allocation assertions:

- FIFO/expiry allocation across batches;
- exact exhaustion;
- insufficient stock.

The test does not connect to MongoDB.

## 7. Verification

Completed:

- Backend TypeScript type-check;
- focused static wastage allocation checks;
- source and transaction review;
- `git diff --check`.

Not executed:

- concurrent wastage;
- concurrent restock/wastage;
- snapshot conflict allocation recalculation;
- WasteLog creation failure rollback;
- InventoryLog creation failure rollback;
- real negative-stock enforcement;
- real transaction write conflicts.

These require a dedicated transaction-capable MongoDB replica set and `RMS_TEST_MONGODB_URI`.

## 8. Remaining Risks

- Exact `stockBatches` snapshot matching can conflict under concurrent restock or inventory activity.
- Runtime write-result behavior still requires MongoDB integration tests.
- Automated expiry and soft deletion are unchanged.
