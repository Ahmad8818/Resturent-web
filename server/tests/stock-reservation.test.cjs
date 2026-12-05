const { test } = require('node:test');
const assert = require('node:assert/strict');
process.env.STRIPE_SECRET_KEY='sk_test_unused_offline';
const { id, tenantApi } = require('./helpers/tenant-api.cjs');
const Order = require('../src/modules/order/order.model').default;
const Product = require('../src/modules/product/product.model').default;
const Recipe = require('../src/modules/recipe/recipe.model').default;
const Inventory = require('../src/modules/inventory/inventory.model').default;
const Ledger = require('../src/modules/inventory/inventoryLog.model').default;
const Hold = require('../src/modules/stock/stockReservation.model').default;
const { StockService } = require('../src/modules/stock/stock.service');
const { runTransactionWithRetry: transaction } = require('../src/utils/transaction');
const routes = require('../src/modules/order/order.routes').default();
const { a,b,a1,a2,b1,identities,request,seed } = tenantApi({'/orders':routes});
const product=id(), ingredients=[id(),id()];
let order;
const base={orderType:'takeaway',items:[{menuItem:product,name:'Dish',image:'fixture.png',quantity:1,price:50}],
    paymentMethod:'BANK',subTotal:50,totalAmount:50,tax:0,deliveryFee:0};
seed(async()=>{
    process.env.DEFAULT_BRANCH_ID=String(b1);
    await Product.collection.insertOne({_id:product,restaurantId:a,branchId:a1,name:'Dish',price:50,isAvailable:true,maxAvailable:10});
    await Inventory.create(ingredients.map((_id,i)=>({_id,restaurantId:a,branchId:a1,name:'Ingredient'+i,
        sku:'ITEM'+i,unit:'piece',quantity:10,costPerUnit:2,isActive:true})));
    await Recipe.create({restaurantId:a,branchId:a1,productId:product,
        ingredients:ingredients.map(inventoryItemId=>({inventoryItemId,quantityRequired:2,isOptional:false}))});
    order=await Order.create({...base,restaurantId:a,branchId:a1,orderCode:'LOCAL-1',user:identities.customer});
});
test('reservation counters, claims, prices and FIFO movements are transactional and repeatable',async t=>{
    for(const failAt of [1,2]){
        let calls=0;
        const original=Inventory.updateOne.bind(Inventory);
        const fault=t.mock.method(Inventory,'updateOne',async(...args)=>{
            const result=await original(...args);
            if(++calls===failAt)throw Error('Injected inventory failure');
            return result;
        });
        await assert.rejects(StockService.reserveStock(order),/Injected/);
        fault.mock.restore();
        assert.deepEqual((await Inventory.find({}).lean()).map(r=>r.reservedQuantity),[0,0]);
        assert.equal(await Hold.countDocuments({orderId:order._id}),0);
    }
    await assert.rejects(transaction(async session=>{
        await StockService.reserveStock(order,session);
        throw Error('Before commit');
    }),/Before commit/);
    assert.equal(await Hold.countDocuments({orderId:order._id}),0);
    await Promise.all([StockService.reserveStock(order),StockService.reserveStock(order)]);
    assert.equal(await Hold.countDocuments({orderId:order._id}),1);
    assert.deepEqual((await Inventory.find({}).lean()).map(r=>r.availableQuantity),[8,8]);
    await Recipe.updateOne({productId:product},{'ingredients.0.quantityRequired':3});
    const path='/api/orders/'+order._id+'/verify-bank', body={isApproved:true};
    assert.equal((await request('owner','PATCH',path,{body})).status,400);
    assert.equal((await request('foreignOwner','PATCH',path,{branch:b1,body})).status,404);
    for(let i=0;i<2;i++)assert.equal((await request('owner','PATCH',path,{branch:a1,body})).status,200);
    assert.deepEqual((await Inventory.find({}).lean()).map(r=>[r.quantity,r.reservedQuantity,r.availableQuantity]),[[8,0,8],[8,0,8]]);
    assert.equal((await Order.findById(order._id)).totalCost,8);
    assert.equal(await Ledger.countDocuments({referenceId:order._id,type:'CONSUME'}),2);
});
test('HTTP maintenance cancels only eligible orders inside the verified selection',async()=>{
    const orders=await Order.create([[a,a1],[a,a2],[b,b1]].map(([restaurantId,branchId],i)=>({
        ...base,restaurantId,branchId,orderCode:'EXPIRE-'+i,expiresAt:new Date(0)})));
    const run=branch=>request('owner','POST','/api/orders/cleanup-expired',{branch,body:{}});
    assert.equal((await run(a1)).json.data.cancelledCount,1);
    assert.equal((await run(undefined)).json.data.cancelledCount,1);
    assert.equal((await run(undefined)).json.data.cancelledCount,0);
    assert.equal((await Order.findById(orders[2]._id)).orderStatus,'CREATED');
    assert.equal((await Order.findById(order._id)).paymentStatus,'paid');
});

test('cash order completes through the staff workflow and consumes the recipe once', async () => {
    const before = await Inventory.find({ _id: { $in: ingredients } }).sort('_id').lean();
    const created = await request('customer', 'POST', '/api/orders', { branch: a1, body: {
        items: [{ menuItemId: String(product), quantity: 1 }], orderType: 'takeaway', paymentMethod: 'COD',
    } });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const { orderCode } = created.json.data;
    const saved = await Order.findOne({ orderCode });
    const statuses = ['CONFIRMED', 'PREPARING', 'READY', 'PICKED_UP', 'COMPLETED'];
    for (const orderStatus of statuses) {
        const result = await request('owner', 'PATCH', `/api/orders/${orderCode}/status`, { branch: a1, body: { orderStatus } });
        assert.equal(result.status, 200, JSON.stringify(result.json));
    }
    const receipt = await request('customer', 'GET', `/api/orders/${orderCode}`, { branch: a1 });
    assert.equal(receipt.json.data.orderStatus, 'COMPLETED');
    assert.equal(receipt.json.data.paymentStatus, 'paid');
    const after = await Inventory.find({ _id: { $in: ingredients } }).sort('_id').lean();
    assert.deepEqual(after.map((item, index) => before[index].quantity - item.quantity), [3, 2]);
    assert.equal(await Ledger.countDocuments({ referenceId: saved._id, type: 'CONSUME' }), 2);
});
