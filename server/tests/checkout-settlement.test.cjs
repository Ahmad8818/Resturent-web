const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
process.env.DOTENV_CONFIG_PATH = 'nonexistent-synthetic-fixture.env';
process.env.STRIPE_SECRET_KEY = 'sk_test_offline';
process.env.STRIPE_WEBHOOK_SECRET = randomBytes(32).toString('hex');
const { id, tenantApi } = require('./helpers/tenant-api.cjs');
const stripe = require('../src/config/stripe').default;
const { createApp } = require('../src/app');
const Order = require('../src/modules/order/order.model').default;
const Hold = require('../src/modules/stock/stockReservation.model').default;
const Attempts = require('../src/models/Idempotency').default;
const Product = require('../src/modules/product/product.model').default;
const Settings = require('../src/modules/settings/settings.model').default;
const { a, a1, b, b1, identities, request, seed } = tenantApi({}, createApp);
const product = id(), otherProduct = id();
const guest = randomBytes(32).toString('hex');
const body = { branchId: String(a1), items: [{ menuItemId: String(product), quantity: 2 }], orderType: 'takeaway', paymentMethod: 'STRIPE', expectedTotal: 114 };
seed(async () => {
    await Settings.collection.insertOne({ restaurantId: a, currency: 'PKR', taxRate: 14 });
    await Settings.collection.insertOne({ restaurantId:b, currency:'PKR',taxRate:5 });
    await Product.collection.insertOne({ _id:otherProduct, name:'Other fixture', restaurantId:b, branchId:b1,
        price:50, image:{url:'fixture.png'}, isAvailable:true,maxAvailable:100 });
    identities.otherCustomer=id();
    await require('../src/models/User').default.collection.insertOne({_id:identities.otherCustomer,email:'other@example.test',status:'Active',verify_email:true,role:'user'});
    await Product.collection.insertOne({ _id: product, name: 'Fixture', restaurantId: a, branchId: a1,
        price: 50, image: {url:'fixture.png'}, isAvailable: true, maxAvailable: 100 });
});

test('new bank orders are rejected across checkout routes before saving an order or reserving stock', async () => {
    const payload = { ...body, paymentMethod: 'BANK' };
    for (const path of ['/api/public/orders', '/api/orders', '/api/v1/public/orders']) {
        const result = await request(null, 'POST', path, { body: payload, headers: { 'x-guest-token': guest } });
        assert.equal(result.status, 400);
        assert.match(result.json.message, /bank transfer is unavailable/i);
    }
    assert.equal(await Order.countDocuments({ paymentMethod: 'BANK' }), 0);
    assert.equal(await Hold.countDocuments(), 0);
});
test('saved checkout survives retries and both signed webhook mounts settle the same quote once', async t => {
    let metadata, identity;
    const provider = t.mock.method(stripe.checkout.sessions, 'create', async (payload, options) => {
        metadata = payload.metadata;
        if (identity) assert.equal(options.idempotencyKey, identity);
        identity = options.idempotencyKey;
        return { id: 'cs_offline', url: 'https://example.test/checkout' };
    });
    const refunds = t.mock.method(stripe.refunds, 'create', () => { throw Error('Unexpected refund'); });
    const submit = () => request(null, 'POST', '/api/public/orders', {body, headers:{ 'idempotency-key':'same', 'x-guest-token':guest }});
    const quoted = await request(null, 'POST', '/api/v1/public/orders/quote', { body: {items:body.items,orderType:body.orderType,branchId:body.branchId} });
    assert.equal(quoted.json.data?.totalAmount, 114, JSON.stringify(quoted.json));
    const results = await Promise.all([submit(),submit()]);
    for(const r of results) assert.equal(r.status,200,JSON.stringify(r.json));
    assert.equal(await Order.countDocuments(),1);
    assert.equal(await Hold.countDocuments(),1);
    const order = await Order.findOne();
    assert.equal(String(order.restaurantId),String(a));
    const path = '/api/orders/' + order.orderCode;
    const unrelatedGuest = randomBytes(32).toString('hex');
    for (const suffix of ['', '/status']) {
        for (const actor of [null, 'customer','foreignOwner']) assert.equal((await request(actor,'GET',path+suffix)).status,404);
        const denied = await request(null, 'GET', path + suffix, {headers: {'x-guest-token': unrelatedGuest}});
        assert.equal(denied.status, 404);
        const read = await request(null,'GET',path+suffix,{headers:{'x-guest-token':guest}});
        assert.equal(read.status,200);
        for(const field of ['guestTokenHash','phone','costBreakdown','stripeCheckoutSessionId','profit'])
            assert.equal(field in read.json.data,false);
    }
    assert.equal((await request(null,'POST','/api/orders',{body:{...body,expectedTotal:100},headers:{'idempotency-key':'same','x-guest-token':guest}})).status,409);
    assert.ok(provider.mock.callCount() >= 1);
    async function deliver(prefix, changes={}, signed=true) {
        const session = {id:'cs_offline',payment_status:'paid',currency:'pkr',amount_total:11400,payment_intent:'pi_offline',metadata,...changes};
        const event = { id:'evt_'+session.id,type:'checkout.session.completed',data:{object:session} };
        const signature = stripe.webhooks.generateTestHeaderString({ payload:JSON.stringify(event),secret:process.env.STRIPE_WEBHOOK_SECRET });
        return request(null,'POST',prefix+'/orders/stripe-webhook',{body:event,headers:{'stripe-signature':signed?signature:'invalid'}});
    }
    assert.equal((await deliver('/api',{},false)).status,400);
    await Product.updateOne({_id:product},{price:80});
    const sessionPrototype = require('mongoose').mongo.ClientSession.prototype;
    const commit = sessionPrototype.commitTransaction;
    const lost = t.mock.method(sessionPrototype,'commitTransaction',async function(...args) {
        await commit.apply(this,args);
        const error = new Error('Synthetic lost commit acknowledgement');
        error.errorLabels = ['UnknownTransactionCommitResult'];
        throw error;
    });
    assert.equal((await deliver('/api')).status,500);
    lost.mock.restore();
    assert.equal((await Order.findById(order._id)).isPaid,true);
    for (const prefix of ['/api','/api/v1']) assert.equal((await deliver(prefix)).status,200);
    assert.equal((await Order.findById(order._id)).paymentStatus,'paid');
    assert.equal((await Hold.findOne({orderId:order._id})).status,'CONFIRMED');
    assert.equal(await Attempts.countDocuments({key:'stripe:settlement:cs_offline',state:'completed'}),1);
    for(const changes of [{id:'cs_wrong',amount_total:11500},{id:'cs_legacy',metadata:{}},{id:'cs_foreign',metadata:{...metadata,restaurantId:String(b),branchId:String(b1)}}]) {
        assert.equal((await deliver('/api',changes)).status,200);
        assert.equal((await Attempts.findOne({key:'stripe:settlement:'+changes.id})).state,'reconciliation');
    }
    assert.equal(refunds.mock.callCount(),0);
});

