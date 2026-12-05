const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { z } = require('zod');
const { tenantApi, id } = require('./helpers/tenant-api.cjs');
process.env.STRIPE_SECRET_KEY = 'synthetic-sdk-constructor-only';
const publicRoutes = require('../src/routes/publicRoutes').default;
const menuRoutes = require('../src/modules/product/product.routes').default;
const Menu = require('../src/modules/product/product.model').default;
const Category = require('../src/models/Category').default;
const Deal = require('../src/modules/deal/deal.model').default;
const { validateReq, ValidationSource } = require('../src/middleware/validateReq');
const parser = express.Router();
parser.get('/', validateReq(z.object({ limit: z.coerce.number().int().default(4) }), ValidationSource.QUERY),
    (req, res) => res.json(req.query));
const { a, b, a1, a2, b1, seed, request } = tenantApi({ '/public': publicRoutes, '/menu': menuRoutes, '/parsed': parser });
const ca = id(), cb = id(), product = id(), mismatch = id();
seed(async () => {
    await Category.collection.insertMany([{ _id: ca, name: 'A menu', restaurantId: a, branchId: a1, isActive: true },
        { _id: cb, name: 'Private B menu', restaurantId: b, branchId: b1, isActive: true }]);
    await Menu.collection.insertMany([[product, a, a1, ca, 10], [mismatch, a, a1, cb, 20],
        [id(), a, a2, ca, 10], [id(), b, b1, cb, 10]].map(([_id, restaurantId, branchId, category, price]) => ({
        _id, name: 'Pasta', price, category, restaurantId, branchId, image: { url: 'fixture', public_id: 'provider-id' },
        isAvailable: true, maxAvailable: 5, featured: true, isVegetarian: true, costPrice: 3,
    })));
    await Deal.collection.insertOne({ _id: id(), name: 'Offer', status: 'ACTIVE', isDeleted: false, restaurantId: a,
        branchIds: [a1], items: [{ productId: product, quantity: 1 }], sellingPrice: 8, costPrice: 3, totalProfit: 100 });
});
test('slug-only discovery stays in its tenant and contradictory branch or tenant selections fail closed', async () => {
    const res = await request(null, 'GET', '/api/public/categories?restaurantSlug=tenant-0');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.data.categories.map(row => row._id), [String(ca)]);
    assert.equal((await request(null, 'GET', '/api/public/categories')).status, 400);
    for (const path of ['/api/public/menu', '/api/v1/menu', '/api/public/branches']) {
        assert.equal((await request(null, 'GET', path + '?restaurantSlug=tenant-0', { branch: b1 })).status, 404);
        assert.equal((await request(null, 'GET', path, { branch: a1, tenant: b })).status, 400);
    }
});
test('sale-facing projections, authorized admin costs and filters work on both menu aliases', async () => {
    for (const prefix of ['/api/public/menu','/api/v1/menu']) {
        const res = await request(null, 'GET', prefix + '?price%5Blte%5D=11&isVegetarian=true&fields=costPrice', { branch: a1 });
        assert.equal(res.status, 200);
        assert.equal(res.json.data.total, 1);
        assert.deepEqual(res.json.data.items.map(row => row._id), [String(product)]);
        for (const suffix of ['', '/featured', '/deals', '/' + product]) {
            const data = await request(null, 'GET', prefix + suffix, { branch: a1 });
            assert.equal(data.status, 200);
            const body = JSON.stringify(data.json);
            for (const field of ['costPrice','totalProfit','provider-id','Private B menu']) assert.ok(!body.includes(field), field);
            if (suffix === '/deals') assert.equal(data.json.data.items.length, 1);
        }
        const dangling = await request(null, 'GET', prefix + '/' + mismatch, { branch: a1 });
        assert.equal(dangling.json.data.category, null);
    }
    const own = await request('owner', 'GET', '/api/menu/' + product, { branch: a1 });
    assert.equal(own.json.data.costPrice, 3);
    const customer = await request('customer', 'GET', '/api/menu/' + product, { branch: a1 });
    assert.equal(customer.json.data.costPrice, undefined);
});
test('Express 5 downstream handlers receive parsed numeric defaults and stripped unknown keys', async () => {
    assert.deepEqual((await request(null,'GET','/api/parsed?unused=x')).json, { limit: 4 });
    assert.deepEqual((await request(null,'GET','/api/parsed?limit=7')).json, { limit: 7 });
    assert.equal((await request(null,'GET','/api/parsed?limit=nonnumeric')).status, 400);
});
