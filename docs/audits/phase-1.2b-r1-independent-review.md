# Phase 1.2B-R1 — Final Transaction and Wastage Independent Review

**Review date:** 2026-11-26
**Mode:** Read-only source and Git-diff review
**MongoDB runtime:** Not connected
**Destructive scripts:** Not executed

## 1. Executive Verdict

**Verdict: REJECTED**

The R1 wastage correction materially improves the original stale-allocation design:

- The inventory item is read inside a transaction.
- FIFO/expiry allocation is recalculated from that transaction snapshot.
- The final stock mutation is one scoped `findOneAndUpdate`.
- The mutation uses exact quantity, reserved quantity, available quantity and batch-array snapshot predicates.
- Movement records are created after inventory mutation using the same session.

However, the shared transaction helper does not implement the required `UnknownTransactionCommitResult` behavior. It throws instead of retrying `commitTransaction()` on the same session and transaction. It therefore must be corrected before R1 acceptance.

The previous independent review contains contradictory final sections:

- Its executive section says `REJECTED`.
- Its final acceptance section says `ACCEPTED WITH CONDITIONS`.

For this R1 review, the source-verified verdict is the sole final verdict above: **REJECTED** until the commit-retry defect is corrected and runtime verification is available.

## 2. Wastage Implementation Verification

Relevant source:

- `server/src/modules/inventory/inventory.service.ts:45-82` — `allocateWastage()`
- `server/src/modules/inventory/inventory.service.ts:411-511` — `reportWastage()`
- `server/src/modules/inventory/inventory.model.ts:1-164` — inventory quantity and batch representation

### Transaction snapshot

`reportWastage()` calls `runTransactionWithRetry()` and performs `InventoryItemModel.findOne()` with `_id`, `restaurantId` and `branchId` inside callback session usage.

The read and allocation therefore use the callback transaction snapshot. The allocation uses active, non-deleted batches sorted by expiry date, then creation date, matching the existing FIFO/expiry business rule.

### Tenant and branch ownership

The initial read includes both `restaurantId` and `branchId`. The authoritative update repeats both ownership fields.

No client tenant or branch field is used instead of the verified controller scope at this service boundary.

### Quantity semantics

Static source evidence preserves the expected semantics:

- `quantity` represents total inventory quantity.
- `availableQuantity` represents quantity not reserved.
- `reservedQuantity` is preserved and not modified.
- `stockBatches[].remainingQty` contains batch-specific available/unallocated stock.

The allocation function checks `availableQuantity >= requestedQuantity`, then allocates the request across active batches. It rejects an available/batch mismatch as an internal inconsistency.

### Exact snapshot update

The authoritative filter contains:

```ts
{
  _id,
  restaurantId,
  branchId,
  quantity: item.quantity,
  reservedQuantity: item.reservedQuantity,
  availableQuantity: item.availableQuantity,
  stockBatches: item.stockBatches,
  $expr: { $gte: ['$availableQuantity', wasteBaseQty] },
}
```

MongoDB array-field equality with the complete `stockBatches` document array requires exact element equality and order for normal query semantics. This prevents a changed batch from satisfying the snapshot filter.

Mongoose casts the inventory ID, tenant and branch IDs and nested array values through the model query. ObjectIds and embedded document fields should be cast consistently, but runtime array-equality behavior must still be confirmed against the real MongoDB deployment.

Each allocated batch index is found by `batch._id` in the snapshot and then used in an indexed `$set` path. The exact-array predicate prevents the array from changing after allocation; position lookup and `$set` correspond to the snapshot document positions.

Unallocated batch paths are not modified. Reserved quantity is not included in `$inc` or `$set`.

### Batch status transition

An allocated batch is marked `DEPLETED` only when its snapshot `remainingQty - quantityUsed === 0`. Partial allocation preserves the existing status. Deleted, expired and other inactive batches remain outside allocation.

### Quantity invariant

The update decrements both `quantity` and `availableQuantity` by the complete wastage. It does not add a quantity `$expr` guard. The initial allocation already checks available stock and batch totals, while the exact snapshot preserves the prior document values.

Static evidence does not prove that all persisted documents maintain `quantity >= wastage`. Runtime data could contain corrupted quantity/available/batch invariants. To reject corrupted quantity safely, an atomic `$expr` predicate should also verify `quantity >= wasteBaseQty` and, if quantity invariants are mandatory, verify the invariant relevant to batch stock. This is a recommended hardening correction, but it does not invalidate the main stale-allocation fix.

## 3. Transaction Retry Helper Review

