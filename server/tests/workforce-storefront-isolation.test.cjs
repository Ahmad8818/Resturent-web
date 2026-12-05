const { test } = require('node:test');
const assert = require('node:assert/strict');
const { tenantApi, id } = require('./helpers/tenant-api.cjs');
const Staff = require('../src/modules/staff/staff.model').default;
const User = require('../src/models/User').default;
const Leave = require('../src/modules/leave/leave.model').default;
const Audit = require('../src/models/AuditLog').default;
const { SalaryProfileModel: Salary } = require('../src/modules/payroll/payroll.model');
const Product = require('../src/modules/product/product.model').default;
const Order = require('../src/modules/order/order.model').default;
const Loyalty = require('../src/modules/loyalty/loyalty.model').default;
process.env.STRIPE_SECRET_KEY = 'sk_test_offline';
const { runTransactionWithRetry } = require('../src/utils/transaction');
const rewards = require('../src/modules/loyalty/loyalty.service').default;

const { a, a1, a2, b, b1, b2, identities, request, seed } = tenantApi({
    '/leave': require('../src/modules/leave/leave.routes').default,
    '/payroll': require('../src/modules/payroll/payroll.routes').default,
    '/analytics': require('../src/modules/analytics/analytics.routes').default,
    '/orders': require('../src/modules/order/order.routes').default(),
    '/loyalty': require('../src/modules/loyalty/loyalty.routes').default,
}, undefined, { fourBranches: true });
const worker = id(), sibling = id(), foreign = id(), corrupt = id();
const profiles = [[worker, a, a1, identities.worker], [sibling, a, a2, identities.sibling],
    [foreign, b, b1, identities.foreign], [corrupt, a, a1, id()]];
const badSalary = id(), badLeave = id(), validSalary = id();
const localProduct = id(), siblingProduct = id(), foreignProduct = id(), deal = id();
const openOrders = [id(), id(), id(), id(), id()];
const paidOrder = id();
seed(async () => {
    await Staff.collection.insertMany(profiles.map(([_id, restaurantId, branchId, userId], i) =>
        ({ _id, restaurantId, branchId, userId, employeeCode: 'TEST' + i, status: 'active' })));
    await User.updateOne({ _id: identities.worker }, { $unset: { restaurantId: '' } });
    await User.updateOne({ _id: identities.regional }, { permissions: ['payroll.view'] });
    await User.updateOne({ _id: identities.foreignManager }, { permissions: ['payroll.manage'] });
    await Salary.collection.insertMany([[badSalary, foreign, identities.foreign], [validSalary, worker, identities.worker]]
        .map(([_id, staffProfileId, userId]) => ({ _id, restaurantId: a, branchId: a1,
            staffProfileId, userId, createdBy: identities.foreignOwner, updatedBy: identities.owner, salaryType:'monthly', baseAmount:600, isActive: true })));
    await Leave.collection.insertOne({ _id: badLeave, restaurantId: a, branchId: a1, staffProfileId: foreign,
        userId: identities.foreign, status: 'pending', reason: 'Private historical row' });
    await Product.collection.insertMany([[localProduct,a,a1,8], [siblingProduct,a,a2,80], [foreignProduct,b,b2,800]]
        .map(([_id, restaurantId, branchId, costPrice]) => ({ _id, restaurantId, branchId, costPrice })));
    await Order.collection.insertMany([[paidOrder,a,a1,1000], [id(),a,a2,2000], [id(),b,b1,3000], [id(),b,b2,4000], [id(),b,a1,9000]]
        .map(([_id, restaurantId, branchId, totalAmount], i) => ({ _id, restaurantId, branchId, totalAmount, user: identities.customer,
            orderCode: 'PAID-' + i, createdAt: new Date(), orderStatus: 'COMPLETED', orderType: 'takeaway', paymentStatus: 'paid',
            items: [localProduct, siblingProduct, foreignProduct].map(menuItem => ({ menuItem, quantity: 1, price: 10, name: 'Historical item' }))
                .concat([{ isDeal: true, dealId: deal, dealUnitCost: 3, quantity: 2, price: 40, name: 'Deal' }]) })));
    await Order.collection.insertMany(openOrders.map((_id, i) => ({ _id, restaurantId: i === 3 ? b : a,
        branchId: [a1, a1, a2, b2, a1][i], user: i === 4 ? id() : identities.customer, orderCode: 'OPEN-' + i,
        orderType:'takeaway', subTotal:1000, tax:0, items:[{menuItem:localProduct,name:'Synthetic dish',price:1000,quantity:1}],
        totalAmount: 1000, paymentMethod: 'COD', paymentStatus: 'pending', orderStatus: 'CREATED' })));
    await Loyalty.collection.insertOne({ userId: identities.customer, branchId: a1, points: 99999, isActive: true });
});

