const { test }=require('node:test');
const assert=require('node:assert/strict');
const { tenantApi,id }=require('./helpers/tenant-api.cjs');
const f=tenantApi({
    '/stock':require('../src/modules/stock/stock.routes').default,
    '/settings':require('../src/modules/settings/settings.routes').default,
    '/managers':require('../src/modules/leave/manager/manager.routes').default,
});
const Log=require('../src/modules/stock/stockLog.model').default;
const Hold=require('../src/modules/stock/stockReservation.model').default;
const Item=require('../src/modules/inventory/inventory.model').default;
const Settings=require('../src/modules/settings/settings.model').default;
const Audit=require('../src/models/AuditLog').default;
const User=require('../src/models/User').default;
const foreignItem=id(), localItem=id();
f.seed(async()=>{
    await Item.collection.insertOne({_id:foreignItem,restaurantId:f.b,branchId:f.b1,name:'Foreign stock',sku:'fixture'});
    await Item.collection.insertOne({_id:localItem,restaurantId:f.a,branchId:f.a1,name:'Local stock',sku:'local'});
    for(const branchId of [f.a1,f.a2,f.b1]){
        await Log.collection.insertOne({branchId,itemId:foreignItem,type:'IN',source:'PURCHASE',createdBy:f.identities.foreign});
        await Hold.collection.insertOne({branchId,orderId:id(),items:[{inventoryItemId:foreignItem,quantity:1},{inventoryItemId:localItem,quantity:1}]});
    }
});
test('branch-owned stock remains visible and foreign references are withheld',async()=>{
    for(const [actor,branch,n] of [['manager',f.a1,1],['owner','all',2]]) {
        const logs=await f.request(actor,'GET','/api/stock/logs',{branch});
        assert.equal(logs.status,200);
        assert.equal(logs.json.data.length,n);
        assert.ok(logs.json.data.every(r=>!r.itemId && !r.createdBy));
        const holds=await f.request(actor,'GET','/api/v1/stock/reservations',{branch});
        assert.equal(holds.status,200);
        assert.equal(holds.json.data.length,n);
        assert.ok(holds.json.data.every(r=>!r.orderId && !r.items[0].inventoryItemId), JSON.stringify(holds.json.data));
        for(const row of holds.json.data) assert.equal(row.items[1].inventoryItemId?.name,row.branchId===String(f.a1)?'Local stock':undefined);
    }
});
test('tenant-level settings persist in both views and rollback on audit failure',async t=>{
    const path='/api/settings';
    const patch=taxRate=>f.request('owner','PATCH',path,{branch:f.a1,body:{taxRate}});
    assert.equal((await patch(6)).status,200);
    assert.equal((await f.request('manager','GET',path)).json.data.taxRate,6);
    assert.equal((await f.request('owner','GET',path,{branch:'all'})).json.data.taxRate,6);
    assert.equal((await f.request('foreignOwner','GET',path)).json.data.taxRate,0);
    const audit=await Audit.findOne({action:'UPDATE_SETTINGS'});
    assert.ok(audit.restaurantId.equals(f.a) && audit.performedBy.equals(f.identities.owner));
    assert.equal(audit.branch,undefined);
    t.mock.method(Audit,'create',async()=>{throw Error('Synthetic audit failure');});
    assert.equal((await patch(9)).status,500);
    assert.equal((await Settings.findById(audit.resourceId)).taxRate,6);
});
test('manager permission changes persist, revoke and audit atomically',async t=>{
    const path='/api/managers/'+f.identities.manager;
    const perms=(actor,permissions)=>f.request(actor,'PATCH',path+'/permissions',{body:{permissions}});
    assert.equal((await f.request('manager','GET','/api/managers')).status,403);
    assert.equal((await perms('owner',['staff.view'])).status,200);
    assert.equal((await f.request('manager','GET','/api/managers')).status,200);
    assert.equal((await perms('owner',[])).status,200);
    assert.equal((await f.request('manager','GET','/api/managers')).status,403);
    assert.equal((await perms('foreignOwner',['staff.view'])).status,404);
    assert.equal((await f.request('worker','PATCH',path,{body:{status:'Inactive'}})).status,403);
    assert.equal((await f.request('manager','PATCH',path,{body:{phone:'123456789'}})).status,200);
    assert.equal(await Audit.countDocuments({action:'MANAGER_PERMISSIONS_UPDATED',resourceId:f.identities.manager}),2);
    t.mock.method(Audit,'create',async()=>{throw Error('Synthetic audit failure');});
    assert.equal((await perms('owner',['staff.view'])).status,500);
    assert.deepEqual((await User.findById(f.identities.manager).lean()).permissions,[]);
});
