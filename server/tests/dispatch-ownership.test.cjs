const {test}=require('node:test');
const assert=require('node:assert/strict');
process.env.STRIPE_SECRET_KEY='sk_test_offline';
const {id,tenantApi}=require('./helpers/tenant-api.cjs');
const Order=require('../src/modules/order/order.model').default;
const User=require('../src/models/User').default;
const Tracking=require('../src/modules/delivery/delivery.model').default;
const events=require('../src/websocket/socketEvents').default;
const {a,b,a1,a2,b1,identities,request,seed}=tenantApi({
    '/orders':require('../src/modules/order/order.routes').default(),'/delivery':require('../src/modules/delivery/delivery.routes').default,
});
const first=id(),second=id(),other=id(),foreign=id(),online=id();
seed(async()=>{
    await Order.create([[first,a,a1],[second,a,a1],[other,a,a2],[foreign,b,b1],[online,a,a1]].map(([_id,restaurantId,branchId])=>({
        _id,restaurantId,branchId,orderCode:String(_id),orderStatus:'CONFIRMED',orderType:'online',paymentMethod:'COD',
        items:[{menuItem:id(),name:'Fixture',price:40,image:'fixture.png',quantity:1}],user:identities.customer,totalAmount:40,subTotal:40})));
    for (const [name,role,r,branch] of [['localChef','kitchen',a,a1],['foreignChef','kitchen',b,b1],
            ['driver','delivery',a,a1],['secondDriver','delivery',a,a1],['foreignDriver','delivery',b,b1],['buyer2','user',null,null]]) {
        const _id=id(); identities[name]=_id;
        await User.collection.insertOne({_id,name,email:name+'@example.test',status:'Active',verify_email:true,role,
            restaurantId:r,branchId:branch,activeOrdersCount:0,maxCapacity:1,onDuty:true,isAvailable:true});
    }
});
test('kitchen dispatch claims one local slot and releases it once',async()=>{
    const assign=(order,chefId)=>request('manager','POST','/api/orders/'+order+'/assign-chef',{body:chefId?{chefId}:{}});
    assert.equal((await assign(foreign)).status,404);
    assert.equal((await assign(other)).status,404);
    assert.equal((await assign(first,identities.foreignChef)).status,409);
    const raced=await Promise.all([assign(first),assign(second)]);
    assert.deepEqual(raced.map(r=>r.status).sort(),[200,409]);
    const order=raced.find(r=>r.status===200).json.data;
    assert.equal(order.chefAssignment.chefId,String(identities.localChef));
    const act=(actor,suffix)=>request(actor,'PATCH','/api/orders/'+order._id+'/'+suffix);
    assert.equal((await act('foreignChef','accept')).status,404);
    for (const suffix of ['accept','accept','start-preparing','mark-ready','mark-ready'])
        assert.equal((await act('localChef',suffix)).status,200);
    assert.equal((await User.findById(identities.localChef)).activeOrdersCount,0);
    assert.equal((await User.findById(identities.foreignChef)).activeOrdersCount,0);
    const waiting = order._id===String(first) ? second : first;
    assert.equal((await assign(waiting)).status,200);
    const reject = () => request('localChef','PATCH','/api/orders/'+waiting+'/reject');
    assert.equal((await reject()).status,200);
    assert.equal((await reject()).status,404);
    assert.equal((await User.findById(identities.localChef)).activeOrdersCount,0);
    assert.equal((await assign(waiting,identities.localChef)).status,200);
    assert.equal((await User.findById(identities.localChef)).activeOrdersCount,1);
});
test('delivery uses the order customer, current branch and assigned driver through completion',async t=>{
    const mail=t.mock.method(require('../src/utils/email'),'sendEmail',async()=>{});
    const locations=t.mock.method(events,'broadcastDriverLocation',()=>{});
    const create=(orderId,driverId)=>request('manager','POST','/api/delivery/create-tracking',{body:{orderId,driverId,
        pickupLocation:{latitude:0,longitude:0},deliveryLocation:{latitude:1,longitude:1,address:'Synthetic destination'}}});
    assert.equal((await create(online,identities.foreignDriver)).status,404);
    assert.equal((await create(foreign,identities.driver)).status,404);
    const created=await create(online,identities.driver);
    assert.equal(created.status,201,JSON.stringify(created.json));
    assert.equal(mail.mock.calls[0].arguments[0].to,'customer@example.test');
    const path='/api/delivery/'+created.json.data._id, row=await Tracking.findById(created.json.data._id).select('+otp');
    assert.equal(String(row.customerUserId),String(identities.customer));
    assert.equal('otp' in created.json.data,false);
    for (const actor of ['foreignOwner','buyer2','secondDriver','foreignDriver']) assert.equal((await request(actor,'GET',path)).status,404);
    assert.equal((await request('customer','GET','/api/delivery/history')).json.data.pagination.total,1);
    assert.equal((await request('driver','GET','/api/delivery')).json.data.length,1);
    const payload={body:{latitude:0,longitude:0,accuracy:0}};
    assert.equal((await request('secondDriver','PATCH',path+'/location',payload)).status,404);
    assert.equal((await request('driver','PATCH',path+'/location',payload)).status,200);
    assert.equal(locations.mock.calls[0].arguments[0],String(identities.customer));
    const own=await request('customer','GET',path);
    assert.equal('locations' in own.json.data,false);
    assert.equal((await request('driver','PATCH',path+'/picked-up')).status,200);
    const code={body:{otp:row.otp,customerName:'Synthetic buyer'}};
    assert.equal((await request('buyer2','PATCH',path+'/verify-otp',code)).status,404);
    assert.equal((await request('customer','PATCH',path+'/verify-otp',code)).status,200);
    assert.equal((await Order.findById(online)).orderStatus,'DELIVERED');
    assert.equal((await request('buyer2','POST',path+'/rate',{body:{rating:4}})).status,404);
    assert.equal((await request('customer','POST',path+'/rate',{body:{rating:4}})).status,200);
    await Tracking.collection.updateOne({_id:row._id},{$set:{customerUserId:identities.buyer2}});
    assert.equal((await request('buyer2','GET',path)).status,404);
    assert.equal((await request('buyer2','GET','/api/delivery/history')).json.data.pagination.total,0);
});

test('consolidated order lists, totals and serving use the verified branch set',async()=>{
    const corrupt=id();
    await Order.collection.insertOne({_id:corrupt,restaurantId:a,branchId:b1,orderType:'dinein',orderStatus:'READY',orderCode:'CORRUPT',
        totalAmount:999,paymentStatus:'paid',isPaid:true});
    await Order.updateOne({_id:other},{$set:{'chefAssignment.chefId':identities.foreignChef}});
    const list=await request('owner','GET','/api/orders');
    assert.equal(list.status,200,JSON.stringify(list.json));
    assert.equal(list.json.data.orders.some(order=>order._id===String(corrupt)),false);
    assert.equal(list.json.data.orders.find(order=>order._id===String(other)).chefAssignment.chefId,null);
    assert.equal((await request('owner','GET','/api/orders/stats')).json.data.totalRevenue,0);
    assert.equal((await request('owner','PATCH','/api/orders/'+corrupt+'/serve')).status,404);
    const queue=await request('localChef','GET','/api/orders',{branch:a1});
    assert.equal(queue.status,200);
    assert.ok(queue.json.data.orders.length>0);
    const assignments = queue.json.data.orders.map(o=>o.chefAssignment.chefId);
    assert.ok(assignments.every(chef => chef._id===String(identities.localChef)),JSON.stringify(assignments));
});
