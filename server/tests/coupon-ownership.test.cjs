const { test } = require('node:test');
const assert = require('node:assert/strict');
const { id, tenantApi } = require('./helpers/tenant-api.cjs');
const Coupon = require('../src/modules/coupon/coupon.model').default;
const Category = require('../src/models/Category').default;
const routes = require('../src/modules/coupon/coupon.routes').default;
const { a, b, a1, a2, b1, identities, request, seed } = tenantApi({ '/coupons': routes });
const ids = {};
const base = { discountType: 'FIXED_AMOUNT', discountValue: 5, startDate: new Date(Date.now() - 100000),
    endDate: new Date(Date.now() + 86400000), isActive: true, applicableOrderTypes: [], usedCount: 0 };
seed(async () => {
    const scopes = [['OWN', a, a1], ['SIBLING', a, a2], ['SHARED', a, null], ['FOREIGN', b, b1],
        ['BRANCHLEGACY', null, a1], ['AMBIGUOUS', null, null], ['CONFLICT', b, a1]];
    await Coupon.collection.insertMany(scopes.map(([code, restaurantId, branchId]) => {
        const _id = ids[code] = id();
        return { ...base, code, _id, restaurantId, branchId, createdBy: identities.owner };
    }));
});
test('coupon pages, counts, details and final mutations enforce verified scope', async () => {
    for (const [actor, expected] of [['owner', ['OWN','SIBLING','SHARED','BRANCHLEGACY']],
        ['manager', ['OWN','SHARED','BRANCHLEGACY']]]) {
        const list = await request(actor, 'GET', '/api/coupons');
        assert.equal(list.status, 200);
        assert.equal(list.json.pagination.total, expected.length);
        assert.deepEqual(list.json.data.map(doc => doc.code).sort(), expected.sort());
    }
    for (const code of ['SIBLING', 'FOREIGN', 'CONFLICT', 'AMBIGUOUS']) {
        const path = '/api/v1/coupons/' + ids[code];
        const before = await Coupon.collection.findOne({ _id: ids[code] });
        for (const [method, body] of [['GET'], ['PATCH', { discountValue: 10 }], ['DELETE']]) {
            assert.equal((await request('manager', method, path, { body })).status, 404);
        }
        assert.deepEqual(await Coupon.collection.findOne({ _id: ids[code] }), before);
    }
    assert.equal((await request('manager', 'PATCH', '/api/coupons/' + ids.SHARED, { body: { isActive: false } })).status, 404);
    assert.equal((await request('owner', 'PATCH', '/api/coupons/' + ids.SHARED, { body: { description: 'New' } })).status, 200);
});
test('customer validation and sale-facing list require one active storefront branch', async () => {
    const offers = await request(null, 'GET', '/api/coupons/active', { branch: a1 });
    assert.equal(offers.status, 200);
    assert.deepEqual(offers.json.data.map(item => item.code).sort(), ['BRANCHLEGACY','OWN','SHARED']);
    assert.ok(offers.json.data.every(item => !Object.hasOwn(item, 'createdBy')));
    assert.equal((await request(null, 'GET', '/api/coupons/active')).status, 400);
    assert.equal((await request(null, 'GET', '/api/coupons/active', { branch: a1, tenant: b })).status, 400);
    for (const [code, status] of [['SHARED', 200], ['FOREIGN', 400], ['AMBIGUOUS', 400]]) {
        const res = await request(null, 'POST', '/api/v1/coupons/validate', { branch: a1, body: { code, orderType: 'online', subTotal: 20 } });
        assert.equal(res.status, status);
        if (status === 200) assert.equal(res.json.data.finalAmount, 15);
    }
});
test('new coupons derive ownership and reject foreign category references and protected update fields', async () => {
    const foreignCategory = id();
    await Category.collection.insertOne({ _id: foreignCategory, restaurantId: b, branchId: b1, name: 'Foreign' });
    const body = { code: 'CREATED', discountType: base.discountType, discountValue: 1,
        startDate: base.startDate, endDate: base.endDate };
    const bad = await request('manager', 'POST', '/api/coupons', { body: { ...body, applicableCategories: [foreignCategory] } });
    assert.equal(bad.status, 400);
    assert.equal(await Coupon.exists({ code: body.code }), null);
    const good = await request('manager', 'POST', '/api/coupons', { body });
    assert.equal(good.status, 201);
    assert.equal(good.json.data.restaurantId, String(a));
    assert.equal(good.json.data.branchId, String(a1));
    const target = '/api/coupons/' + good.json.data._id;
    assert.equal((await request('manager', 'PATCH', target, { body: { usedCount: 99 } })).status, 400);
    assert.equal((await request('manager', 'DELETE', target)).status, 200);
    assert.equal(await Coupon.exists({ code: body.code }), null);
});
