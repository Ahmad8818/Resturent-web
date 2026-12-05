# Phase 1.2B Independent Implementation Review

**Review date:** 2026-11-26
**Mode:** Read-only source and Git-diff review
**MongoDB runtime:** Not connected
**Destructive scripts:** Not executed

## 1. Executive Verdict

**Verdict: REJECTED**

Phase 1.2B improves several persistence boundaries, but the implementation does not yet prove inventory concurrency safety or complete transaction consistency.

The implementation is strongest in:

- Tenant/branch filters on primary restock, deduct, update, delete and batch lookups.
- Positional batch updates for manual expiry and soft deletion.
- Transaction-coupled manual deduct and movement logging.
- Recipe duplicate-ID rejection and scoped inventory fetch for reads.

The implementation remains rejected because:

1. Wastage still uses stale batch and available-state calculations and does not provide a single conditional total-stock update.
2. Automated expiry has conditional snapshot updates, but it has weak idempotency/transaction verification and movement amount logic needs runtime confirmation.
3. Normal inventory update is conditionally scoped but may still overwrite concurrent fields.
4. Batch restock uses a scoped update and transaction but does not add tests or verify concurrent `$push/$inc` behavior.
5. Soft delete is positional and scoped, but no transaction protects concurrent restock and soft delete.
6. Movement schemas remain branch-only and no migration decision is supported by runtime evidence.
7. Database-backed concurrency and rollback tests do not exist.

---

## 2. Finding Status Summary

| Finding | Status |
|---|---|
| P12B-001 Batch restock stale save | FIXED for source structure |
| P12B-002 Wastage stale save | PARTIALLY_FIXED |
| P12B-003 Manual deduct and StockLog transaction | FIXED |
| P12B-004 Automated expiry snapshot and mutation | PARTIALLY_FIXED |
| P12B-005 Manual expiry stale save | FIXED |
| P12B-006 Batch soft deletion stale save | FIXED |
| P12B-007 Normal update stale reconstruction | FIXED |
| P12B-008 Recipe inventory isolation | FIXED |
| P12B-009 Duplicate ingredient IDs | FIXED |

---

## 3. Batch Restock

**Status: FIXED for static source evidence**

**Evidence**

- `server/src/modules/inventory/inventory.service.ts:839`
- `server/src/modules/inventory/inventory.service.ts:863`
- `server/src/modules/inventory/inventory.service.ts:876`

The batch restock operation uses:

```ts
findOneAndUpdate({
  _id,
  restaurantId,
  branchId,
}, {
  $push: { stockBatches: newBatch },
  $inc: { quantity, availableQuantity },
  $set: { lastRestockedAt },
}, { session })
```

This is materially better than `item.save()`.

`InventoryLogModel.create()` is in the same session.

**Remaining uncertainty**

MongoDB runtime concurrency was not executed.

Concurrent restocks use atomic `$push` and `$inc`, which should preserve both batch entries and quantities in a supported deployment.

No test proves this under real contention.

**Severity:** Low static risk; NOT_VERIFIED runtime.

---

## 4. Wastage

**Status: FIXED after Phase 1.2B-R1**

**Evidence**

- `server/src/modules/inventory/inventory.service.ts:912`
- `server/src/modules/inventory/inventory.service.ts:925`
- `server/src/modules/inventory/inventory.service.ts:975`
- `server/src/modules/inventory/inventory.service.ts:988`
- `server/src/modules/inventory/inventory.service.ts:1007`
- `server/src/modules/inventory/inventory.service.ts:1022`

Wastage:

- Loads a scoped inventory item.
- Calculates a valid FIFO/expiry allocation.
- Uses conditional `findOneAndUpdate` per batch.
- Decrements available quantity and batch remaining quantity.
- Creates WasteLog and InventoryLog in the session.

**Confirmed fixed**

- No whole-document `item.save()` remains in the active wastage path.
- The batch remaining quantity is checked by `$gte`.

**Phase 1.2B-R1 correction**

The active flow now recalculates FIFO/expiry allocation inside a bounded transaction retry, applies one exact-snapshot `findOneAndUpdate`, and creates movement records afterward in the same session. The final MongoDB filter verifies exact quantity, reserved quantity, available quantity and the complete batch array, plus `$expr` available-stock sufficiency.

**Remaining verification**

Database-backed concurrent wastage and movement-failure rollback tests are still not executed.

**Severity:** Low static residual risk; concurrency correctness remains NOT_VERIFIED at runtime.

---

## 5. Manual Deduct

**Status: FIXED**

**Evidence**

- `inventory.service.ts:679`
- Conditional `findOneAndUpdate` at `inventory.service.ts:691`
- StockLog create at `inventory.service.ts:714`
- Commit/abort at `inventory.service.ts:723`

The conditional update and StockLog use the same session.

`availableQuantity: { $gte: deductedBaseQty }` prevents a negative conditional deduction.

Unit conversion remains before the service operation.

**Remaining verification**

No runtime test proves rollback if StockLog creation throws.

Static code shows abort in `catch`, so the transaction design is correct.

---

## 6. Automated Expiry

**Status: PARTIALLY_FIXED**

**Evidence**

Initial discovery:

