import assert from 'node:assert/strict';
import {
    AuthorizationScope,
    isBranchSelectionAllowed,
    isRestaurantSelectionAllowed,
    validateConcreteWriteScope,
} from '../utils/authorizationScope';

const tenantA = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const tenantB = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const branchA1 = '111111111111111111111111';
const branchA2 = '222222222222222222222222';
const branchB1 = '333333333333333333333333';

const scoped = (
    role: AuthorizationScope['role'],
    restaurantId: string,
    allowedBranchIds: string[],
    selectedBranchId?: string,
    mode: AuthorizationScope['mode'] = selectedBranchId ? 'branch' : 'restaurant-wide',
): AuthorizationScope => ({
    userId: 'ffffffffffffffffffffffff',
    restaurantId,
    ownedRestaurantIds: role === 'admin' ? [restaurantId] : [],
    allowedBranchIds,
    selectedBranchId,
    role,
    managerScope: role === 'manager' ? 'branch' : undefined,
    permissions: [],
    mode,
});

const owner = scoped('admin', tenantA, [branchA1, branchA2]);
assert.equal(isRestaurantSelectionAllowed([tenantA], tenantA), true);
assert.equal(isRestaurantSelectionAllowed([tenantA], tenantB), false);
assert.equal(isBranchSelectionAllowed(owner.allowedBranchIds, branchA1), true);
assert.equal(isBranchSelectionAllowed(owner.allowedBranchIds, branchA2), true);
assert.equal(isBranchSelectionAllowed(owner.allowedBranchIds, branchB1), false);

const branchManagerA1 = scoped('manager', tenantA, [branchA1], branchA1);
assert.equal(isBranchSelectionAllowed(branchManagerA1.allowedBranchIds, branchA1), true);
assert.equal(isBranchSelectionAllowed(branchManagerA1.allowedBranchIds, branchA2), false);
assert.equal(isBranchSelectionAllowed(branchManagerA1.allowedBranchIds, branchB1), false);
assert.equal(validateConcreteWriteScope(branchManagerA1), true);

const restaurantManager = scoped(
    'manager',
    tenantA,
    [branchA1, branchA2],
    branchA2,
);
assert.equal(validateConcreteWriteScope(restaurantManager), true);
assert.equal(isBranchSelectionAllowed(restaurantManager.allowedBranchIds, branchA2), true);
assert.equal(isBranchSelectionAllowed(restaurantManager.allowedBranchIds, branchB1), false);

assert.equal(validateConcreteWriteScope(scoped('admin', tenantA, [branchA1, branchA2], undefined, 'restaurant-wide')), false);
assert.equal(validateConcreteWriteScope(scoped('manager', tenantA, [branchA1], undefined, 'restaurant-wide')), false);

assert.equal(isRestaurantSelectionAllowed([tenantA], undefined), true);
assert.equal(isRestaurantSelectionAllowed([tenantA, tenantB], undefined), false);

console.log('Authorization scope policy checks passed.');
