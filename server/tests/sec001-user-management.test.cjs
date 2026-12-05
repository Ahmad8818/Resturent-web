// Run from server: node -r ts-node/register/transpile-only --test tests/sec001-user-management.test.cjs
// Requires mongod on PATH. Owns its loopback replica set and never reads an application DB URI.
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { isolatedDatabase, closeDatabase } = require('./helpers/replica-set.cjs');
const { randomBytes } = require('node:crypto');
const express = require('express');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const User = require('../src/models/User').default;
const Restaurant = require('../src/models/Restaurant').default;
const Branch = require('../src/models/Branch').default;
const Audit = require('../src/models/AuditLog').default;
const Staff = require('../src/modules/staff/staff.model').default;
const attachBranch = require('../src/middleware/attachBranch').default;
const userRoutes = require('../src/routes/userRoutes').default;
const errorHandler = require('../src/middleware/errorHandler').default;
const AppError = require('../src/utils/AppError').default;
const { generateAccessToken } = require('../src/utils/generateToken');

const id = () => new mongoose.Types.ObjectId();
const tenantA = id(), tenantB = id(), a1 = id(), a2 = id(), b1 = id();
const records = {};
const credentialFields = ['password', 'otp', 'otpExpires', 'refresh_token', 'failedLoginAttempts', 'lockUntil', 'order_history'];
const visible = new Set(('_id name email role status restaurantId branchId managerScope staffProfileId phone avatar address ' +
    'verify_email activeOrdersCount maxCapacity onDuty isAvailable createdAt updatedAt').split(' '));
let http, base;


function fixture(key, role, restaurantId, branchId, extra = {}) {
    const doc = { _id: id(), name: key, email: key.toLowerCase() + '@example.test', role, restaurantId, branchId,
        status: 'Active', verify_email: true, password: 'fixture-only', otp: 'fixture-only', otpExpires: new Date(), refresh_token: 'fixture-only',
        failedLoginAttempts: 2, lockUntil: null, order_history: [id()], ...extra };
    records[key] = doc;
    return doc;
}

