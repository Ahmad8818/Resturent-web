# Phase 1.2B-R — Concurrency and Database Runtime Validation Plan

**Status:** Planning only  
**Review date:** 2026-11-26  
**Application changes:** None  
**Database connections:** None  
**Dependencies installed:** None  
**Destructive scripts executed:** None

## 1. Scope and Source Verification

The implementation is concentrated in:

- `server/src/modules/inventory/inventory.service.ts`
- `server/src/modules/inventory/inventory.model.ts`
- `server/src/modules/recipe/recipe.service.ts`
- `server/src/scripts/phase_1_2a_scope_checks.ts`
- `server/src/utils/transaction.ts`
- `server/src/modules/inventory/inventoryLog.model.ts`
- `server/src/modules/stock/stockLog.model.ts`
- `server/src/models/WasteLog.ts`

The runtime plan addresses the conditions raised in `docs/audits/phase-1.2b-independent-review.md`. It does not propose changing unrelated inventory or tenant modules.

## 2. Wastage Concurrency Review

### Current implementation

`InventoryService.reportWastage()` in `server/src/modules/inventory/inventory.service.ts:912-1055`:

1. Reads one inventory document using `_id + restaurantId + branchId`.
2. Checks `availableQuantity >= wasteBaseQty`.
3. Sorts `stockBatches` by expiry and creation date.
4. Allocates the requested quantity against stale batch values read from the document.
5. Applies one conditional update per batch, each protected by:
   - `_id`
   - `restaurantId`
   - `branchId`
   - `availableQuantity >= wasteBaseQty`
   - matching batch ID
   - batch remaining quantity `>= allocation`
6. Separately changes exhausted batch status to `DEPLETED`.
7. Creates `WasteLog` and `InventoryLog` documents in the same transaction.

### Defects

The stale read is a real correctness risk. The batch allocation reflects document state at read time. Another transaction can restock or change batches after that read. Per-batch remaining-quantity predicates prevent negative batches, but they do not guarantee that the FIFO allocation remains valid against the authoritative current state.

The same document is updated multiple times. A concurrent wastage can succeed with one allocation while the other succeeds with another allocation. The shared `availableQuantity >= wasteBaseQty` predicate is re-evaluated per batch, but it is not one authoritative operation for the complete allocation. It is therefore possible to split stock between stale allocations without an exact batch-state comparison.

The separate `DEPLETED` update is also not needed if the authoritative update atomically changes the batch and status.

The existing transaction and write-conflict handling are insufficient: `reportWastage()` starts a session directly and has no retry of a transient transaction. The shared `runTransactionWithRetry()` helper at `server/src/utils/transaction.ts:12-48` exists but is not used here.

### Required smallest correction before testing

Keep the current service shape and transaction design, but replace the multiple batch updates with one authoritative scoped update.

Recommended sequence:

1. Read the inventory document once using `_id + restaurantId + branchId` inside the transaction.
2. Validate unit conversion and `availableQuantity`.
3. Allocate FIFO/expiry quantities from the loaded, active, non-deleted batches.
4. Perform one `findOneAndUpdate` scoped by:
   - `_id`
   - `restaurantId`
   - `branchId`
   - `availableQuantity >= totalWasteQuantity`
   - `quantity` and `reservedQuantity` snapshot values
   - the complete batch snapshot
5. Use an update pipeline or equivalent one-document atomic update to:
   - decrement `quantity` and `availableQuantity` exactly once;
   - update only the allocated batch remaining quantities;
   - set an allocated batch to `DEPLETED` when it reaches zero.
6. If the conditional update returns no document, throw conflict or insufficient-stock and abort.
7. Create `WasteLog` and `InventoryLog` only after the authoritative update succeeds.
8. Wrap the complete retryable transaction with `runTransactionWithRetry()`.

The complete batch snapshot predicate prevents concurrent restock or concurrent batch-state changes from succeeding against stale allocation. An exact array snapshot is suitable here if batch arrays are not large. Do not add a schema migration just to introduce a revision field unless runtime testing shows the snapshot predicate is too broad or expensive.

Do not test the existing implementation as if transaction use proves the wastage concurrency guarantee.

## 3. Automated Expiry Safety

### Current implementation