Relevant source: `server/src/utils/transaction.ts:1-48`

### Fresh session retries

For normal `TransientTransactionError`, write conflict or an explicit snapshot conflict, the helper ends the failed session and creates a fresh session on the next loop iteration.

This is appropriate for transient transaction attempts because the complete callback can be rerun.

### Explicit snapshot conflict

`WastageSnapshotConflict` is an `AppError` subclass. It is explicitly recognized by the callback predicate.

The first attempt aborts and reruns the callback. The callback rereads the inventory item and recalculates FIFO allocation. This prevents stale allocation from being applied.

The snapshot retry is bounded by `maxRetries`, so business validation is not retried indefinitely.

### Transient business classification

The helper retries all code 112 write conflicts and message matches. Normal callback business errors are not transient unless they happen to inherit these labels or messages.

Code 251 is classified as transient and will rerun the callback. MongoDB `NoSuchTransaction` means the transaction or session became invalid; rerunning from a fresh session is generally appropriate.

### UnknownTransactionCommitResult

This is the definite implementation defect.

Current behavior:

1. `commitTransaction()` throws an unknown commit result.
2. The outer catch executes.
3. The helper attempts `abortTransaction()` if `session.inTransaction()` is true.
4. `isUnknownCommit` is detected.
5. The helper ends the session and throws immediately.
6. `commitTransaction()` is not retried on the same session.

The required behavior is:

- keep the same session and transaction;
- retry `commitTransaction()` on that same session;
- do not rerun the callback;
- only report failure after bounded commit retries;
- end the session after commit retry success or terminal failure.

The current code instead labels the ambiguity without completing the required commit retry.

This is a required code correction.

### Commit retry

There is no same-session commit loop.

The outer retry logic also suppresses retry when `isUnknownCommit` is true. It does not distinguish unknown commit from transient callback errors.

This does not create movement duplicates in the helper itself, because it does not rerun callback operations. But it can incorrectly return an error to a caller for a transaction that ultimately committed, inviting the caller to manually retry and potentially consume stock twice.

Manual wastage has no client or database idempotency key. Once the ambiguous commit is not recovered, this is an application-level double-request risk if the API caller retries.

### Session cleanup

Sessions are ended after commit success and after caught failures. The catch calls `abortTransaction()` before ending.

For normal transient errors and snapshot conflicts this is acceptable. For unknown commit, aborting a transaction that is already committed or whose commit status is unknown must not be used as the mechanism to decide commit success.

### Bounded retries

Callback retries are bounded at 10 attempts with exponential backoff.

Snapshot conflicts are bounded by the same 10-attempt callback limit.

Insufficient stock throws `AppError(400)` and is not snapshot-conflict or transient, so it ends immediately.

Stock-batch mismatch throws `AppError(500)` and is not retried.

## 4. Movement and Idempotency Consistency

No movement write occurs before `findOneAndUpdate()` returns success.

Inventory mutation and `WasteLog` creation use the same Mongoose session and transaction.

`Promise.all()` starts one `InventoryLog` write per allocation with the same session. If one write fails, the surrounding callback throws, the helper aborts the transaction and inventory mutation is also aborted.

Normal snapshot conflicts retry before movement creation. A failed snapshot attempt has no movement writes.

Transient transaction retries rerun callback operations only after abort. No movement write is visible unless the transaction commits.

The helper does not rerun callback operations after unknown commit detection, avoiding a direct duplicate callback in this implementation.

However, the API caller has no committed-result idempotency key. An unknown commit followed by terminal helper error can be retried manually and consume stock again unless the commit actually remains unknown and caller behavior is designed. This is separate from MongoDB transaction atomicity and remains a required design consideration.

The function returns `updatedItem`, so in a successful callback and commit it returns actual mutated inventory state. If a snapshot retry succeeds, the final result belongs to the successful committed attempt.

## 5. Exact-Snapshot Predicate Review

The exact complete-array equality is the strongest available snapshot protection without a schema migration.

Potential false positives or negatives require real MongoDB validation:

- Mongoose must cast `stockBatches` embedded subdocuments consistently between the read and query.
- MongoDB array equality must match the exact document order and values.
- Hidden Mongoose document fields or internal casting differences could change query semantics.
- `$set` by numeric array index must update the same array position protected by the exact snapshot.
- A concurrent restock appending a batch will change array length and fail exact-array matching.
- A concurrent batch quantity update will change an element and fail exact-array matching.
- A concurrent unrelated inventory field change does not alter `stockBatches`, exact quantity or exact available values. It will not block wastage unless that field is in the snapshot filter.
- `$inc` by exact snapshot is atomic.
- `$expr` still needs runtime confirmation as a combined model-filter expression.