before(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = randomBytes(32).toString('hex');
    await isolatedDatabase();
    await Promise.all([User.init(), Staff.init(), Restaurant.init(), Branch.init(), Audit.init()]);
    const rows = [
        fixture('OwnerA', 'admin', null, null), fixture('OwnerB', 'admin', tenantB, null),
        fixture('ManagerA', 'manager', tenantA, a1, { managerScope: 'branch' }),
        fixture('Regional', 'manager', tenantA, a1, { managerScope: 'restaurant' }),
        fixture('ManagerB', 'manager', tenantB, b1), fixture('StaffA', 'waiter', tenantA, a1),
        fixture('Sibling', 'waiter', tenantA, a2), fixture('StaffB', 'kitchen', tenantB, b1),
        fixture('CustomerA', 'user', tenantA, a1), fixture('TenantCustomer', 'user', tenantA, null),
        fixture('Global', 'user', null, null), fixture('BranchCustomer', 'user', null, a1),
        fixture('Legacy', 'waiter', null, a1), fixture('Mismatch', 'waiter', tenantA, b1),
        fixture('DeleteA', 'waiter', tenantA, a2),
    ];
    await User.collection.insertMany(rows);
    await Restaurant.collection.insertMany([
        { _id: tenantA, name: 'Restaurant A', slug: 'a', owner: records.OwnerA._id, isActive: true },
        { _id: tenantB, name: 'Restaurant B', slug: 'b', owner: records.OwnerB._id, isActive: true },
    ]);
    await Branch.collection.insertMany([a1,a2,b1].map((branch, i) => ({
        _id: branch, name: 'Branch '+i, restaurantId: i === 2 ? tenantB : tenantA, isActive: true,
    })));
    // Only mount the real user router and its normal middleware. Startup jobs and payment providers stay offline.
    const app = express();
    app.use(express.json(), cookieParser(), attachBranch);
    app.use(['/api/users', '/api/v1/users'], userRoutes);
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

async function request(actor, method, resource, { body, branch, prefix = '/api/users', tenant } = {}) {
    const headers = {};
    if (actor) headers.Authorization = 'Bearer ' + generateAccessToken(records[actor]._id, records[actor].role);
    if (branch) headers['x-branch-id'] = String(branch);
    if (tenant) headers['x-restaurant-id'] = String(tenant);
    if (body) headers['Content-Type'] = 'application/json';
    const response = await fetch(base + prefix + resource, { method, headers, body: body && JSON.stringify(body) });
    return { status: response.status, json: await response.json() };
}
function safeUser(user) {
    assert.ok(user._id && user.name && user.email && user.role && user.status);
    for (const field of credentialFields) assert.equal(Object.hasOwn(user, field), false, field);
    for (const key of Object.keys(user)) assert.ok(visible.has(key), key);
}
function urlOf(key) { return '/' + records[key]._id; }

test('foreign, inconsistent and unowned identities are indistinguishable from a missing account', async () => {
    const absent = await request('OwnerA', 'GET', '/' + id());
    assert.equal(absent.status, 404);
    for (const key of ['StaffB', 'OwnerB', 'Mismatch', 'Global', 'BranchCustomer']) {
        const res = await request('OwnerA', 'GET', urlOf(key));
        assert.deepEqual(res, absent);
    }
    assert.equal((await request('OwnerA','GET',urlOf('StaffB'),{branch:b1})).status, 403);
    assert.equal((await request('OwnerA','GET',urlOf('StaffB'),{tenant:tenantB})).status, 403);
});

test('cross-tenant update, status and delete leave the account and audit log untouched', async () => {
    const target = records.StaffB;
    const before = await User.collection.findOne({ _id: target._id });
    for (const [method, suffix, body] of [
        ['PATCH','/update',{name:'Change denied'}], ['PATCH','/status',{status:'Suspended'}], ['DELETE','',undefined],
    ]) {
        const res = await request('OwnerA',method,urlOf('StaffB') + suffix,{body,prefix:'/api/v1/users'});
        assert.equal(res.status,404);
    }
    assert.deepEqual(await User.collection.findOne({ _id: target._id }), before);
    assert.equal(await Audit.countDocuments({resourceId:target._id}),0);
});

test('owner may manage both owned branches tenant-wide; a concrete selection narrows the same verbs', async () => {
    for (const key of ['StaffA','Sibling','TenantCustomer','Legacy']) {
        const res = await request('OwnerA','GET',urlOf(key));
        assert.equal(res.status,200);
        safeUser(res.json.data);
    }
    for (const [method,suffix,body] of [
        ['GET','',undefined],['PATCH','/update',{name:'Denied name'}],
        ['PATCH','/status',{status:'Inactive'}],['DELETE','',undefined],
    ]) {
        assert.equal((await request('OwnerA',method,urlOf('Sibling')+suffix,{branch:a1,body})).status,404);
    }
    const edit = await request('OwnerA','PATCH',urlOf('Sibling')+'/update',{body:{name:'Sibling edited'}});
    assert.equal(edit.status,200); safeUser(edit.json.data);
    const status = await request('OwnerA','PATCH',urlOf('Sibling')+'/status',{body:{status:'Inactive'}});
    assert.equal(status.status,200); safeUser(status.json.data);
    const saved = await User.findById(records.Sibling._id);
    assert.equal(saved.name,'Sibling edited'); assert.equal(saved.status,'Inactive');
    const deletion = await request('OwnerA','DELETE',urlOf('DeleteA'));
    assert.equal(deletion.status,200); assert.equal(deletion.json.data,null);
    assert.equal(await User.exists({_id:records.DeleteA._id}),null);
    const event = await Audit.findOne({resourceId:records.DeleteA._id});
    assert.equal(String(event.branch),String(a2)); assert.equal(String(event.performedBy),String(records.OwnerA._id));
});

test('status authorization applies to both patch routes; managers cannot edit peers, customers or elevated roles', async () => {
    for (const suffix of ['/status','/update']) {
        assert.equal((await request('ManagerA','PATCH',urlOf('StaffA')+suffix,{body:{status:'Suspended'}})).status,403);
    }
    for (const key of ['Sibling','CustomerA','Regional','StaffB']) {
        assert.equal((await request('ManagerA','PATCH',urlOf(key)+'/update',{body:{name:'Denied'}})).status,404);
        assert.equal((await request('ManagerA','DELETE',urlOf(key))).status,404);
    }
    assert.equal((await request('ManagerA','PATCH',urlOf('StaffA')+'/update',{body:{role:'manager'}})).status,403);
    assert.equal((await request('CustomerA','PATCH',urlOf('StaffA')+'/status',{body:{status:'Inactive'}})).status,403);
    assert.equal((await request(null,'GET',urlOf('StaffA'))).status,401);
    assert.equal((await User.findById(records.StaffA._id)).status,'Active');
    const allowed = await request('Regional','PATCH',urlOf('Sibling')+'/update',{branch:a2,body:{name:'Authorized staff'}});
    assert.equal(allowed.status,200); safeUser(allowed.json.data);
});

test('tenant customer list, workforce list, search and detail return only allowed account fields', async () => {
    for (const [actor,resource,expected] of [
        ['OwnerA','?role=user',['CustomerA','TenantCustomer']],
        ['OwnerA','',['ManagerA','Regional']],
        ['ManagerA','',['Legacy','StaffA']],
    ]) {
        const res = await request(actor,'GET',resource);
        assert.equal(res.status,200); res.json.data.forEach(safeUser);
        assert.deepEqual(res.json.data.map(user=>user.name).sort(),expected.sort());
    }
    const search = await request('OwnerA','GET','/search?q=example.test');
    assert.equal(search.status,200); search.json.data.forEach(safeUser);
    assert.ok(search.json.data.some(user=>user._id===String(records.StaffA._id)));
    for (const key of ['StaffB','Mismatch','Global','BranchCustomer','ManagerB','OwnerB']) {
        assert.ok(!search.json.data.some(user=>user._id===String(records[key]._id)));
    }
    const customer = await request('OwnerA','GET',urlOf('CustomerA'));
    assert.equal(customer.status,200); safeUser(customer.json.data);
});

test('staff creation uses the verified tenant and branch and never serializes the new account credentials', async () => {
    const data = { name:'New Worker', email:'worker@example.test', password:'synthetic-fixture-password', role:'kitchen' };
    const denied = await request('OwnerA','POST','/staff',{body:{...data,branchId:String(b1)}});
    assert.equal(denied.status,403);
    assert.equal(await User.countDocuments({email:data.email}),0);
    // OwnerA has no User.restaurantId; ownership is established from Restaurant.owner.
    const approved = await request('OwnerA','POST','/staff',{body:{...data,branchId:String(a2)}});
    assert.equal(approved.status,201); safeUser(approved.json.data);
    assert.equal(approved.json.data.restaurantId,String(tenantA)); assert.equal(approved.json.data.branchId,String(a2));
    assert.equal(approved.json.data.verify_email,true);
    const profile = await Staff.findById(approved.json.data.staffProfileId);
    assert.equal(String(profile.userId),approved.json.data._id); assert.equal(String(profile.restaurantId),String(tenantA));
    assert.equal(String(profile.branchId),String(a2));
    assert.equal(await Audit.countDocuments({resourceId:approved.json.data._id,action:'CREATE_STAFF'}),1);
});

test('invalid or unapproved write fields cause no partial update', async () => {
    for (const body of [{status:'Unknown'}, {name:'Wrong',refresh_token:'test-only'}, {role:{unexpected:true}}]) {
        const res = await request('OwnerA','PATCH',urlOf('StaffA')+'/update',{body});
        assert.equal(res.status,400);
    }
    assert.equal((await User.findById(records.StaffA._id)).name,'StaffA');
});

test('a branchless tenant customer can be managed tenant-wide and audited against its restaurant', async () => {
    const target = urlOf('TenantCustomer') + '/status';
    const body = { status: 'Suspended' };
    assert.equal((await request('OwnerA', 'PATCH', target, { branch: a1, body })).status, 404);
    const result = await request('OwnerA', 'PATCH', target, { branch: 'all', body });
    assert.equal(result.status, 200);
    safeUser(result.json.data);
    assert.equal((await User.findById(records.TenantCustomer._id)).status, 'Suspended');
    const event = await Audit.findOne({ resourceId: records.TenantCustomer._id });
    assert.equal(String(event.restaurantId), String(tenantA));
    assert.equal(event.branch == null, true);
    assert.equal(String(event.performedBy), String(records.OwnerA._id));
});

test('unresolved restaurant and branch selections cannot redirect a management operation', async () => {
    const secondOwned = id();
    await Restaurant.collection.insertOne({
        _id: secondOwned, name: 'Another owned restaurant', slug: 'another', owner: records.OwnerB._id, isActive: true,
    });
    const change = { name: 'Wrong tenant selection' };
    const res = await request('OwnerB', 'PATCH', urlOf('StaffB') + '/update', { tenant: secondOwned, body: change });
    assert.equal(res.status, 404);
    assert.equal((await User.findById(records.StaffB._id)).name, 'StaffB');
    assert.equal(await Audit.countDocuments({ resourceId: records.StaffB._id }), 0);

    const malformed = await request('OwnerA', 'GET', urlOf('Sibling') + '?branchId=all&branchId=all');
    assert.equal(malformed.status, 400);
    const conflicting = await request('Regional', 'GET', '?branchId=' + a1, { branch: 'all' });
    assert.equal(conflicting.status, 400);
});

test('an audit write failure rolls back account, profile and account-management changes', async t => {
    t.mock.method(Audit, 'create', async () => { throw new AppError('Synthetic audit failure', 503); });
    const before = await User.collection.findOne({ _id: records.StaffA._id });
    const target = urlOf('StaffA');
    const email = 'rollback@example.test';
    const profileCount = await Staff.countDocuments();
    for (const [method, resource, body] of [
        ['PATCH', target + '/update', { name: 'Rolled back' }],
        ['DELETE', target, undefined],
        ['POST', '/staff', { name: 'Rollback Staff', email, password: 'fixture-password', role: 'waiter' }],
    ]) {
        const res = await request('OwnerA', method, resource, { branch: a1, body });
        assert.equal(res.status, 503);
    }
    assert.deepEqual(await User.collection.findOne({ _id: records.StaffA._id }), before);
    assert.equal(await User.countDocuments({ email }), 0);
    assert.equal(await Staff.countDocuments(), profileCount);
});

test('all stored account roles receive the credential-safe detail projection; list and search honor a selected branch', async () => {
    const roles = ['kitchen', 'chef', 'delivery', 'waiter', 'cleaner', 'security', 'other', 'cashier'];
    const workers = roles.map(role => fixture('Projection-' + role, role, tenantA, a1));
    await User.collection.insertMany(workers);
    for (const key of ['OwnerA', 'ManagerA', 'CustomerA', ...workers.map(worker => worker.name)]) {
        const result = await request('OwnerA', 'GET', urlOf(key));
        assert.equal(result.status, 200);
        assert.equal(result.json.data.role, records[key].role);
        safeUser(result.json.data);
    }
    const customers = await request('OwnerA', 'GET', '?role=user', { branch: a1 });
    assert.equal(customers.status, 200);
    assert.deepEqual(customers.json.data.map(user => user._id), [String(records.CustomerA._id)]);
    const search = await request('OwnerA', 'GET', '/search?q=example.test', { branch: a2 });
    assert.equal(search.status, 200);
    assert.ok(search.json.data.some(user => user._id === String(records.Sibling._id)));
    assert.ok(search.json.data.every(user => user.branchId === String(a2)));
    search.json.data.forEach(safeUser);
});
