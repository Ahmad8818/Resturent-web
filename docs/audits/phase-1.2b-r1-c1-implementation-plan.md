# Phase 1.2B-R1-C1 — Revised Unknown Transaction Commit Result Correction

**Status:** Read-only implementation plan
**Review date:** 2026-11-26
**Database operations:** None
**Source modifications:** None
**Destructive scripts:** Not executed

## 1. Inspected Source and Versions

### Runtime versions

The lockfile is authoritative:

- Mongoose `8.20.0`
- MongoDB Node driver `6.20.0`
- BSON `6.10.4`

`server/package.json:23` declares Mongoose `^8.13.2`, but the installed/locked Mongoose version is `8.20.0`.

The installed MongoDB driver defines:

- `MongoErrorLabel.TransientTransactionError`
- `MongoErrorLabel.UnknownTransactionCommitResult`

It also documents explicit session and commit behavior in `server/node_modules/mongodb/lib/sessions.js:261-360`, `447-550`, and `119-150`.

### Shared helper

`server/src/utils/transaction.ts:7-49`

The current helper conflates callback failure and commit failure:

- callback and commit errors enter the same outer catch;
- commit ambiguity triggers `abortTransaction()` if `inTransaction()` is true;
- unknown commit is not retried;
- code `64` and message text are used as commit-ambiguity fallbacks;
- code `251` and message text are used as transient callback fallbacks;
- sessions are not always awaited during end/cleanup.

### Wastage

`server/src/modules/inventory/inventory.service.ts:411-511`

`reportWastage()`:

1. normalizes quantity;
2. creates a transaction callback;
3. reads the inventory item by `_id + restaurantId + branchId`;
4. allocates active, non-deleted batches by expiry and creation date;
5. applies an exact-snapshot inventory update;
6. creates WasteLog;
7. creates InventoryLog records;
8. returns the updated inventory item.

The exact snapshot filter is in `inventory.service.ts:440-449`:

- exact `_id`;
- exact `restaurantId`;
- exact `branchId`;
- exact `quantity`;
- exact `reservedQuantity`;
- exact `availableQuantity`;
- exact complete `stockBatches`;
- `$expr: { $gte: ['$availableQuantity', wasteBaseQty] }`.

The wastage mutation at `inventory.service.ts:466-475` decrements `quantity` and `availableQuantity` once and updates allocated batch positions.

### Quantity semantics

`server/src/modules/inventory/inventory.model.ts:18-31,67-114,141-162`

- `quantity`: total inventory quantity.
- `reservedQuantity`: quantity held for reservations.
- `availableQuantity`: quantity outside reservations that can be consumed.
- `stockBatches[].remainingQty`: remaining quantity in each batch.

The pre-save hook recalculates `quantity` from active/non-deleted/non-expired batch remaining quantities and recalculates `availableQuantity = quantity - reservedQuantity`.

C1 should harden only:

- `availableQuantity >= wasteBaseQty`;
- `quantity >= wasteBaseQty`.

No batch-sum invariant or revision field is proposed.

### Movement models

- `server/src/models/WasteLog.ts:1-41`
- `server/src/modules/inventory/inventoryLog.model.ts:1-65`
- `server/src/modules/stock/stockLog.model.ts:1-60`

No movement or inventory schema changes are required.

## 2. Helper Consumers and Compatibility Impact

All call sites are affected by shared commit behavior:

1. `server/src/modules/inventory/inventory.service.ts:426`
2. `server/src/modules/order/order.controller.ts:529`
3. `server/src/controllers/webhookController.ts:112`
4. `server/src/controllers/webhookController.ts:200`
5. `server/src/modules/order/order.service.ts:520`
6. `server/src/modules/order/order.service.ts:590`
7. `server/src/modules/order/order.service.ts:603`
8. `server/src/modules/order/order.service.ts:633`
9. `server/src/modules/stock/stockReservation.cleanup.ts:27`

The correction must therefore preserve:

