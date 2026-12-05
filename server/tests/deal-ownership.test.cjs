const { test } = require('node:test');
const assert = require('node:assert/strict');
const { id, tenantApi } = require('./helpers/tenant-api.cjs');
const Deal = require('../src/modules/deal/deal.model').default;
const Order = require('../src/modules/order/order.model').default;
const Product = require('../src/modules/product/product.model').default;
const User = require('../src/models/User').default;
const routes = require('../src/modules/deal/deal.routes').default;
const { a, b, a1, a2, b1, identities, request, seed } = tenantApi({ '/deals': routes });
const shared = id(), foreign = id(), localProduct = id(), foreignProduct = id();
const base = { name: 'Dinner', description: 'Evening offer', sellingPrice: 20, type: 'FIXED', discountValue: 2 };
const path = '/api/v1/deals';
seed(async () => {
    process.env.DEFAULT_RESTAURANT_ID = String(b);
    const permissions = ['deal.view','deal.view_profit','deal.create','deal.update','deal.activate','deal.delete'];
    await User.updateOne({ _id: identities.manager }, { permissions });
    await User.updateOne({ _id: identities.worker }, { permissions: ['deal.view'] });
    await Product.collection.insertMany([[localProduct,a,a1],[foreignProduct,b,b1]].map(([_id,restaurantId,branchId]) =>
        ({ _id, restaurantId, branchId, name: String(_id), price: 12, costPrice: 4, isAvailable: true })));
    await Deal.collection.insertMany([[shared,a,[a1,a2]],[foreign,b,[b1]]].map(([_id,restaurantId,branchIds]) =>
        ({ ...base, _id, restaurantId, branchIds, status: 'ACTIVE', isDeleted: false,
            costPrice: 5, profitAmount: 15, totalProfit: 987654, items: [localProduct,foreignProduct].map(productId => ({ productId, quantity: 1 })) })));
    await Order.collection.insertOne({ _id: id(), orderCode: 'SALE-A2', restaurantId: a, branchId: a2, paymentStatus: 'paid',
        items: [{ dealId: shared, price: 20, quantity: 2, dealUnitCost: 5 }, { dealId: shared, price: 20, quantity: 1 }] });
});
test('deal CRUD uses the persisted tenant, every advertised write branch, and verified product ownership', async () => {
    const original = await Deal.collection.findOne({ _id: foreign });
    for (const [method, suffix, body] of [['GET',''], ['GET','/profit'], ['PATCH','',{name:'Other'}],
        ['PATCH','/status',{status:'INACTIVE'}], ['DELETE','']]) {
        assert.equal((await request('owner', method, path+'/'+foreign+suffix, {body})).status, 404);
    }
    assert.deepEqual(await Deal.collection.findOne({ _id: foreign }), original);
    assert.equal((await request('manager','GET',path+'/'+shared)).status, 200);
    assert.equal((await request('manager','PATCH',path+'/'+shared,{body:{branchIds:[a1]}})).status, 404);
    for (const [body, status] of [[{branchIds:[a1,b1]},403], [{branchIds:[a1],items:[{productId:foreignProduct,quantity:1}]},400]]) {
        assert.equal((await request('owner','POST',path,{body:{...base,...body}})).status, status);
    }
    const result = await request('owner','POST',path,{body:{...base,branchIds:[a1,a2]}});
    assert.equal(result.status, 201);
    assert.equal(result.json.data.restaurantId, String(a));
    const target = path+'/'+result.json.data._id;
    assert.equal((await request('owner','PATCH',target,{body:{branchIds:[b1]}})).status, 403);
    assert.equal((await request('owner','PATCH',target+'/status',{body:{status:'INACTIVE'}})).status, 200);
    assert.equal((await request('owner','DELETE',target)).status, 200);
});
test('reader projections and paid deal sales follow the actual selected branches', async () => {
    const list = await request('worker','GET',path);
    assert.equal(list.status, 200);
    assert.equal(list.json.data.total, 1);
    const row = list.json.data.items[0];
    for (const field of ['totalProfit','profitAmount','costPrice','profitPercentage','totalCost']) assert.ok(!(field in row));
    assert.deepEqual(row.branchIds,[String(a1)]);
    assert.deepEqual(row.items.map(i=>i.productId._id),[String(localProduct)]);
    assert.ok(!('costPrice' in row.items[0].productId));
    assert.equal((await request('worker','GET',path+'/analytics')).status,403);
    const local = await request('manager','GET',path+'/analytics');
    assert.equal(local.json.data.overall.totalRevenue,0);
    assert.equal(local.json.data.branchPerformance.length,1);
    const consolidated = (await request('owner','GET',path+'/analytics')).json.data;
    assert.equal(consolidated.overall.totalRevenue,60);
    assert.equal(consolidated.overall.totalOrders,1);
    assert.equal(consolidated.overall.totalProfit,null);
    assert.equal(consolidated.overall.uncostedUnits,1);
    assert.equal(consolidated.branchPerformance.find(v=>v.branchId===String(a2)).totalRevenue,60);
    const fresh = new Order({items:[{menuItem:localProduct,dealUnitCost:8}]});
    assert.ok(!('dealUnitCost' in JSON.parse(JSON.stringify(fresh)).items[0]));
    assert.ok(!('dealUnitCost' in (await Order.findOne({orderCode:'SALE-A2'}).lean()).items[0]));
});
