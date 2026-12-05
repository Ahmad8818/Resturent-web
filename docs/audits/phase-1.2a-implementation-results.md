# Phase 1.2A Implementation Results

**Status:** Implemented with static verification only
**Database migrations:** None
**Production database:** Not used
**Destructive test runner:** Not executed

## Root causes fixed

- Inventory restock, deduct, update and delete now receive canonical restaurant and branch scope.
- Inventory final mutations include `_id`, `restaurantId` and `branchId`.
- Batch restock and wastage queries include restaurant and branch.
- Manual batch expiration/deletion require restaurant and branch.
- Recipe upsert validates product and inventory ownership under the selected restaurant and branch.
- Recipe upsert rejects mixed valid/invalid inventory references before saving.
- Product creation/update validates category ownership under selected scope.
- Product update/delete and category update/delete retain scoped MongoDB filters.

## Final MongoDB ownership filters

### Inventory

- Restock:
  `{ _id: inventoryId, restaurantId, branchId }`
- Deduct:
  `{ _id: inventoryId, restaurantId, branchId, availableQuantity: { $gte: quantity } }`
- Update:
  `{ _id: inventoryId, restaurantId, branchId }`
- Delete:
  `{ _id: inventoryItemId, restaurantId, branchId }`
- Batch restock:
  `{ _id: inventoryItemId, restaurantId, branchId }`
- Wastage:
  `{ _id: inventoryItemId, restaurantId, branchId }`
- Batch lookup:
  `{ restaurantId, branchId, 'stockBatches._id': batchId }`

### Recipes

- Product validation:
  `{ _id: productId, restaurantId, branchId, isAvailable: true }`
- Inventory validation:
  `{ _id: { $in: inventoryIds }, restaurantId, branchId, isActive: true }`
- Recipe read/write/delete:
  `{ productId, restaurantId, branchId }`

### Products

- Category validation:
  `{ _id: categoryId, restaurantId, branchId, isActive: true }`
- Product update/delete:
  `{ _id: productId, restaurantId, branchId }`

### Categories

- Create: canonical restaurant and branch fields are assigned.
- Update/delete:
  `{ _id: categoryId, restaurantId, branchId }`

## Inventory transactions

- Batch restock, wastage and manual expiration retain existing MongoDB sessions.
- Batch restock commits item and inventory log together.
- Wastage commits item, waste log and inventory logs together.
- Manual batch expiration commits item and logs together.
- Batch deletion performs scoped batch lookup and only mutates the matching item.

## Movement record tenant isolation

Existing movement schemas:

- `InventoryLog` contains `branchId` but no `restaurantId`.
- `StockLog` contains `branchId` but no `restaurantId`.
- `WasteLog` contains `branchId` but no `restaurantId`.

No schema migration was introduced.

Movement isolation currently depends on inventory item and branch ownership. Full movement-level tenant isolation requires an approved follow-up schema/backfill decision.

## Files modified

- `server/src/modules/inventory/inventory.controller.ts`
- `server/src/modules/inventory/inventory.service.ts`
- `server/src/modules/recipe/recipe.service.ts`
- `server/src/modules/product/product.service.ts`
- `server/src/modules/product/product.repository.ts`
- `server/src/modules/product/product.controller.ts`
- `server/src/controllers/categoryController.ts`
- `server/src/scripts/phase_1_2a_scope_checks.ts`

## Tests executed

- Backend `npm run type-check`: passed.
- Existing authorization scope policy script: passed.
- Phase 1.2A ownership predicate script: passed.
- `git diff --check`: passed.

The scripts are static/predicate checks only. They do not connect to MongoDB.

## Tests blocked

- Database-backed inventory mutations.
- Cross-tenant inventory mutation.
- Batch restock/wastage/expiration/deletion isolation.
- Concurrent deductions.
- Database-backed recipe references.
- Product/category cross-scope mutation.

No isolated `RMS_TEST_MONGODB_URI` was available.

## Schema/migration requirements

No schema migration was made.

If movement-level tenant isolation is required, an approved migration must add `restaurantId` to:

- `InventoryLog`
- `StockLog`
- `WasteLog`

It would require an existing-record backfill from `branchId -> Branch.restaurantId`.

## Remaining issues

- Movement records lack direct restaurant fields.
- No database-backed transaction test exists.
- Shared category/product policy should be documented and enforced consistently.
- Existing inactive/deleted recipe references need a future migration/policy decision.
- Direct-ID modules outside inventory, recipe and product/category remain unchanged.

## Compatibility risks

- Product create/update now rejects categories outside the selected restaurant/branch.
- Recipe upsert now rejects cross-tenant or cross-branch product/inventory references.
- Inventory mutations require canonical tenant and branch scope.
- Valid same-scope owner, manager and staff workflows remain route-compatible.
