import assert from 'node:assert/strict';

export const requirePhase12ATestUri = (uri: string | undefined): string => {
  if (!uri) {
    throw new Error('RMS_TEST_MONGODB_URI is required; MONGODB_URI is not allowed for database tests.');
  }
  if (!/^mongodb(?:\+srv)?:\/\//i.test(uri)) {
    throw new Error('RMS_TEST_MONGODB_URI must be a MongoDB URI.');
  }
  return uri;
};

export const buildInventoryOwnershipFilter = (
  restaurantId: string,
  branchId: string,
  inventoryId: string,
) => ({
  _id: inventoryId,
  restaurantId,
  branchId,
});

export const buildBatchOwnershipFilter = (
  restaurantId: string,
  branchId: string,
  batchId: string,
) => ({
  restaurantId,
  branchId,
  'stockBatches._id': batchId,
});

export const buildRecipeReferenceFilter = (
  restaurantId: string,
  branchId: string,
  productId: string,
  inventoryIds: string[],
) => ({
  product: {
    _id: productId,
    restaurantId,
    branchId,
  },
  inventory: {
    _id: { $in: inventoryIds },
    restaurantId,
    branchId,
    isActive: true,
  },
});

export const buildProductCategoryFilter = (
  restaurantId: string,
  branchId: string,
  categoryId: string,
) => ({
  _id: categoryId,
  restaurantId,
  branchId,
  isActive: true,
});

const tenantA = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const tenantB = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const branchA1 = '111111111111111111111111';
const branchA2 = '222222222222222222222222';

assert.deepEqual(
  buildInventoryOwnershipFilter(tenantA, branchA1, 'cccccccccccccccccccccccc'),
  {
    _id: 'cccccccccccccccccccccccc',
    restaurantId: tenantA,
    branchId: branchA1,
  },
);

assert.notDeepEqual(
  buildInventoryOwnershipFilter(tenantA, branchA2, 'cccccccccccccccccccccccc'),
  buildInventoryOwnershipFilter(tenantB, branchA1, 'cccccccccccccccccccccccc'),
);

assert.deepEqual(
  buildBatchOwnershipFilter(tenantA, branchA1, 'dddddddddddddddddddddddd'),
  {
    restaurantId: tenantA,
    branchId: branchA1,
    'stockBatches._id': 'dddddddddddddddddddddddd',
  },
);

const recipeFilter = buildRecipeReferenceFilter(
  tenantA,
  branchA1,
  'eeeeeeeeeeeeeeeeeeeeeeee',
  ['ffffffffffffffffffffffff'],
);
assert.equal(recipeFilter.product.restaurantId, tenantA);
assert.equal(recipeFilter.product.branchId, branchA1);
assert.equal(recipeFilter.inventory.restaurantId, tenantA);
assert.equal(recipeFilter.inventory.branchId, branchA1);

assert.deepEqual(
  buildProductCategoryFilter(tenantA, branchA1, '999999999999999999999999'),
  {
    _id: '999999999999999999999999',
    restaurantId: tenantA,
    branchId: branchA1,
    isActive: true,
  },
);

console.log('Phase 1.2A ownership predicate checks passed.');
