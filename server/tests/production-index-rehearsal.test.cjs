const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createServer } = require('node:http');
const { once } = require('node:events');
const mongoose = require('mongoose');

process.env.DOTENV_CONFIG_PATH = 'nonexistent-synthetic-fixture.env';
process.env.STRIPE_SECRET_KEY = 'sk_test_index_rehearsal';

const { isolatedDatabase, closeDatabase, restoreColdCopy } = require('./helpers/replica-set.cjs');
const { loadApplicationModels, verifyApplicationIndexes } = require('../src/config/databaseIndexes');
const { inspectLoyaltyIndexes, reconcileLoyaltyIndexes } = require('../src/scripts/reconcileLoyaltyIndexes');

const legacy = [
    ['attendance', 'restaurantId_1_branchId_1_staffProfileId_1_date_1', { restaurantId: 1, branchId: 1, staffProfileId: 1, date: 1 }],
    ['deliverytrackings', 'orderId_1', { orderId: 1 }],
    ['resturentorders', 'idx_analytics_main', { branchId: 1, orderStatus: 1, paymentStatus: 1, createdAt: -1 }],
    ['resturentorders', 'idx_branch_date', { branchId: 1, createdAt: -1 }],
    ['resturentorders', 'idx_payment_status', { branchId: 1, paymentStatus: 1, orderStatus: 1 }],
    ['resturentorders', 'idx_order_type', { branchId: 1, orderType: 1, createdAt: -1 }],
    ['resturentorders', 'stripePaymentIntentId_1', { stripePaymentIntentId: 1 }],
    ['resturentorders', 'stripeCheckoutSessionId_1', { stripeCheckoutSessionId: 1 }],
    ['salaryprofiles', 'staffProfileId_1', { staffProfileId: 1 }, { unique: true }],
    ['shiftassignments', 'staffProfileId_1_isActive_1', { staffProfileId: 1, isActive: 1 }],
    ['staffprofiles', 'cnic_1', { cnic: 1 }, { sparse: true }],
    ['stockreservations', 'expiresAt_1', { expiresAt: 1 }, { expireAfterSeconds: 0 }],
];

function indexName([keys, options]) {
    return options.name ?? Object.entries(keys).map(([key, direction]) => `${key}_${direction}`).join('_');
}

test('the reviewed legacy indexes can be replaced on a restored disposable database', async t => {
    t.after(closeDatabase);
    await isolatedDatabase();
    assert.equal(mongoose.connection.name, 'rms_test_regression');
    loadApplicationModels();

    const models = new Map(mongoose.modelNames().map(name => {
        const model = mongoose.model(name);
        return [model.collection.name, model];
    }));
    await Promise.all([...models.values()].map(model => model.init()));
    const replacements = legacy.map(([collection, name, key, options]) => {
        const model = models.get(collection);
        const declared = model.schema.indexes().filter(index => indexName(index) === name);
        assert.equal(declared.length, 1, `${collection}.${name}`);
        return { collection, name, key, options, declared: declared[0] };
    });
    let db = mongoose.connection.db;
    for (const { collection, name, key, options } of replacements) {
        await db.collection(collection).dropIndex(name);
        await db.collection(collection).createIndex(key, { ...options, name });
    }
    await db.collection('permissions').drop();
    await db.collection('loyaltyprograms').createIndex({ userId: 1 }, { name: 'userId_1', unique: true });
    await db.collection('loyaltyprograms').createIndex({ branchId: 1, tier: 1 }, { name: 'existing_branch_tier' });

    const id = () => new mongoose.Types.ObjectId();
    const restaurantId = id(), branchId = id(), userId = id(), orderId = id();
    await db.collection('restaurants').insertOne({ _id: restaurantId, slug: 'index-test-restaurant' });
    await db.collection('branches').insertOne({ _id: branchId, restaurantId, slug: 'index-test-branch' });
    await db.collection('resturentusers').insertOne({ _id: userId, role: 'user', email: 'customer@example.test' });
    await db.collection('loyaltyprograms').insertOne({ restaurantId, branchId, userId, points: 125, redeemHistory: [] });
    await db.collection('resturentorders').insertOne({ _id: orderId, restaurantId, branchId, orderCode: 'INDEX-TEST-1' });
    await db.collection('stockreservations').insertOne({ orderId, restaurantId, branchId, status: 'RESERVED', expiresAt: new Date(Date.now() + 3600000) });
    await assert.rejects(verifyApplicationIndexes(), /Legacy unique loyalty/);

    await restoreColdCopy();
    db = mongoose.connection.db;
    assert.equal(db.databaseName, 'rms_test_regression');
    const affected = [...new Set([...legacy.map(([collection]) => collection), 'loyaltyprograms'])];
    const rows = () => Promise.all(affected.map(collection => db.collection(collection).find({}).sort({ _id: 1 }).toArray()));
    const before = await rows();
    const loyaltyReport = await inspectLoyaltyIndexes();
    assert.deepEqual(loyaltyReport.legacyIndexes, ['userId_1']);
    assert.equal(loyaltyReport.invalidOwnershipRows, 0);

    const permissions = models.get('permissions');
    await permissions.createCollection();
    await permissions.createIndexes();
    for (const { collection, name, key, declared } of replacements) {
        const target = db.collection(collection);
        const existing = (await target.indexes()).find(index => index.name === name);
        assert.deepEqual(existing?.key, key);
        await target.dropIndex(name);
        await target.createIndex(declared[0], { ...declared[1], name });
    }
    await reconcileLoyaltyIndexes();
    await verifyApplicationIndexes();
    assert.deepEqual(await rows(), before);
    assert.ok((await db.collection('loyaltyprograms').indexes()).some(index => index.name === 'existing_branch_tier'));
    const expiryIndex = (await db.collection('stockreservations').indexes()).find(index => index.name === 'expiresAt_1');
    assert.equal(expiryIndex.expireAfterSeconds, undefined);

    const { createApp } = require('../src/app');
    const http = createServer(createApp());
    t.after(() => new Promise(resolve => http.close(resolve)));
    http.listen(0, '127.0.0.1');
    await once(http, 'listening');
    const response = await fetch(`http://127.0.0.1:${http.address().port}/api/ready`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ready' });
});
