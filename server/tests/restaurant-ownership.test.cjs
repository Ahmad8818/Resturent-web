const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const { isolatedDatabase, closeDatabase } = require('./helpers/replica-set.cjs');
const { generateAccessToken } = require('../src/utils/generateToken');
const Restaurant = require('../src/models/Restaurant').default;
const Branch = require('../src/models/Branch').default;
const User = require('../src/models/User').default;
const { BranchService } = require('../src/services/branchService');
const routes = require('../src/routes/restaurantRoutes').default;
const attachBranch = require('../src/middleware/attachBranch').default;
const errorHandler = require('../src/middleware/errorHandler').default;

const id = () => new mongoose.Types.ObjectId();
const actor = id(), other = id(), firstOwner = id(), customer = id();
const a = id(), a2 = id(), b = id(), emptyB = id();
let http, base;

before(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = randomBytes(32).toString('hex');
    await isolatedDatabase();
    await Promise.all([Restaurant.init(), Branch.init(), User.init()]);
    await User.collection.insertMany([actor, other, firstOwner, customer].map((_id, i) => ({
        _id, name: 'Account ' + i, email: i + '@example.test', role: i === 3 ? 'user' : 'admin',
        restaurantId: i === 0 ? a : null, status: 'Active', verify_email: true,
    })));
    await Restaurant.collection.insertMany([a, a2, b, emptyB].map((_id, i) => ({
        _id, name: 'Restaurant ' + i, slug: 'restaurant-' + i, owner: i < 2 ? actor : other, isActive: true,
    })));
    await Branch.collection.insertMany([a, a, b].map((restaurantId, i) => ({
        _id: id(), restaurantId, name: 'Branch ' + i, isActive: true,
    })));
    const app = express();
    app.use(express.json(), attachBranch);
    app.use(['/api/restaurants', '/api/v1/restaurants'], routes);
    app.use(errorHandler);
    http = app.listen(0, '127.0.0.1');
    await once(http, 'listening');
    base = 'http://127.0.0.1:' + http.address().port;
});
after(async () => {
    try {
        if (http) await new Promise(resolve => http.close(resolve));
    } finally {
        await closeDatabase();
    }
});

async function api(user, method, path, { tenant, body, prefix = '/api/restaurants' } = {}) {
    const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + generateAccessToken(user) };
    if (tenant) headers['x-restaurant-id'] = String(tenant);
    const result = await fetch(base + prefix + path, { method, headers, body: body && JSON.stringify(body) });
    return { status: result.status, data: (await result.json()).data };
}

test('owner directory and dashboard isolate tenants and honor an explicitly selected second tenant', async () => {
    const list = await api(actor, 'GET', '');
    assert.equal(list.status, 200);
    assert.deepEqual(list.data.map(item => item._id).sort(), [String(a), String(a2)].sort());
    for (const [tenant, count] of [[a, 2], [a2, 0]]) {
        const found = await api(actor, 'GET', '/' + tenant + '/dashboard', { tenant });
        assert.equal(found.status, 200);
        assert.equal(found.data.restaurant._id, String(tenant));
        assert.equal(found.data.totalBranches, count);
    }
    assert.equal((await api(actor, 'GET', '/' + a)).status, 400);
});

test('foreign detail, dashboard, update and deletion leave even a branchless foreign restaurant intact', async () => {
    const before = await Restaurant.collection.findOne({ _id: emptyB });
    for (const [method, path, body] of [
        ['GET', '', undefined], ['GET', '/dashboard', undefined], ['PATCH', '', { name: 'Denied' }], ['DELETE', '', undefined],
    ]) {
        const result = await api(actor, method, '/' + emptyB + path, { tenant: a, body, prefix: '/api/v1/restaurants' });
        assert.equal(result.status, 404);
    }
    assert.deepEqual(await Restaurant.collection.findOne({ _id: emptyB }), before);
    assert.equal((await api(actor, 'GET', '/' + b, { tenant: b })).status, 403);
});

test('first-restaurant creation requires an admin and always assigns the verified owner', async () => {
    assert.equal((await api(firstOwner, 'GET', '')).data.length, 0);
    assert.equal((await api(customer, 'POST', '', { body: { name: 'Denied' } })).status, 403);
    assert.equal((await api(firstOwner, 'POST', '', { body: { name: 'Denied', owner: String(other) } })).status, 400);
    const result = await api(firstOwner, 'POST', '', { body: { name: 'First Kitchen' } });
    assert.equal(result.status, 201);
    assert.equal(result.data.owner, String(firstOwner));
    assert.equal(result.data.slug, 'first-kitchen');
    assert.equal(result.data.subscription.plan, 'free');
    const path = '/' + result.data._id;
    assert.equal((await api(firstOwner, 'PATCH', path, { body: { subscription: { plan: 'enterprise' } } })).status, 400);
    assert.equal((await api(firstOwner, 'PATCH', path, { body: { location: 'Synthetic address' } })).status, 200);
    assert.equal((await api(firstOwner, 'DELETE', path)).status, 200);
    assert.equal(await Restaurant.exists({ _id: result.data._id }), null);
    assert.equal((await api(actor, 'DELETE', '/' + a, { tenant: a })).status, 400);
    assert.ok(await Restaurant.exists({ _id: a }));
});

test('concurrent branch creation and restaurant deletion cannot orphan the branch', async () => {
    const restaurantId = id();
    await Restaurant.create({ _id: restaurantId, name: 'Concurrent', slug: 'concurrent', owner: actor });
    const input = { name: 'Child', location: { latitude: 0, longitude: 0, address: 'Test', city: 'Test' },
        contact: { phone: '1234567890' }, totalCapacity: 20,
        operatingHours: [{ dayOfWeek: 1, openTime: '09:00', closeTime: '18:00' }] };
    const [creation, deletion] = await Promise.allSettled([
        BranchService.createBranch(input, String(restaurantId), String(actor)),
        api(actor, 'DELETE', '/' + restaurantId, { tenant: restaurantId }),
    ]);
    assert.equal(deletion.status, 'fulfilled');
    if (creation.status === 'fulfilled') {
        assert.equal(deletion.value.status, 400);
        assert.ok(await Restaurant.exists({ _id: restaurantId }));
        assert.ok(await Branch.exists({ _id: creation.value._id, restaurantId }));
    } else {
        assert.equal(creation.reason.statusCode, 404, creation.reason.message);
        assert.equal(deletion.value.status, 200);
        assert.equal(await Branch.exists({ restaurantId }), null);
    }
});
