const { before, after } = require('node:test');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const { isolatedDatabase, closeDatabase } = require('./replica-set.cjs');
const User = require('../../src/models/User').default;
const Restaurant = require('../../src/models/Restaurant').default;
const Branch = require('../../src/models/Branch').default;
const attachBranch = require('../../src/middleware/attachBranch').default;
const errorHandler = require('../../src/middleware/errorHandler').default;
const { generateAccessToken } = require('../../src/utils/generateToken');

const id = () => new mongoose.Types.ObjectId();
function tenantApi(routers, createApp, { fourBranches = false } = {}) {
    const a = id(), b = id(), a1 = id(), a2 = id(), b1 = id(), b2 = id();
    const identities = {};
    const seeds = [];
    const members = [
        ['owner', 'admin', a, null], ['foreignOwner', 'admin', b, null],
        ['manager', 'manager', a, a1], ['regional', 'manager', a, a1],
        ['worker', 'waiter', a, a1], ['sibling', 'waiter', a, a2],
        ['foreign', 'waiter', b, b1], ...(fourBranches ? [['foreignManager', 'manager', b, b2]] : []), ['customer', 'user', null, null],
    ].map(([name, role, restaurantId, branchId]) => {
        const _id = id();
        identities[name] = _id;
        return { _id, name, email: name + '@example.test', role, restaurantId, branchId, verify_email: true,
            status: 'Active', managerScope: name === 'regional' ? 'restaurant' : 'branch' };
    });
    let http, base;
    before(async () => {
        process.env.NODE_ENV = 'test';
        process.env.JWT_SECRET = randomBytes(32).toString('hex');
        await isolatedDatabase();
        await Promise.all(mongoose.modelNames().map(name => mongoose.model(name).init()));
        await User.collection.insertMany(members);
        await Restaurant.collection.insertMany([a, b].map((_id, i) => ({
            _id, slug: 'tenant-' + i, name: 'Tenant ' + i, owner: i ? identities.foreignOwner : identities.owner, isActive: true,
        })));
        await Branch.collection.insertMany([a1, a2, b1, ...(fourBranches ? [b2] : [])].map((_id, i) => ({
            _id, restaurantId: i >= 2 ? b : a, name: 'Branch ' + i, isActive: true,
        })));
        for (const insert of seeds) await insert();
        const app = createApp ? createApp() : express();
        app.use(express.json(), cookieParser(), attachBranch);
        for (const [path, router] of Object.entries(routers)) app.use(['/api' + path, '/api/v1' + path], router);
        app.use(errorHandler);
        http = app.listen(0, '127.0.0.1');
        await once(http, 'listening');
        base = 'http://127.0.0.1:' + http.address().port;
    });
    after(async () => {
        try { if (http) await new Promise(resolve => http.close(resolve)); }
        finally { await closeDatabase(); }
    });
    async function request(actor, method, path, { branch, tenant, body, headers = {} } = {}) {
        headers = { ...headers };
        if (actor) headers.Authorization = 'Bearer ' + generateAccessToken(identities[actor]);
        if (branch) headers['x-branch-id'] = String(branch);
        if (tenant) headers['x-restaurant-id'] = String(tenant);
        if (body) headers['Content-Type'] = 'application/json';
        const response = await fetch(base + path, { method, headers, body: body && JSON.stringify(body) });
        if (response.headers.get('content-type')?.startsWith('text/csv')) {
            return { status: response.status, headers: response.headers, text: await response.text() };
        }
        return { status: response.status, headers: response.headers, json: await response.json() };
    }
    return { a, b, a1, a2, b1, b2, identities, request, seed: insert => seeds.push(insert) };
}
module.exports = { id, tenantApi };