Initial discovery is in `InventoryService.markExpiredBatches()` at `server/src/modules/inventory/inventory.service.ts:1059-1078`.

It finds all inventory documents containing an expired active batch, but no restaurant or tenant ownership is represented in the initial discovery. The initial item document supplies a branch and restaurant snapshot at lines 1082-1087.

Second-stage mutation:

- snapshots `_id`, `restaurantId`, `branchId`, batch IDs and remaining quantities;
- re-reads by `_id + snapshot restaurantId + snapshot branchId + snapshot batch IDs`;
- updates a batch only by `_id + restaurantId + branchId + ACTIVE + !isDeleted + exact remainingQty`.

Relevant implementation: `server/src/modules/inventory/inventory.service.ts:1081-1188`.

### Guarantees already present

- A conditional update only expires the batch if it is still active and not deleted.
- Exact remaining quantity blocks stale batch quantity expiry.
- Restaurant and branch remain in the update filter.
- Movement creation occurs only after a successful batch mutation, inside the transaction.

### Missing guarantees

- A reassignment that is committed after the initial discovery but before the scoped re-read is handled by the ownership snapshot mismatch.
- A reassignment that occurs after the scoped re-read but before the final update is handled by restaurant/branch predicates and the transaction/write-conflict behavior.
- Two concurrent expiry workers can both discover the batch. One update must succeed and change status to `EXPIRED`; the second final update must then fail its status predicate.
- Repeated execution after success sees no active expired batch and performs no movement.
- Existing code does not retry transient transactions and does not guarantee that a conflicting worker will recover by re-evaluation.

### Required correction before runtime testing

Before test execution, verify and, if necessary, correct:

1. `markExpiredBatches()` must use a retryable transaction helper or explicit transient retry around the complete item operation.
2. The initial discovery and final mutation must share the snapshot ownership values.
3. The final mutation must include batch `_id`, expected status, `isDeleted`, and exact remaining quantity.
4. A successful batch update must create exactly one WasteLog and one InventoryLog set.
5. `freshItem` must never be looked up with only `_id`.
6. Counters must be incremented only after successful mutation and committed movement work.

No movement schema change is required before this correction.

## 4. Soft Delete and Restock Race

The soft-delete operation in `server/src/modules/inventory/inventory.service.ts:1280-1306` is scoped and uses:

- `_id`/`batchId`
- `restaurantId`
- `branchId`
- `remainingQty: 0`
- `isDeleted: { $ne: true }`

It has no stale-document save. It can prevent a batch with remaining stock from being deleted.

However, transaction protection is not by itself proof that concurrent restock and deletion cannot race. The restock adds a separate batch; it does not change the existing zero-remaining batch. Deleting the exhausted batch while a restock adds a different active batch is logically consistent.

The required test is to verify that an exhausted batch cannot become active-stocked by a restock and then be deleted incorrectly. Restock adds a new batch with a new batch ID, so soft deletion must remain positional for the exhausted batch ID. It should not delete a batch with a changed remaining quantity or restock target.

The current remaining-zero plus batch-ID predicates are sufficient for the target batch, but MongoDB runtime verification is required. No schema change is recommended. Keep the transaction and add a retry strategy because the restock and soft-delete operations touch the same inventory document.

## 5. MongoDB Test Environment

### Preferred architecture

Use a dedicated MongoDB replica-set instance exclusively for database tests. A replica set is required because transactions require a transaction-capable deployment.

`mongodb-memory-server` is acceptable only after confirming that the project can support:

- Node.js 22 compatible binaries,
- Mongoose 8.13.2,
- replica-set transactions,
- write conflicts,
- stable CI/download behavior.

Until those conditions are confirmed, a local dedicated replica set or CI-managed isolated replica set is the safest architecture.

Do not use an existing application database.

### Mandatory connection rules

The test runner must:

- read only `RMS_TEST_MONGODB_URI`;
- throw if it is missing;
- never fall back to `MONGODB_URI`;
- reject non-MongoDB URI schemes;
- reject credentials in logs;
- reject production-like hosts;
- require an explicit test database name;
- require database name to contain a test marker, for example `rms_test_phase12b`;
- use MongoDB native/Mongoose URI validation without printing the URI;
- never call `dropDatabase()`;
- create only uniquely tagged test records;
- delete only records created by the test run;
- close the Mongoose connection and session handles in `finally`.

