const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Types } = require('mongoose');
const { isolatedDatabase, closeDatabase } = require('./helpers/replica-set.cjs');
const Loyalty = require('../src/modules/loyalty/loyalty.model').default;
const Branch = require('../src/models/Branch').default;
const Restaurant = require('../src/models/Restaurant').default;
const User = require('../src/models/User').default;
const { inspectLoyaltyIndexes, reconcileLoyaltyIndexes } = require('../src/scripts/reconcileLoyaltyIndexes');

test('legacy loyalty migration blocks ambiguous balances, preserves records and enables branch memberships', async t => {
    t.after(closeDatabase);
    await isolatedDatabase();
    await Promise.all([Loyalty, Branch, Restaurant, User].map(model => model.init()));
    await Loyalty.collection.dropIndex('uniq_loyalty_branch_member');
    await Loyalty.collection.dropIndex('restaurantId_1_branchId_1_isActive_1_totalSpent_-1');
    await Loyalty.collection.createIndex({ userId: 1 }, { unique: true, name: 'legacy_customer_key' });
    await Loyalty.collection.createIndex({ branchId: 1, tier: 1 }, { name: 'existing_branch_tier' });

    const [restaurantId, branchId, secondBranch, userId] = Array.from({ length: 4 }, () => new Types.ObjectId());
    await Restaurant.collection.insertOne({ _id: restaurantId, slug: 'restaurant-fixture' });
    await Branch.collection.insertMany([{ _id: branchId, restaurantId, slug: 'branch-fixture' }, { _id: secondBranch, restaurantId, slug: 'second-fixture' }]);
    await User.collection.insertOne({ _id: userId, email: 'customer@example.test', role: 'user' });
    const membership = { restaurantId, branchId, userId, points: 125, redeemHistory: [] };
    const blankHistory = { userId: new Types.ObjectId(), branchId, points: 0, redeemHistory: [] };
    const oldBalance = { userId: new Types.ObjectId(), branchId, points: 30 };
    const oldRedemption = { userId: new Types.ObjectId(), branchId, redeemHistory: [{ orderId: new Types.ObjectId() }] };
    const foreignScope = { userId: new Types.ObjectId(), restaurantId, branchId: new Types.ObjectId(), points: 75 };
    const badId = { userId: new Types.ObjectId(), restaurantId: 'invalid', branchId };
    await Loyalty.collection.insertMany([membership, blankHistory, oldBalance, oldRedemption, foreignScope, badId]);

    const report = await inspectLoyaltyIndexes();
    assert.deepEqual(report.legacyIndexes, ['legacy_customer_key']);
    assert.equal(report.missingIndexes.length, 2);
    assert.equal(report.unscopedRows, 3);
    assert.equal(report.unscopedFinancialRows, 2);
    assert.equal(report.invalidOwnershipRows, 1);
    assert.equal(report.malformedScopedRows, 1);
    await assert.rejects(reconcileLoyaltyIndexes(), /before replacing the legacy index/);
    assert.deepEqual(await inspectLoyaltyIndexes(), report);

    // Remove known synthetic conflicts from this disposable fixture to test the safe apply path.
    await Loyalty.collection.deleteMany({ userId: { $in: [oldBalance, oldRedemption, foreignScope, badId].map(row => row.userId) } });
    const before = await Loyalty.find({}).sort('_id').lean();
    const migrated = await reconcileLoyaltyIndexes();
    assert.deepEqual(migrated.legacyIndexes, []);
    assert.deepEqual(migrated.missingIndexes, []);
    assert.deepEqual(await Loyalty.find({}).sort('_id').lean(), before);
    assert.ok((await Loyalty.collection.indexes()).some(index => index.name === 'existing_branch_tier'));
    assert.deepEqual(await reconcileLoyaltyIndexes(), migrated);
    await Loyalty.collection.insertOne({ ...membership, _id: new Types.ObjectId(), branchId: secondBranch });
    await assert.rejects(Loyalty.collection.insertOne({ ...membership, _id: new Types.ObjectId() }), { code: 11000 });
});