test('same checkout key stays private to its principal, branch and restaurant',async()=>{
    await Product.updateOne({_id:product},{price:80});
    const payload={...body,paymentMethod:'COD',expectedTotal:182.4};
    const headers={'idempotency-key':'same'};
    const aOrder=await request('customer','POST','/api/orders',{headers,body:payload});
    assert.equal(aOrder.status,201,JSON.stringify(aOrder.json));
    const bBody={...payload,branchId:String(b1),items:[{menuItemId:String(otherProduct),quantity:2}],expectedTotal:105};
    const quote=await request(null,'POST','/api/public/orders/quote',{body:{branchId:bBody.branchId,items:bBody.items,orderType:'takeaway'}});
    assert.equal(quote.json.data.totalAmount,105);
    const bOrder=await request('otherCustomer','POST','/api/v1/orders',{headers,body:bBody});
    assert.equal(bOrder.status,201,JSON.stringify(bOrder.json));
    const path='/api/orders/'+bOrder.json.data.orderCode;
    for(const actor of [null,'customer','owner','manager'])assert.equal((await request(actor,'GET',path)).status,404);
    for(const actor of ['otherCustomer','foreignOwner'])assert.equal((await request(actor,'GET',path)).status,200);
    const replay=await request('otherCustomer','POST','/api/orders',{headers,body:bBody});
    assert.equal(replay.json.data.orderCode,bOrder.json.data.orderCode);
    assert.notEqual(aOrder.json.data.orderCode,bOrder.json.data.orderCode);
    assert.equal((await request('customer','GET','/api/orders/my-orders')).json.data.total,1);
});

test('dine-in checkout honors the current reservation and serializes equivalent table numbers',async()=>{
    const Table=require('../src/models/Table').default, Booking=require('../src/models/TableBooking').default;
    const table=id(), at=new Date();
    const time=String(at.getHours()).padStart(2,'0')+':'+String(at.getMinutes()).padStart(2,'0');
    const day=new Date(at);day.setHours(0,0,0,0);
    await Table.collection.insertOne({_id:table,branchId:a1,tableNumber:9,isActive:true});
    await Booking.create({table,branchId:a1,date:day,time,duration:60,status:'confirmed',user:identities.customer,
        name:'Fixture customer',email:'table@example.test',phone:'5555555555',guests:2,tableType:'couple'});
    const placement=(actor,tableNumber)=>request(actor,'POST','/api/orders',{body:{...body,expectedTotal:undefined,
        orderType:'dinein',paymentMethod:'COD',tableNumber}});
    assert.equal((await placement('otherCustomer','09')).status,409);
    assert.equal((await Booking.findOne({table})).status,'confirmed');
    const attempts=await Promise.all([placement('customer','09'),placement('customer','9')]);
    assert.deepEqual(attempts.map(r=>r.status).sort(),[201,409]);
    assert.equal((await Booking.findOne({table})).status,'seated');
    assert.equal(await Order.countDocuments({branchId:a1,tableNumber:'9'}),1);
});

test('tenant owners cannot edit platform biographies with unresolved ownership',async()=>{
    const Chef=require('../src/models/Chef').default;
    const profile=await Chef.create({name:'Public display',role:'Chef',image:{url:'fixture.png',public_id:'private-key'}});
    const path='/api/chefs/'+profile._id;
    assert.equal((await request(null,'GET',path)).json.data.image.public_id,undefined);
    for(const [method,url] of [['POST','/api/chefs'],['PATCH',path],['DELETE',path]])
        assert.equal((await request('owner',method,url,{body:{name:'Changed'}})).status,503);
    assert.equal((await Chef.findById(profile._id)).name,'Public display');
});