Production host rejection should use an environment allowlist when possible. Minimum deny patterns:

- `mongodb.net`
- `mongodb.com`
- hosts or database names containing `prod`, `production`, or `live`

Prefer a test-only allowlist such as `127.0.0.1`, `localhost`, or a dedicated CI replica-set hostname supplied by `RMS_TEST_MONGODB_ALLOWED_HOSTS`. A self-hosted production host must not be accepted merely because it is not an Atlas hostname.

### Environment and package dependencies

No test framework is currently declared in `server/package.json`. No existing `.test.ts` or `.spec.ts` files were found.

The smallest test stack is:

- Node built-in test runner for process-independent assertions;
- `ts-node-dev` or a separate test TypeScript runner already available from the backend toolchain;
- Mongoose 8.13.2 for database operations;
- dedicated MongoDB replica set;
- optional `mongodb-memory-server` dev dependency only if its replica-set binary model is evaluated and accepted.

Do not install dependencies or add a test framework as part of this plan.

## 6. Required Code Corrections

| Priority | File and lines | Correction |
|---|---|---|
| P0 | `inventory.service.ts:912-1055` | Replace stale per-batch wastage loop with one conditional, scoped, authoritative inventory update and transaction retry. |
| P1 | `inventory.service.ts:1059-1188` | Add explicit retry around the complete expiry item transaction and confirm counters are commit-based. |
| P1 | `inventory.service.ts:1280-1306` | Add an integration test and transient retry if runtime evidence shows a write conflict leaves an expected delete unexecuted. |
| P2 | `transaction.ts:12-48` | Reuse or wrap the retry helper for wastage, expiry and other inventory mutations. |

No recipe correction is currently identified. Recipe upsert and read should remain under runtime isolation tests.

## 7. Required Integration Tests

Every test must create tagged records using unique ObjectIds and remove only matching test records. Cleanup must not call `dropDatabase()`.

### Test 1 — Concurrent batch restock

- Setup: one scoped inventory item with a known batch quantity.
- Operation: start two or more restock transactions concurrently for the same item.
- Expected: both batch pushes are present, quantity and available quantity reflect exactly both increments, and one inventory log exists per restock.
- Cleanup: delete only test inventory and logs.

### Test 2 — Concurrent wastage against the same inventory

- Setup: one item with batches totaling 100 and available 100.
- Operation: concurrently request wastage of 70 and 50.
- Expected: exactly one succeeds and stock remains 30, or if both allocations are serialized they sum to 100 and neither overshoots. The accepted sequence must never end below zero or produce mismatched batch and movement totals.
- Cleanup: remove test records.

### Test 3 — Concurrent manual deductions

- Setup: available quantity 100.
- Operation: concurrently deduct 70 and 50.
- Expected: at most one succeeds and no deduction leaves negative or inconsistent available/quantity values.
- Cleanup: remove test inventory and StockLogs.

### Test 4 — StockLog creation failure rollback

- Setup: inventory available quantity 100.
- Operation: inject a failure into StockLog creation or use invalid required log fields.
- Expected: deduction is aborted and inventory quantities remain unchanged.
- Cleanup: remove test records.

### Test 5 — Wastage movement log failure rollback

- Setup: known batches and available quantity.
- Operation: force WasteLog or InventoryLog creation failure.
- Expected: batch quantities, item quantity and available quantity remain unchanged and no movement log remains.
- Cleanup: remove test records.

### Test 6 — Manual expiry repeated execution

- Setup: one active expired batch with remaining quantity.
- Operation: call manual expiry twice sequentially.
- Expected: first expires one batch and creates one WasteLog plus matching InventoryLog; second is rejected or returns no duplicate mutation.
- Cleanup: remove test records.

### Test 7 — Automated expiry repeated execution

- Setup: one expired active batch.
- Operation: run `markExpiredBatches()` twice.
- Expected: first creates exactly one set of movement records; second has no batch mutation and no movement duplicate.
- Cleanup: remove test records.

### Test 8 — Concurrent expiry workers

- Setup: one expired active batch.
- Operation: run two expiry workers concurrently.
- Expected: exactly one worker mutates it and exactly one set of movement logs is committed.
- Cleanup: remove test records.