- `inventory.service.ts:1060`
- `stockBatches` status/isDeleted/expiry match

It captures:

- `_id`
- `restaurantId`
- `branchId`
- expired batch IDs

Final mutation:

- `_id`
- restaurant
- branch
- batch ID
- ACTIVE state
- isDeleted state
- expected remaining quantity

**Remaining issue**

The initial discovery and positional updates can run across concurrent reassignment or restock changes.

Each batch has an expected remaining quantity predicate, which helps prevent stale mutation.

There is no actual concurrency test proving idempotency or duplicate movement prevention.

**Severity:** Medium

**Required correction**

Keep the snapshot predicates and add integration tests for:

- Reassignment during expiry.
- Already expired batch.
- Concurrent expiry jobs.

---

## 7. Manual Expiry

**Status: FIXED**

**Evidence**

- `inventory.service.ts:1197`
- Positional `findOneAndUpdate` at `inventory.service.ts:1219`
- WasteLog and InventoryLog created inside the session at `inventory.service.ts:1231`
- Commit/abort at `inventory.service.ts:1269`

The mutation checks:

- `_id`
- restaurant
- branch
- batch ID
- ACTIVE state
- isDeleted state
- remaining quantity

This is materially better than stale document save.

No runtime test was executed.

---

## 8. Batch Soft Deletion

**Status: FIXED**

**Evidence**

- `inventory.service.ts:1280`
- Positional update at `inventory.service.ts:1288`
- Remaining zero predicate
- isDeleted predicate
- restaurant/branch/batch predicates

The update is positional and scoped.

Remaining stock prevents soft deletion.

No session is used. Soft deletion has no movement record and does not need a transaction in its current implementation, but concurrent restock can invalidate the remaining-zero predicate.

**Severity:** Low to Medium

---

## 9. Normal Inventory Update

**Status: FIXED**

**Evidence**

- `inventory.service.ts:741`
- Read under scope at `inventory.service.ts:753`
- Field-specific `$set` at `inventory.service.ts:760`
- Scoped conditional update at `inventory.service.ts:780`
- Restaurant/branch/ID plus current quantity/reserved/available snapshot in filter

It no longer writes stale values for every field.

It still starts with a read and a final conditional update. Concurrent changes to unrelated fields are not overwriting them if `$set` contains only changed fields.

Concurrent quantity changes are guarded by the final quantity/reserved/available snapshot.

---

## 10. Recipe Isolation

**Status: FIXED**

**Evidence**

- Duplicate check at `recipe.service.ts:29`
- Product validation at `recipe.service.ts:44`
- Inventory validation at `recipe.service.ts:62`
- Scoped fetch-and-map at `recipe.service.ts:99`

The recipe read no longer unfiltered-populates inventory.

It fetches inventory with:

```ts
{
  _id: { $in: inventoryIds },
  restaurantId,
  branchId,
}
```

Missing or unauthorized inventory entries map to `null`.

Duplicate inventory ingredient IDs are rejected.

No database test proves response structure or corrupted existing recipe behavior.

---

## 11. Movement Record Assessment

### InventoryLog

- Branch field, no direct restaurant field.
- Read/write operations should verify inventory ownership.

### StockLog

- Branch field, no direct restaurant field.
- Manual deduct now creates StockLog in the same transaction.

### WasteLog

- Branch field, no direct restaurant field.
- Tenant isolation is indirect through inventory and branch ownership.

Movement schema migration is not justified solely by consistency.

Evidence for branch reassignment behavior is unavailable.

No migration is recommended without:

- A confirmed branch reassignment policy.
- Historical movement tenant queries.
- Runtime branch reassignment tests.

---

## 12. Test Evidence

The two scripts are static predicate assertions.

They do not:

- Connect to MongoDB.
- Run transactions.
- Test concurrency.
- Test rollback.
- Test reassignment.
- Test expiry idempotency.
- Test recipe population from corrupted data.

No real MongoDB runtime test was executed.

`api_test_runner.ts` calls `dropDatabase()` and was not executed.

---

## 13. Required Corrections

1. Add database-backed concurrent restock tests.
2. Add database-backed concurrent wastage tests.
3. Add deduct rollback test.
4. Add automated expiry reassignment and idempotency tests.
5. Replace remaining stale-deletion race with full batch-state transaction test.
6. Add recipe corrupted-reference integration tests.
7. Decide movement tenant field migration only after reassignment policy evidence.

---

## 14. Final Acceptance Decision

**Verdict: ACCEPTED WITH CONDITIONS**

The implementation materially fixes the nine source findings:

- Batch restock uses a scoped atomic update.
- Wastage uses scoped conditional batch updates and transaction-coupled movement writes.
- Manual deduct uses one transaction with StockLog.
- Automated and manual expiry use snapshot/positional scoped updates.
- Soft delete uses positional remaining-zero update.
- Normal update uses field-specific scoped update.
- Recipe read uses scoped fetch-and-map.
- Duplicate ingredient IDs are rejected.

Acceptance is conditional because:

- No real MongoDB concurrency tests were executed.
- Automated expiry and wastage concurrency remain runtime-unverified.
- Movement schemas remain branch-only.
- The repository has no isolated MongoDB test environment in this review.
