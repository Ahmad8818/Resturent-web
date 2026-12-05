const { test } = require('node:test');
const assert = require('node:assert/strict');
const { tenantApi, id } = require('./helpers/tenant-api.cjs');
const Item = require('../src/modules/inventory/inventory.model').default;
const Waste = require('../src/models/WasteLog').default;
const Ledger = require('../src/modules/inventory/inventoryLog.model').default;
const { InventoryService: service } = require('../src/modules/inventory/inventory.service');
const { ProductService } = require('../src/modules/product/product.service');
const inventory = require('../src/modules/inventory/inventory.routes').default;
const f = tenantApi({ '/inventory': inventory });
const full=id(), empty=id(), stale=id(), held=id(), zero=id(), obsolete=id();
let item;
f.seed(async()=>{
    item=await Item.create({ name:'Test flour', sku:'sample-stock', unit:'g',restaurantId:f.a,branchId:f.a1,
        stockBatches:[[full,7,'ACTIVE'],[empty,0,'DEPLETED'],[stale,0,'EXPIRED']].map(([_id,remainingQty,status])=>
            ({_id,quantity:remainingQty,remainingQty,costPrice:3,status})) });
    await Item.create({ name:'Held', sku:'sample-held', unit:'g',restaurantId:f.a,branchId:f.a1,reservedQuantity:3,
        stockBatches:[{_id:held,quantity:7,remainingQty:7,costPrice:4,status:'ACTIVE',expiryDate:new Date(0)},
            {_id:zero,quantity:1,remainingQty:0,costPrice:4,status:'ACTIVE',expiryDate:new Date(0)},
            {_id:obsolete,quantity:1,remainingQty:1,costPrice:3,status:'ACTIVE',expiryDate:new Date(0)}] });
});
test('global inventory SKU uniqueness applies to creates and updates across two tenant branches', async t => {
    t.mock.method(ProductService, 'recalculateAvailabilityForIngredient', async () => {});
    const add = (actor, branch, sku, name) => f.request(actor, 'POST', '/api/inventory', {
        branch, body: { sku, name, unit: 'piece', quantity: 3 },
    });
    const sku = 'SHARED-FIXTURE-SKU';
    const [a, b] = await Promise.all([
        add('owner', f.a1, sku, 'First tenant item'),
        add('foreignOwner', f.b1, sku, 'Second tenant item'),
    ]);
    assert.deepEqual([a.status, b.status].sort(), [201, 400]);
    const [actor, branch, tenant] = a.status === 201 ? ['foreignOwner', f.b1, f.b] : ['owner', f.a1, f.a];
    const winner = a.status === 201 ? a.json.data : b.json.data;
    const duplicate = a.status === 201 ? b : a;
    assert.equal(duplicate.json.data, null);
    assert.ok(!JSON.stringify(duplicate.json).includes(winner._id));
    assert.equal(await Item.countDocuments({sku}), 1);
    const own = await add(actor, branch, 'OTHER-FIXTURE-SKU', 'Own item');
    assert.equal(own.status, 201);
    assert.equal(own.json.data.restaurantId, String(tenant));
    const edit = await f.request(actor, 'PATCH', '/api/inventory/' + own.json.data._id, {
        branch, body: { sku, name: 'Partial update must roll back' },
    });
    assert.equal(edit.status, 400);
    const unchanged = await Item.findById(own.json.data._id).lean();
    assert.deepEqual([unchanged.name, unchanged.sku], ['Own item', 'OTHER-FIXTURE-SKU']);
    assert.equal((await Item.findById(winner._id)).sku, sku);
});
test('same-element guards preserve siblings, totals and ledger cost on retry',async t=>{
    t.mock.method(ProductService,'recalculateAvailabilityForIngredient',async()=>{});
    const patch=(batch,op,branch=f.a1)=>f.request('owner','PATCH','/api/inventory/batch/'+batch+'/'+op,{branch,body:{}});
    assert.equal((await patch(full,'delete')).status,400);
    assert.equal((await patch(stale,'expire')).status,404);
    assert.equal((await patch(full,'expire',f.a2)).status,404);
    assert.equal((await patch(empty,'delete')).status,200);
    assert.equal((await patch(empty,'delete')).status,400);
    assert.equal((await patch(full,'expire')).status,200);
    assert.equal((await patch(full,'expire')).status,404);
    const end=await Item.findById(item._id);
    assert.equal(end.quantity,0);
    assert.equal(end.availableQuantity,0);
    assert.equal(end.stockBatches.find(b=>b._id.equals(full)).status,'EXPIRED');
    assert.equal(await Waste.countDocuments({batchId:full}),1);
    assert.equal((await Waste.findOne({batchId:full})).costLoss,21);
    assert.equal((await Ledger.findOne({batchId:full})).quantity,-7);
});
test('cron commits zero-stock expiry and leaves protected quantities for reconciliation',async t=>{
    t.mock.method(ProductService,'recalculateAvailabilityForIngredient',async()=>{});
    const r=await service.markExpiredBatches();
    assert.deepEqual(r,{expiredItems:1,expiredBatches:2});
    assert.deepEqual(await service.markExpiredBatches(),{expiredItems:0,expiredBatches:0});
    const end=await Item.findOne({'stockBatches._id':held});
    assert.equal(end.stockBatches.find(b=>b._id.equals(held)).remainingQty,7);
    assert.equal(end.stockBatches.find(b=>b._id.equals(zero)).status,'EXPIRED');
    assert.equal(end.availableQuantity,end.quantity-end.reservedQuantity);
    assert.equal(await Ledger.countDocuments({batchId:obsolete}),1);
    assert.equal(await Waste.countDocuments({batchId:zero}),0);
});
