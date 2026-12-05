const { test } = require('node:test');
const assert = require('node:assert/strict');
const { id, tenantApi } = require('./helpers/tenant-api.cjs');
const Review = require('../src/models/Review').default;
const Product = require('../src/modules/product/product.model').default;
const Deal = require('../src/modules/deal/deal.model').default;
const Order = require('../src/modules/order/order.model').default;
const Loyalty = require('../src/modules/loyalty/loyalty.model').default;
const routers = {
    '/reviews': require('../src/routes/reviewRoutes').default,
    '/loyalty': require('../src/modules/loyalty/loyalty.routes').default,
    '/delivery': require('../src/modules/delivery/delivery.routes').default,
    '/leave': require('../src/modules/leave/leave.routes').default,
    '/shifts': require('../src/modules/shift/shift.routes').default,
};
const { a,b,a1,a2,b1,identities,request,seed } = tenantApi(routers);
const p = id(), fp = id(), d = id(), order = id(), rows = {};
seed(async () => {
    await Product.collection.insertMany([[p,a,a1],[fp,b,b1]].map(([_id,restaurantId,branchId])=>({_id,restaurantId,branchId,isAvailable:true,name:'Dish'})));
    await Deal.collection.insertOne({_id:d, restaurantId:a,branchIds:[a1], status:'ACTIVE',isDeleted:false});
    await Order.collection.insertOne({_id:order, restaurantId:a,branchId:a2,user:identities.customer,orderCode:'REVIEW-ORDER'});
    const samples = [
        ['dish',{menuItem:p}], ['unpublished',{menuItem:p,user:identities.sibling,status:'pending'}],
        ['offer',{dealId:d,reviewType:'DEAL'}], ['purchase',{orderId:order}],
        ['foreign',{menuItem:fp}], ['conflict',{restaurantId:b,branchId:a1}],
        ['orphan',{}], ['mismatch',{restaurantId:a,branchId:a1,menuItem:fp,user:identities.foreign}],
    ];
    await Review.collection.insertMany(samples.map(([name, extra])=>{
        rows[name]=id();
        return {_id:rows[name], review:name, overallRating:4,status:'reviewed',user:identities.customer,...extra};
    }));
    await Loyalty.collection.insertMany([[a1,identities.customer],[b1,identities.foreign]].map(([branchId,userId])=>
        ({restaurantId:branchId.equals(a1)?a:b,branchId,userId,isActive:true,points:42,totalSpent:567,orderCount:3})));
});
test('moderation verifies direct and inherited ownership before paging and mutation',async()=>{
    for(const [branch,expected] of [[a1,['dish','offer','unpublished']], [a2,['purchase']], [undefined,['dish','offer','purchase','unpublished']]]) {
        const list=await request('owner','GET','/api/reviews',{branch});
        assert.equal(list.status,200);
        assert.equal(list.json.data.total,expected.length);
        assert.deepEqual(list.json.data.reviews.map(r=>r.review).sort(),expected.sort());
    }
    for(const key of ['foreign','purchase','mismatch','conflict','orphan']){
        const before=await Review.collection.findOne({_id:rows[key]});
        assert.equal((await request('owner','DELETE','/api/reviews/'+rows[key],{branch:a1})).status,404);
        assert.deepEqual(await Review.collection.findOne({_id:rows[key]}),before);
    }
    assert.equal((await request('owner','DELETE','/api/reviews/'+rows.purchase)).status,200);
    assert.equal(await Review.exists({_id:rows.purchase}),null);
});
test('public review pages verify the product, published status and serialized display fields',async()=>{
    for(const [path,name] of [['menu-item/'+p,'dish'],['deal/'+d,'offer']]){
        const res=await request(null,'GET','/api/v1/reviews/'+path,{branch:a1});
        assert.equal(res.status,200);
        assert.equal(res.json.data.total,1);
        const [row]=res.json.data.reviews;
        assert.equal(row.review,name);
        assert.equal(row.rating,4);
        assert.equal(row.userName,'customer');
        assert.ok(Object.keys(row).every(k=>['_id','review','rating','createdAt','userName','userAvatar'].includes(k)));
    }
    assert.equal((await request(null,'GET','/api/reviews/menu-item/'+fp,{branch:a1})).status,404);
    assert.equal((await request(null,'GET','/api/loyalty/leaderboard',{branch:a1})).status,401);
    assert.equal((await request('customer','GET','/api/loyalty/leaderboard',{branch:a1})).status,403);
    const staff=await request('manager','GET','/api/loyalty/leaderboard');
    assert.equal(staff.status,200);
    assert.deepEqual(staff.json.data.map(r=>r.userId.name),['customer']);
});
test('literal delivery and leave paths and the single shift contract remain reachable',async()=>{
    const history=await request('customer','GET','/api/delivery/history');
    assert.equal(history.status,200);
    assert.equal(history.json.message,'Delivery history fetched');
    const stats=await request('manager','GET','/api/delivery/stats');
    assert.equal(stats.status,200);
    assert.equal(stats.json.data.totalDeliveries,0);
    const leave=await request('owner','GET','/api/leave/stats',{branch:a1});
    assert.equal(leave.status,200);
    assert.equal((await request('owner','GET','/api/leave/'+id(),{branch:a1})).status,404);
    const shift=await request('owner','GET','/api/shifts/staff/'+id()+'/current',{branch:a1});
    assert.equal(shift.status,200);
    assert.equal(shift.json.data,null);
});
