const {test}=require('node:test');
const assert=require('node:assert/strict');
const {tenantApi,id}=require('./helpers/tenant-api.cjs');
const f=tenantApi({'/reports':require('../src/modules/reports/reports.routes').default});
const Item=require('../src/modules/inventory/inventory.model').default;
const Waste=require('../src/models/WasteLog').default;
const Order=require('../src/modules/order/order.model').default;
const Export=require('../src/modules/reports/export.model').default;
const low=id(), foreign=id(), exp=id(), corrupt=id();
f.seed(async()=>{
    await Item.collection.insertMany([[low,f.a,f.a1,3],[id(),f.a,f.a1,6],[foreign,f.b,f.b1,1]].map(([_id,restaurantId,branchId,availableQuantity])=>
        ({_id,restaurantId,branchId,availableQuantity,quantity:20,minThreshold:3,isActive:true,sku:String(_id),name:String(_id)})));
    await Waste.collection.insertMany([[low,f.identities.worker],[foreign,f.identities.foreign]].map(([inventoryItem,reportedBy])=>
        ({inventoryItem,reportedBy,branchId:f.a1,reason:'EXPIRED',costLoss:6,quantity:2,timestamp:new Date()})));
    await Order.collection.insertMany([[f.a,f.a1,f.identities.worker,20],[f.a,f.a1,f.identities.foreign,8],
        [f.b,f.a1,f.identities.worker,300],[f.b,f.b1,f.identities.foreign,100]].map(([restaurantId,branchId,createdBy,totalAmount])=>
        ({restaurantId,branchId,createdBy,totalAmount,orderCode:String(id()),items:[],createdAt:new Date(),orderStatus:'COMPLETED',paymentStatus:'paid',paymentMethod:'COD'})));
    await Export.collection.insertMany([[exp,f.a,f.a2],[corrupt,f.a,f.b1],[id(),f.b,f.b1]].map(([_id,restaurantId,branchId])=>
        ({_id,restaurantId,branchId,status:'pending',reportType:'sales'})));
});
test('employee, waste and par reports use the actual references and quantities',async()=>{
    const get=async path=>(await f.request('manager','GET','/api/reports/'+path)).json.data;
    const employees=await get('employee-financial');
    assert.equal(employees.find(r=>r.employee?.name==='worker').totalSales,20);
    assert.equal(employees.find(r=>r.employee===null).totalSales,8);
    assert.ok(!JSON.stringify(employees).includes('foreign@example.test'));
    const performance=await get('employee-performance');
    assert.equal(performance.find(r=>r.name==='worker').totalRevenue,20);
    assert.deepEqual((await get('par-levels')).map(r=>r._id),[String(low)]);
    const waste=await get('waste-report');
    assert.equal(waste.length,2);
    assert.ok(waste.some(r=>r.reportedBy?.name==='worker' && r.inventoryItem?._id===String(low)));
    assert.ok(waste.some(r=>r.reportedBy===null && r.inventoryItem===null));
});
test('CSV exports enforce branch and role scope, and preserve earlier export history',async()=>{
    const before=await Export.countDocuments();
    const path='/api/v1/reports/export';
    const body={reportType:'sales'};
    for(const [actor,branch,total] of [['owner',f.a1,28],['foreignOwner',f.b1,100]]) {
        const result=await f.request(actor,'POST',path,{branch,body});
        assert.equal(result.status,200);
        assert.match(result.headers.get('content-disposition'),/sales\.csv/);
        assert.ok(result.text.includes(`,"${total}",`));
    }
    assert.equal((await f.request('manager','POST',path,{branch:f.a1,body:{reportType:'void-refund'}})).status,403);
    assert.equal((await f.request('manager','POST',path+'?fromDate=invalid',{branch:f.a1,body})).status,400);
    assert.equal(await Export.countDocuments(),before);
    assert.equal((await f.request('manager','GET','/api/reports/export/'+exp)).status,404);
    assert.equal((await f.request('owner','GET','/api/reports/export/'+corrupt)).status,404);
    assert.deepEqual((await f.request('owner','GET','/api/reports/export')).json.data.map(r=>r._id),[String(exp)]);
});
