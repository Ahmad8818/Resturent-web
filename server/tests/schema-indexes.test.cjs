const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const {loadModels,fixtureCatalog,compareCatalogs} = require('../scripts/compare-index-catalog.cjs');
const mongoose = require('mongoose');
const { isolatedDatabase, closeDatabase, restoreColdCopy } = require('./helpers/replica-set.cjs');

before(async () => { loadModels(); await isolatedDatabase(); });
after(closeDatabase);

test('every registered model can create its declared indexes once on a fresh database', async () => {
    for (const name of mongoose.modelNames()) {
        const model = mongoose.model(name);
        const keys = model.schema.indexes().map(([key]) => JSON.stringify(key));
        assert.equal(new Set(keys).size, keys.length, name);
        await model.init();
        await model.createIndexes();
    }
    for (const [name, key] of [['ResturentUser', 'email'], ['Restaurant', 'slug'], ['InventoryItem', 'sku'],
        ['DeliveryTracking', 'orderId'], ['StockReservation', 'orderId'], ['Permission', 'key']]) {
        const indexes = await mongoose.model(name).collection.indexes();
        assert.ok(indexes.some(index => index.key[key] === 1 && index.unique), name + '.' + key);
    }
    const shifts = await mongoose.model('ShiftAssignment').collection.indexes();
    assert.ok(shifts.some(index => index.key.staffProfileId && index.unique && index.partialFilterExpression?.isActive));
    const expected = await fixtureCatalog();
    const snapshot = JSON.parse(JSON.stringify(expected));
    assert.deepEqual(compareCatalogs(expected,snapshot),[]);
    const collection = mongoose.model('ShiftAssignment').collection.name;
    const index = snapshot[collection].find(i=>i.partialFilterExpression?.isActive);
    index.key = Object.fromEntries(Object.entries(index.key).reverse());
    assert.equal(compareCatalogs(expected,snapshot)[0].difference,'key or options differ');
    index.key = expected[collection].find(i=>i.name===index.name).key;
    delete index.unique;
    assert.equal(compareCatalogs(expected,snapshot)[0].difference,'key or options differ');
    delete snapshot[collection];
    assert.equal(compareCatalogs(expected,snapshot)[0].difference,'missing collection');
});


test('cold restore preserves scoped balances and indexes; startup rejects a remaining global loyalty constraint', async () => {
    const { verifyApplicationIndexes } = require('../src/config/databaseIndexes');
    const Loyalty = mongoose.model('LoyaltyProgram');
    const scope = { userId: new mongoose.Types.ObjectId(), restaurantId: new mongoose.Types.ObjectId(), branchId: new mongoose.Types.ObjectId() };
    await Loyalty.create({ ...scope, points: 150 });
    await verifyApplicationIndexes();
    const before = await fixtureCatalog();
    await restoreColdCopy();
    assert.equal((await Loyalty.findOne(scope)).points,150);
    assert.deepEqual(compareCatalogs(before, await fixtureCatalog()),[]);
    await verifyApplicationIndexes();
    await Loyalty.collection.createIndex({userId:1},{unique:true});
    await assert.rejects(verifyApplicationIndexes(), /Legacy unique loyalty/);
    assert.equal((await Loyalty.findOne(scope)).points,150);
});