No real MongoDB test was executed to prove these casting and array-equality semantics.

## 6. Previous Finding Reassessment

### P12B-002 Wastage

**Status: PARTIALLY_FIXED / NOT_RUNTIME_VERIFIED**

The stale allocation and multiple batch mutation design is replaced. The exact snapshot and authoritative one-document mutation fix the source-level defect.

Runtime concurrent wastage, write conflicts and rollback remain unverified.

### P12B-003 Manual Deduction

**Status: FIXED for source structure**

The conditional available-stock update and session-coupled StockLog remain transaction-coupled. Runtime rollback and concurrent deduction are still unverified.

### P12B-004 Automated Expiry

**Status: UNCHANGED / PARTIALLY_FIXED**

R1 did not alter automated expiry. Its snapshot and concurrent-worker guarantees remain unverified.

### P12B-006 Soft Deletion

**Status: UNCHANGED / FIXED for source structure**

R1 did not alter soft deletion or add restock-race protection. Runtime restock/deletion concurrency remains unverified.

### P12B-007 Normal Update

**Status: UNCHANGED / FIXED for static source evidence**

R1 did not alter normal inventory update. Exact quantity/reserved/available snapshot behavior remains static-only.

## 7. Required Code Corrections

1. **Unknown commit handling**

Modify `runTransactionWithRetry()` so a commit with `UnknownTransactionCommitResult` retries `commitTransaction()` on the same session and transaction, with a bounded retry count and backoff.

Do not rerun the callback after that commit error.

Do not classify every code 64 as unknown commit without establishing the actual MongoDB label; use the MongoDB error label as the primary check and verify code semantics before reuse.

2. **Session lifecycle**

For unknown commit, do not abort immediately. Let commit retries establish success or terminal failure.

End the session only after terminal commit retry success or failure.

3. **Optional invariant hardening**

Add `quantity >= wasteBaseQty` to the atomic `$expr` predicate. This is a safe, bounded correction and does not require a schema change.

If quantity/batch invariants are intended as authoritative, add runtime coverage confirming the invariant rather than using an undocumented assumption.

## 8. Test Limitations

### Static evidence

- Source review.
- Exact ownership and snapshot predicates.
- Transaction and movement session propagation.
- `git diff --check`.

### Pure allocation tests

A local static allocation test executes FIFO/expiry allocation, exact exhaustion and insufficient-stock logic. It does not execute MongoDB.

### Actual MongoDB tests

No actual MongoDB test was executed.

### Transaction tests not executed

- Stock mutation and movement rollback.
- WasteLog failure rollback.
- InventoryLog failure rollback.
- Unknown commit retry.
- Transient transaction retry.

### Concurrency tests not executed

- Concurrent wastage.
- Concurrent restock and wastage.
- Snapshot conflict recalculation.
- Concurrent workers.
- Reassignment during mutation.

These require a dedicated replica set or isolated transaction-capable MongoDB environment with `RMS_TEST_MONGODB_URI`.

## 9. Remaining Risks

- Unknown commit result is not retried correctly.
- The exact complete-array filter is statically plausible but MongoDB/Mongoose semantics are runtime-unverified.
- The atomic predicate lacks an explicit quantity sufficient `$expr`.
- Manual wastage lacks an idempotency key for application-level retries after terminal ambiguous commit failures.
- Concurrent transaction behavior has not been proven.
- Movement rollback and duplicate-log behavior have not been proven.
- Automated expiry and soft deletion remain outside R1 scope.

## 10. Runtime Testing Requirements

Before acceptance, execute against a dedicated replica set:

1. Concurrent wastage requests against one inventory item.
2. Concurrent restock and wastage.
3. Snapshot conflict recalculation.
4. WasteLog creation failure rollback.
5. InventoryLog creation failure rollback.
6. Transient write conflict callback retry.
7. Unknown commit retry on the same session.
8. Exact array snapshot and ObjectId casting.
9. Concurrent deduction and quantity preservation.

The test runner must not fall back to `MONGODB_URI`, must reject production hosts and database names, must not call `dropDatabase()`, and must clean only run-created records.

## 11. Final Acceptance Decision

**ACCEPTED WITH CONDITIONS** or **REJECTED**:

**REJECTED**

Reason: R1 fixes the stale wastage allocation defect at source level, but the transaction helper does not correctly retry `UnknownTransactionCommitResult`, and no MongoDB runtime transaction or concurrency tests have executed.