- callback retries only for verified transient or snapshot conditions;
- ordinary business errors propagate immediately;
- callback results are not rerun after commit ambiguity;
- no external callbacks or movement writes are duplicated;
- existing `maxRetries` and `baseDelayMs` parameters remain compatible.

There is no public result contract today. Callers that currently catch generic errors must continue to receive generic confirmed failures. C1 adds a dedicated ambiguous outcome type for unknown commit exhaustion.

## 3. Installed Driver Commit Behavior

MongoDB driver `6.20.0`:

- `commitTransaction()` can internally retry a retryable write once.
- A second commit failure may receive `UnknownTransactionCommitResult`.
- `commitTransaction()` applies a majority write concern on retry.
- `commitTransaction()` records that commit was attempted and uses a recovery token.
- Its `finally` transitions transaction state to committed even when it throws; application code must not use that transition to infer server confirmation.
- `endSession()` calls `abortTransaction()` if `session.inTransaction()` is true.

The custom helper must not use `abortTransaction()` to determine whether an unknown commit succeeded.

It must not rely on code `64` or message text. The first-class application classification is `error.hasErrorLabel(label)` or `error.errorLabels.includes(label)`.

## 4. Required Transaction State Machine

### 4.1 Transaction callback attempt

For each callback attempt:

1. Create a fresh `ClientSession`.
2. Start the transaction.
3. Execute the callback exactly once.
4. If callback succeeds, proceed to commit.
5. If callback throws, classify callback and commit outcomes before session cleanup.

No callback rerun is allowed after successful callback completion and commit starts.

### 4.2 Callback retry classification

Retry callback with a fresh session only for:

- `TransientTransactionError` error label; and
- the existing explicitly supplied snapshot-conflict predicate.

Do not retry:

- ordinary `AppError`;
- generic code `64`;
- code `251` as a text or code fallback;
- message text containing “TransientTransactionError”;
- message text containing “WriteConflict”;
- code `112` unless a future implementation explicitly proves and documents that label-free server behavior must remain supported.

The current broad message/code fallback should be removed or narrowed. The MongoDB driver and server should provide the `TransientTransactionError` label for relevant transaction writes.

For a verified callback retry:

1. If active, abort the transaction.
2. Await session cleanup.
3. Back off.
4. Create a fresh session.
5. Start a fresh transaction.
6. Rerun the callback.

This preserves the existing snapshot conflict behavior. It does not retry insufficient stock or mismatch/business errors.

### 4.3 Commit attempt

After callback success:

1. Call `session.commitTransaction()` once.
2. If it succeeds, await session end and return the original callback result.
3. If it throws, enter commit-specific handling.
4. Never rerun the callback in commit-specific handling.

### 4.4 Unknown commit handling

Only recognize unknown commit if the error has the verified label:

- `MongoErrorLabel.UnknownTransactionCommitResult`;
- or `error.errorLabels.includes(...)` for plain/mock errors.

Do not recognize it from code `64`, code `251`, or message text.

When it is recognized:

1. Keep the same session.
2. Keep the same transaction and recovery token.
3. Keep the callback result unchanged.
4. Do not call `abortTransaction()`.
5. Call `commitTransaction()` again with bounded commit retries.
6. Apply exponential backoff consistent with the existing `baseDelayMs`.
7. If a retry succeeds, await session end and return the original callback result.

The first commit call may already have internally retried. Outer commit retries remain separately bounded and must not be infinite.

### 4.5 Commit transient handling

If a commit error carries `TransientTransactionError` but not unknown commit:

- the transaction may have been aborted;
- abort is not required if server/session state already changed;
- end the current session;
- start a fresh session and rerun the callback;
- count this as a callback retry, not an unknown-commit retry.

This is distinct from unknown commit, where the callback must not be rerun.

If unknown commit and transient labels are both present, unknown commit takes precedence and commit is retried on the same session.

### 4.6 Confirmed commit failure

For a commit error that is neither unknown nor transient:

1. Do not invoke callback retry.
2. Abort only if `session.inTransaction()` is true.
3. Await session end.
4. Throw or return the original confirmed commit error.

This includes ordinary write concern/configuration errors that do not carry a transaction retry label.