### Test 9 — Inventory reassignment during expiry

- Setup: an expired batch and initial inventory ownership A.
- Operation: reassign inventory ownership or branch from A to B during or immediately after expiry discovery.
- Expected: stale snapshot cannot expire inventory under tenant B or new branch B; no movement is created for the stale mutation.
- Cleanup: restore/delete only test records.

The test must demonstrate the reassignment mechanism used by the application or a narrowly controlled database ownership update. It must not assume a branch reassignment API currently performs this operation.

### Test 10 — Restock racing soft deletion

- Setup: a target batch with remaining quantity zero.
- Operation: concurrently restock the inventory and soft-delete the target batch.
- Expected: soft deletion targets only the zero batch and does not hide or mutate the newly added batch; inventory and batch final state is consistent.
- Cleanup: remove test records.

### Test 11 — Foreign recipe inventory reference

- Setup: product and branch A, inventory records in branch B and tenant B.
- Operation: upsert recipe using foreign inventory IDs.
- Expected: entire operation rejects and no recipe write occurs.
- Cleanup: remove test records.

### Test 12 — Corrupted existing recipe references

- Setup: existing recipe intentionally referencing missing or foreign inventory.
- Operation: read recipe by product and scoped restaurant/branch.
- Expected: foreign/missing entry maps to `null` or equivalent safe shape and no foreign inventory details are returned.
- Cleanup: remove test records.

## 8. Test Execution and Safety

Safe execution requirements:

1. Set `RMS_TEST_MONGODB_URI` explicitly.
2. Verify database name and allowed host before connecting.
3. Start only a dedicated replica set or approved memory-server replica set.
4. Run static/type checks before database tests.
5. Run one focused integration suite for inventory transactions.
6. Never run `server/src/scripts/api_test_runner.ts` because it calls `dropDatabase()`.
7. Never run migration or seed scripts.
8. Never use `MONGODB_URI` as a fallback.
9. Never print credentials or full connection strings.

Suggested command shape after implementation:

```text
RMS_TEST_MONGODB_URI=<isolated-replica-set-uri> npm --prefix server run test:inventory-db
```

The exact script name and runner must be established with the test infrastructure change.

## 9. Exact Files That Would Need Modification

Before runtime testing:

- `server/src/modules/inventory/inventory.service.ts`
- `server/src/utils/transaction.ts`
- `server/package.json`
- `server/package-lock.json` only if dependencies are changed
- a new focused test file under `server/src/scripts` or `server/src/tests`
- a new test environment guard/helper if it is not colocated with the test suite

No schema migration is proposed.

The following files may remain unchanged unless runtime results require a repair:

- `server/src/modules/inventory/inventory.model.ts`
- `server/src/modules/inventory/inventoryLog.model.ts`
- `server/src/modules/stock/stockLog.model.ts`
- `server/src/models/WasteLog.ts`
- `server/src/modules/recipe/recipe.service.ts`

## 10. Acceptance Criteria

The runtime phase can be accepted only if all of the following are demonstrated:

- The wastage code uses one authoritative conditional mutation or an exact snapshot predicate that makes stale allocation impossible.
- Concurrent wastage never makes available, quantity or batch remaining quantities negative.
- Concurrent restock never loses batch entries or quantity increments.
- Concurrent deductions cannot overspend stock.
- Forced movement-log failure rolls back stock.
- Repeated manual and automated expiry executes no duplicate movement.
- Concurrent expiry workers commit only one complete expiry.
- Reassignment during expiry cannot mutate stale tenant/branch ownership.
- Soft deletion cannot remove a batch whose remaining quantity changed from zero.
- Foreign and corrupted recipe references expose no foreign inventory.
- The test suite cleans only uniquely tagged test records.
- The test suite cannot connect through `MONGODB_URI` or to a production-like host.
- All runtime tests execute against a replica set or other transaction-capable MongoDB deployment.

## 11. Final Plan Verdict

**Phase 1.2B-R plan status:** Code correction required before runtime acceptance.

The only confirmed code defect requiring correction before the runtime test run is wastage stale allocation. Automated expiry, soft-delete races and restock concurrency need runtime evidence, but no additional broad rewrite is justified before those tests are executed.
