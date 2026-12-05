const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { mkdtemp, readFile, rm, rmdir } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const path = require('node:path');
const mongoose = require('mongoose');
const { isolatedDatabase, closeDatabase } = require('./helpers/replica-set.cjs');
const run = promisify(execFile);

test('restored inventory SKU review returns aggregate counts and preserves data and previous evidence', async t => {
    const directory = await mkdtemp(path.join(tmpdir(), 'rms-sku-review-'));
    const reports = ['empty', 'clean', 'collisions'].map(name => path.join(directory, name + '.json'));
    t.after(async () => {
        await closeDatabase();
        for (const file of reports) await rm(file, { force: true });
        await rmdir(directory);
    });
    await isolatedDatabase();
    const { host, port, name, db } = mongoose.connection;
    assert.equal(host, '127.0.0.1');
    assert.equal(name, 'rms_test_regression');
    const script = path.resolve(__dirname, '../scripts/review-inventory-skus.mongosh.js');
    async function review(file) {
        const url = 'mongodb://' + host + ':' + port + '/' + name + '?directConnection=true';
        await run('mongosh', [url, '--quiet', '--norc', '--file', script], {
            windowsHide: true, timeout: 60000, env: { ...process.env, MONGOSH_DISABLE_TELEMETRY: 'true', RMS_SKU_REVIEW_PATH: file },
        });
        const { checkedAt, ...result } = JSON.parse(await readFile(file, 'utf8'));
        assert.ok(Number.isFinite(Date.parse(checkedAt)));
        return result;
    }
    await assert.rejects(review(reports[0]), /Select the restored application database/);
    const items = await db.createCollection('inventoryitems');
    const clean = { collection: 'inventoryitems', status: 'clear', documents: 1, duplicateSkuGroups: 0,
        crossTenantSkuGroups: 0, invalidSkuDocuments: 0, invalidOwnerDocuments: 0 };
    assert.deepEqual(await review(reports[0]), { ...clean, documents: 0, status: 'empty' });
    const a = new mongoose.Types.ObjectId(), b = new mongoose.Types.ObjectId();
    await items.insertOne({ sku: 'PRIVATE-A', restaurantId: a });
    assert.deepEqual(await review(reports[1]), clean);
    await items.insertMany([
        {sku:'PRIVATE-A', restaurantId:b}, {sku:'PRIVATE-A', restaurantId:a},
        {sku:'PRIVATE-B', restaurantId:a}, {sku:'PRIVATE-B', restaurantId:a},
        {sku:'PRIVATE-C', restaurantId:b}, {sku:'PRIVATE-C'},
        {sku:null, restaurantId:a}, {sku:['PRIVATE-D'], restaurantId:a}, {restaurantId:b}, {sku:'', restaurantId:b},
    ]);
    const records = await items.find().sort({_id:1}).toArray();
    const indexes = await items.indexes();
    assert.deepEqual(await review(reports[2]), { ...clean, status:'review_required', documents:11, duplicateSkuGroups:3,
        crossTenantSkuGroups:1, invalidSkuDocuments:4, invalidOwnerDocuments:1 });
    const original = await readFile(reports[1], 'utf8');
    await assert.rejects(review(reports[1]), /EEXIST/);
    assert.equal(await readFile(reports[1], 'utf8'), original);
    assert.deepEqual(await items.find().sort({_id:1}).toArray(), records);
    assert.deepEqual(await items.indexes(), indexes);
});