### 4.7 Commit retry exhaustion

Add a dedicated outcome error in `server/src/utils/transaction.ts`, for example:

```ts
export class AmbiguousTransactionOutcomeError extends Error {
  code = 'AMBIGUOUS_TRANSACTION_COMMIT';
  originalError: unknown;
  retryCount: number;
}
```

After bounded unknown-commit retries are exhausted:

- do not claim success;
- do not claim rollback;
- do not call `abortTransaction()`;
- end the session without using abort to infer outcome;
- throw `AmbiguousTransactionOutcomeError`;
- retain the last unknown commit error and retry count.

Callers must distinguish:

- ordinary error: callback or confirmed commit failure;
- `AmbiguousTransactionOutcomeError`: final commit state is externally unresolved.

Callers must not interpret ambiguity as rollback and must not initiate compensating writes unless they can uniquely reconcile the original operation.

## 5. Retry Limits and Backoff

Preserve existing API compatibility:

- `maxRetries = 10`
- `baseDelayMs = 20`

Use separate counters:

- callback attempts: maximum `maxRetries`;
- commit unknown retries: maximum `maxRetries`;
- snapshot conflict retries: counted with callback retries.

Do not combine callback and commit counters. A transaction may use one callback attempt plus ten unknown commit retries before terminal ambiguity.

The delay may remain exponential with jitter:

```text
baseDelayMs * 2^commitRetry
```

The same policy may remain bounded and deterministic in tests.

## 6. Session Cleanup

Use awaited cleanup:

```ts
await session.abortTransaction();
await session.endSession();
```

Never call `abortTransaction()` after an unknown commit or during commit retry exhaustion.

For terminal unknown commit ambiguity:

1. do not explicitly abort;
2. await `session.endSession()`;
3. understand that the installed driver may abort only if `inTransaction()` still reports active.
4. do not infer state from `endSession()`.

The final outcome remains ambiguous unless reconciled through application state or an idempotent operation key.

For successful commit:

1. await `session.endSession()`;
2. return callback result.

For ordinary callback or confirmed commit failure:

1. abort only when active;
2. await `session.endSession()`;
3. throw original error.

## 7. Wastage Predicate Revision

Update only the `$expr` in `inventory.service.ts:448`:

```ts
$expr: {
  $and: [
    { $gte: ['$availableQuantity', wasteBaseQty] },
    { $gte: ['$quantity', wasteBaseQty] },
  ],
}
```

Preserved predicates:

- `_id`;
- `restaurantId`;
- `branchId`;
- exact `quantity`;
- exact `reservedQuantity`;
- exact `availableQuantity`;
- exact complete `stockBatches`;

The update remains:

- `$inc.quantity: -wasteBaseQty`;
- `$inc.availableQuantity: -wasteBaseQty`;
- no reserved quantity modification;
- indexed allocated batch `$set.remainingQty`;
- `DEPLETED` only when allocated remaining quantity reaches zero.

No new batch-sum or batch-total invariant is added.

The availability and quantity guards may return no document if corrupted quantity state cannot cover wastage. The callback should map this snapshot conflict to a conflict result, not retry as a transient callback. Existing behavior after snapshot mismatch is the explicit `WastageSnapshotConflict`.

## 8. Wastage Movement Consistency and Compatibility

The Wastage callback creates a WasteLog and then InventoryLog records.

The existing implementation uses `Promise.all()` for InventoryLog creation. The installed MongoDB driver 6.20 documentation states that parallel operations in a transaction are not supported. C1's scoped correction should therefore replace this Promise.all with sequential `await` InventoryLog writes.

This is a wastage-local change; it does not modify movement schemas or automated expiry.

All movement writes must:

- remain on the same `ClientSession`;
- occur after authoritative inventory mutation succeeds;
- be awaited before callback success;
- abort atomically if creation fails.

The callback must not contain external socket, HTTP or other non-database side effects. `ProductService.recalculateAvailabilityForIngredient()` is currently fire-and-forget after helper success and remains outside the transaction.

## 9. Test Plan