test('manager files leave for a verified employee, actor is audited and the employee can edit and cancel it', async () => {
    const form = { leaveType: 'annual', dateFrom: '2027-01-01', dateTo: '2027-01-02', reason: 'Family leave request' };
    for (const target of [sibling, foreign, corrupt]) {
        assert.equal((await request('manager', 'POST', '/api/leave', { body: { ...form, staffProfileId: String(target) } })).status, 404);
    }
    assert.equal((await request('manager','POST','/api/leave/' + badLeave + '/approve')).status,404);
    const created = await request('manager','POST','/api/leave', {body:{...form, staffProfileId:String(worker)}});
    assert.equal(created.status,201,JSON.stringify(created.json));
    const leaveId = created.json.data._id;
    assert.equal(created.json.data.userId._id,String(identities.worker),JSON.stringify(created.json.data));
    assert.equal(String((await Audit.findOne({resourceId:leaveId})).performedBy), String(identities.manager));
    const path = '/api/leave/' + leaveId;
    assert.equal((await request('sibling','GET',path)).status,404);
    assert.equal((await request('foreignManager','GET',path)).status,404);
    assert.equal((await request('worker','GET',path)).status,200);
    assert.equal((await request('worker','PATCH',path,{body:{staffProfileId:String(foreign)}})).status,400);
    assert.equal((await request('worker','PATCH',path,{body:{dateTo:'2027-01-03'}})).json.data.totalDays,3);
    assert.equal((await request('worker','POST',path+'/cancel')).status,200);
    assert.equal((await Leave.findById(leaveId)).status,'cancelled');
    assert.equal((await Leave.findById(badLeave)).status,'pending');
});

test('payroll checks view/manage before reads and writes, hides corrupt subjects and scopes manager attribution', async () => {
    const list = '/api/payroll/salary-profiles';
    assert.equal((await request('manager','GET',list)).status,403);
    assert.equal((await request('regional','PATCH',list+'/'+validSalary,{branch:a1,body:{baseAmount:900}})).status,403);
    const viewSummary = await request('regional','GET','/api/payroll/summary?period=2027-01',{branch:a1});
    assert.equal(viewSummary.json.data.summary.canManage,false);
    assert.equal((await request('owner','GET','/api/payroll/summary?period=2027-01',{branch:a1})).json.data.summary.canManage,true);
    const rows = await request('regional','GET',list,{branch:a1});
    assert.equal(rows.status,200);
    assert.equal(rows.json.data.pagination.total,1);
    const [row] = rows.json.data.profiles;
    assert.equal(row.userId._id,String(identities.worker));
    assert.equal(row.createdBy,null);
    assert.equal(row.updatedBy._id,String(identities.owner));
    assert.equal((await request('owner','GET',list+'/'+badSalary,{branch:a1})).status,404);
    assert.equal((await request('foreignManager','GET',list+'/'+validSalary)).status,404);
    assert.equal((await request('foreignManager','GET',list)).status,200);
    assert.equal((await request('owner','PATCH',list+'/'+validSalary,{branch:a1,body:{baseAmount:700}})).status,200);
    assert.equal((await Salary.findById(validSalary)).baseAmount,700);
    const generated = await request('owner','POST','/api/payroll/generate',
        {branch:a1,body:{period:'2027-01',staffProfileId:String(worker)}});
    assert.equal(generated.status,200,JSON.stringify(generated.json));
    assert.equal(generated.json.data.payments.length,1);
    assert.equal(generated.json.data.payments[0].userId._id,String(identities.worker));
    for (const target of [foreign,sibling,corrupt]) {
        assert.equal((await request('owner','POST','/api/payroll/advance/request',
            {branch:a1,body:{staffProfileId:String(target),amount:10,reason:'Synthetic payroll request'}})).status,404);
    }
});

test('analytics scope applies to paid orders, product costs, deal-only rows and aggregates across four branches', async () => {
    for (const [actor, branch, revenue, cost] of [['manager',a1,1000,14],['owner',a2,2000,86],
        ['foreignOwner',b1,3000,6],['foreignManager',b2,4000,806]]) {
        const res = await request(actor,'GET','/api/analytics/overview',{branch});
        assert.equal(res.status,200);
        assert.equal(res.json.data.overview.totalOrders,1);
        assert.equal(res.json.data.overview.totalRevenue,revenue);
        assert.equal(res.json.data.overview.totalCost,cost);
        assert.equal(res.json.data.chartData.reduce((sum,day)=>sum+day.cost,0),cost);
        assert.equal(res.json.data.chartData.reduce((sum,day)=>sum+day.orders,0),1);
        assert.equal(res.json.data.breakdown[0].totalRevenue,revenue);
        const top = await request(actor,'GET','/api/analytics/top-products',{branch});
        assert.equal(top.status,200);
        assert.equal(top.json.data.find(item=>item.productId===String(deal)).totalSold,2);
    }
    assert.equal((await request('manager','GET','/api/analytics/overview',{branch:a2})).status,403);
    assert.equal((await request('foreignManager','GET','/api/analytics/overview',{branch:a1})).status,403);
});

test('loyalty isolates storefront balances, staff reports, verified order credit and concurrent redemption', async () => {
    const scope = { restaurantId:String(a), branchId:String(a1), userId:String(identities.customer) };
    for (const branch of [a1,a2,b1,b2]) {
        const response = await request('customer','GET','/api/loyalty/my-account',{branch});
        assert.equal(response.status,200);
        assert.equal(response.json.data.account.points,0);
        assert.equal(response.json.data.account.branchId,String(branch));
    }
    assert.equal((await request('customer','GET','/api/loyalty/my-account',{branch:b2,tenant:a})).status,400);
    assert.equal((await request('customer','GET','/api/loyalty/my-account')).status,400);
    const credit = (member=scope) => runTransactionWithRetry(session => rewards.addPointsFromOrder(member,String(paidOrder),session));
    const earned = await Promise.all([credit(),credit()]);
    assert.equal(earned.reduce((sum,n)=>sum+n,0),100);
    await assert.rejects(credit({...scope,branchId:String(b2)}));
    const post = (orderId, pointsToRedeem=100) => request('customer','POST','/api/loyalty/redeem',
        {branch:a1,body:{orderId:String(orderId),pointsToRedeem}});
    for (const target of openOrders.slice(2)) assert.equal((await post(target)).status,404);
    for (const points of [-100,100.5,'100',null]) assert.equal((await post(openOrders[0],points)).status,400);
    const outcomes = await Promise.all([post(openOrders[0]),post(openOrders[1])]);
    assert.deepEqual(outcomes.map(row=>row.status).sort(),[200,400]);
    assert.equal((await post(openOrders[outcomes.findIndex(row=>row.status===200)])).status,200);
    assert.equal((await post(openOrders[outcomes.findIndex(row=>row.status===200)],200)).status,409);
    const account = await Loyalty.findOne(scope);
    assert.equal(account.points,0);
    assert.equal(account.pointsRedeemed,100);
    assert.equal(account.redeemHistory.length,1);
    const charged = await Order.findById(account.redeemHistory[0].orderId);
    assert.equal(charged.totalAmount,500);
    assert.equal(charged.discountAmount,500);
    assert.equal(charged.loyaltyPointsRedeemed,100);
    const cancel = await request('owner','PATCH','/api/orders/'+charged._id+'/status',
        {branch:a1, body:{orderStatus:'CANCELLED'}});
    assert.equal(cancel.status,200,JSON.stringify(cancel.json));
    assert.equal((await Loyalty.findOne(scope)).points,100);
    assert.equal((await Order.findById(charged._id)).totalAmount,1000);
    assert.equal((await post(charged._id)).status,409);
    assert.equal((await request('manager','GET','/api/loyalty/stats')).json.data.totalPointsIssued,100);
    assert.equal((await request('foreignManager','GET','/api/loyalty/stats')).json.data.totalPointsIssued,0);
    assert.equal((await request('owner','GET','/api/loyalty/stats')).json.data.totalMembers,1);
    const remainingOrder = openOrders[outcomes.findIndex(row=>row.status!==200)];
    await Order.updateOne({_id:remainingOrder},{orderStatus:'PICKED_UP'});
    const complete = await request('manager','PATCH','/api/orders/'+remainingOrder+'/status',
        {branch:a1,body:{orderStatus:'COMPLETED'}});
    assert.equal(complete.status,200,JSON.stringify(complete.json));
    assert.equal((await Loyalty.findOne(scope)).points,200);
    assert.equal((await Order.findById(remainingOrder)).loyaltyPointsEarned,100);
    assert.equal((await Loyalty.collection.findOne({restaurantId:{$exists:false}})).points,99999);
});