No test framework or `.test.ts`/`.spec.ts` infrastructure is currently present.

C1 may use a small Node/TypeScript test setup already available in the backend tooling. It should not add dependencies.

### 9.1 Unit tests — helper

Mock a `ClientSession` with:

- `startTransaction`;
- `commitTransaction`;
- `abortTransaction`;
- `inTransaction`;
- `endSession`;
- `hasErrorLabel` or `errorLabels`.

Test:

1. Successful callback and commit
   - callback once;
   - commit once;
   - callback result returned;
   - session ended.

2. Unknown commit with successful retry
   - callback once;
   - commit called twice;
   - no fresh session;
   - no abort;
   - original callback result returned.

3. Unknown commit label with code 64 absent
   - commit retry occurs;
   - label is authoritative.

4. Code 64 without unknown label
   - no unknown-commit ambiguity retry;
   - confirmed commit failure classification.

5. Commit retry exhaustion
   - callback once;
   - commit bounded;
   - no callback rerun;
   - no abort;
   - `AmbiguousTransactionOutcomeError`;
   - original error and retry count preserved.

6. `TransientTransactionError` callback failure
   - fresh session;
   - callback rerun;
   - each failed session aborted and ended;
   - callback result/commit result returned on success.

7. `TransientTransactionError` commit failure
   - fresh session and callback rerun;
   - no commit ambiguity loop.

8. Ordinary business error
   - callback once;
   - no commit;
   - no callback retry;
   - original error preserved.

9. Code 112, code 251 and message text
   - not alone sufficient for callback retry;
   - unless explicitly added as a documented fallback with runtime evidence.

10. Explicit snapshot conflict
   - callback twice with fresh sessions;
   - allocation recalculated;
   - no movement write in the failed attempt.

11. Session cleanup
   - all success and failure paths await session end;
   - unknown commit and exhaustion never explicitly abort.

### 9.2 Unit/static tests — wastage

Add focused assertions for the filter:

- availableQuantity sufficient and quantity sufficient: filter accepted;
- available insufficient: filter rejects;
- quantity insufficient: filter rejects;
- exact quantity snapshot preserved;
- exact reserved quantity preserved;
- exact stock batch array preserved;
- tenant and branch preserved;
- allocated batch status zero becomes `DEPLETED`;
- partial batch status is unchanged;
- unallocated batch path is absent from `$set`;
- reserved stock is absent from `$inc`/`$set`.

No static test should claim MongoDB runtime array equality.

### 9.3 Pure allocation tests

Existing `phase_1_2b_wastage_checks.ts` may remain, but C1 tests must add quantity predicate assertions.

Pure tests cannot verify:

- exact array equality;
- Mongoose casting;
- commit label generation;
- transaction abort behavior;
- duplicate movement prevention.

### 9.4 Real MongoDB runtime tests

Runtime testing requires a replica set or equivalent transaction-capable isolated MongoDB deployment.

Environment requirements:

- `RMS_TEST_MONGODB_URI`;
- no `MONGODB_URI` fallback;
- reject production hosts and production-like database names;
- no `dropDatabase()`;
- clean only run-tagged records;
- no API test runner.

Required runtime cases:

1. unknown commit with successful commit retry:
   - callback once;
   - same session;
   - inventory and movement changes committed once.

2. unknown commit exhaustion:
   - callback once;
   - bounded commit retries;
   - explicit ambiguous outcome;
   - no callback rerun.

3. transient callback retry:
   - two callbacks;
   - fresh session per callback;
   - no partial movement commit.

4. snapshot conflict recalculation:
   - concurrent restock or batch change;
   - fresh allocation;
   - movement amount matches actual committed mutation.

5. quantity sufficiency:
   - quantity `20`, available `100`, wastage `50` behavior remains source-defined;
   - quantity `20`, wastage `30` rejected by quantity `$expr`;
   - available quantity `20`, wastage `30` rejected by available `$expr`;
   - corrupted quantity/available state is not silently mutated.

6. movement rollback:
   - WasteLog failure aborts inventory mutation;
   - InventoryLog failure aborts inventory and WasteLog writes.

7. concurrent wastage:
   - no negative quantity or available quantity;
   - batch remaining quantities remain non-negative;
   - movement records correspond to committed mutations.

Genuine unknown commit simulation is not just unit mocking. It requires:

- a replica set;
- supported failpoint or network fault simulation;
- a fault on `commitTransaction` response;
- actual MongoDB/Mongoose/Node driver label propagation;
- an isolated test database.

Possible mechanisms include a MongoDB `failCommand` on `commitTransaction`, or a network fault that drops the response after server processing. The exact failpoint support must be verified for the installed server version before implementation.

Do not claim a mock unknown error proves real driver behavior.

## 10. Exact Proposed File Changes

### `server/src/utils/transaction.ts`

Permit:

- split callback retry and commit retry state;
- verified label helpers;
- bounded commit retry loop;
- fresh session callback retries;
- same-session unknown commit retries;
- explicit ambiguous outcome error;
- awaited session cleanup;
- removal of code/message unknown-commit and broad transient fallbacks.

No unrelated helper behavior changes.

### `server/src/modules/inventory/inventory.service.ts`

Permit:

- add `quantity >= wasteBaseQty` to `$expr`;
- replace wastage InventoryLog `Promise.all()` with sequential awaited writes.
- keep snapshot filter, tenant/branch ownership, FIFO allocation and reserved stock behavior unchanged.

Do not modify automated expiry, soft deletion, restock or normal update.

### Focused tests

Only:

- transaction helper unit tests;
- wastage predicate/static tests;
- isolated MongoDB runtime tests if infrastructure is established.

No new dependency is required.

## 11. Compatibility Risks and Uncertainties

### Shared-helper risk

Every order, webhook and reservation cleanup transaction now depends on correct commit classification. Regressions may affect stock, payment and reservation state across modules.

### Ambiguous commit risk

Terminal ambiguity cannot be resolved by `abortTransaction()`. C1 should expose it explicitly, but existing callers may only catch generic errors and cannot reconcile it.

### Idempotency risk

Manual wastage still has no API-level idempotency key. A client retry after ambiguous terminal outcome can submit a second wastage request.

The helper prevents callback reruns after unknown commit, but it cannot prove whether a previous HTTP request committed. C1 must not implement idempotency.

### External side effects

Webhook callbacks contain non-transactional behavior after the transaction. Unknown commit retries must not rerun callback and must not emit those side effects twice.

Callers need to check ambiguous outcome and reconcile before emitting success/refund/socket effects.

### MongoDB driver behavior

The installed driver can perform internal commit retry and may transform error labels. Runtime label behavior must be verified against the deployed MongoDB version.

Code 64 is not assumed to imply unknown commit.

### Session cleanup

Calling `endSession()` after an unknown commit may invoke `abortTransaction()` when `inTransaction()` remains true. C1 must not interpret this cleanup as outcome resolution.

Awaiting end-session is safe for resource cleanup, but it must be isolated from result classification.

### Wastage data state

The `$expr` only guarantees the snapshot's quantity and available quantity are at least wastage. It does not reconcile preexisting batch/quantity inconsistencies.

The exact array snapshot runtime behavior and Mongoose casting remain uncertain until an actual MongoDB test is run.

### Test infrastructure

No test framework or test files are present. Unit testing and runtime testing require explicit test setup outside C1 implementation scope.

## 12. Implementation Scope and Stop Conditions

Implement only:

1. shared transaction helper commit/callback state separation;
2. explicit ambiguous commit outcome;
3. wastage quantity `$expr` hardening;
4. sequential wastage movement writes;
5. focused unit/static tests.

Do not implement:

- API idempotency keys;
- schemas or migrations;
- movement model changes;
- automated expiry;
- soft deletion;
- restock;
- normal inventory update;
- recipe/product/frontend changes.

Stop implementation if runtime test infrastructure cannot prove the unknown commit label or callback cannot be separated from commit retry without changing unrelated callers.

## 13. Final Verdict

**READY FOR PLAN REVIEW**
