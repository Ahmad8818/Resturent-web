const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
process.env.DOTENV_CONFIG_PATH = 'nonexistent-synthetic-fixture.env';
process.env.STRIPE_SECRET_KEY = 'sk_test_offline';
process.env.STRIPE_WEBHOOK_SECRET = randomBytes(32).toString('hex');
const { id, tenantApi } = require('./helpers/tenant-api.cjs');
const { createApp } = require('../src/app');
const { priceWithRate } = require('../src/domain/order/order.calculator');
const stripe = require('../src/config/stripe').default;
const Settings = require('../src/modules/settings/settings.model').default;
const Order = require('../src/modules/order/order.model').default;
const Product = require('../src/modules/product/product.model').default;
const api = tenantApi({}, createApp);
const product = id();
const usd = { currency:'USD', pkrPerUnit:20, deliveryFee:1.25, rounding:'nearest' };
api.seed(async () => {
    await Product.collection.insertOne({ _id:product, restaurantId:api.a, branchId:api.a1, price:5.10,
        name:'Fixture meal', image:{url:'fixture.png'}, isAvailable:true, maxAvailable:100 });
});

test('configured rounding applies per unit and to tax before a payment total is formed', () => {
    for (const [rounding,unit,tax,total] of [['nearest',0.26,0.05,1.82],['up',0.26,0.06,1.83],['down',0.25,0.05,1.80]]) {
        const {snapshot} = priceWithRate([{price:5.10,quantity:2}], 'online', 10, {...usd,rounding,effectiveAt:new Date()});
        assert.deepEqual([snapshot.unitPrices[0],snapshot.tax,snapshot.totalAmount],[unit,tax,total]);
    }
});

test('tenant pricing controls quotes, receipts, Stripe settlement and refund currency while reports retain PKR', async t => {
    const update = (actor, data, tenant) => api.request(actor,'PATCH','/api/settings',{body:data,tenant});
    const config = {currency:'USD', checkoutRate:usd, taxRate:10};
    assert.equal((await update('manager',config)).status,403);
    assert.equal((await update('owner',config,api.b)).status,403);
    assert.equal((await update('owner',{...config,checkoutRate:{...usd,pkrPerUnit:0}})).status,400);
    assert.equal((await update('owner',{currency:'USD'})).status,409);
    const saved = await update('owner',config);
    assert.equal(saved.status,200,JSON.stringify(saved.json));
    assert.ok(saved.json.data.checkoutRates[0].effectiveAt);
    assert.equal((await api.request('foreignOwner','GET','/api/settings')).json.data.currency,'PKR');
    const basket = {branchId:String(api.a1),items:[{menuItemId:String(product),quantity:2}],orderType:'online'};
    const quote = await api.request(null,'POST','/api/public/orders/quote',{body:basket});
    assert.equal(quote.status,200,JSON.stringify(quote.json));
    assert.equal(quote.json.data.totalAmount,1.82);
    assert.equal(quote.json.data.currency,'USD');
    assert.deepEqual(quote.json.data.unitPrices,{['product:'+product]:0.26});
    let metadata;
    const provider = t.mock.method(stripe.checkout.sessions,'create',async payload => {
        metadata = payload.metadata;
        assert.deepEqual(payload.line_items.map(l=>[l.price_data.currency,l.price_data.unit_amount,l.quantity]),
            [['usd',26,2],['usd',5,1],['usd',125,1]]);
        return {id:'cs_currency',url:'https://example.test/checkout'};
    });
    const place = (expectedCurrency, expectedTotal=1.82) => api.request('customer','POST','/api/public/orders',{
        headers:{'idempotency-key':'foreign-quote'}, body:{...basket,paymentMethod:'STRIPE',expectedTotal,expectedCurrency}});
    assert.equal((await place('EUR')).status,409);
    assert.equal((await place(undefined)).status,409);
    assert.equal((await place('USD',1.81)).status,409);
    assert.equal(provider.mock.callCount(),0);
    assert.equal(await Order.countDocuments(),0);
    const paid = await place('USD');
    assert.equal(paid.status,200,JSON.stringify(paid.json));
    const receipt = paid.json.data.order;
    assert.equal(receipt.currency,'USD');
    assert.equal(receipt.items[0].price,0.26);
    assert.equal(receipt.totalAmount,1.82);
    assert.equal(receipt.customerPricing,undefined);
    const ledger = await Order.findById(receipt._id).lean();
    assert.deepEqual([ledger.currency,ledger.totalAmount,ledger.subTotal,ledger.tax,ledger.deliveryFee],
        ['PKR',36.40,10.40,1,25]);
    assert.equal((await update('owner',{currency:'EUR',checkoutRate:{...usd,currency:'EUR',pkrPerUnit:30}})).status,200);
    assert.equal((await place('USD')).json.data.order.totalAmount,1.82);
    assert.equal((await place('EUR')).status,409);
    assert.equal(provider.mock.callCount(),1);
    const history = await api.request('customer','GET','/api/orders/my-orders');
    assert.equal(history.json.data.orders[0].currency,'USD');
    assert.equal(history.json.data.orders[0].items[0].price,0.26);
    const deliver = async (currency, amount) => {
        const session = {id:'cs_currency',payment_status:'paid',currency,amount_total:amount,payment_intent:'pi_currency',metadata};
        const payload = {id:'evt_currency',type:'checkout.session.completed',data:{object:session}};
        const signature = stripe.webhooks.generateTestHeaderString({payload:JSON.stringify(payload),secret:process.env.STRIPE_WEBHOOK_SECRET});
        return api.request(null,'POST','/api/orders/stripe-webhook',{body:payload,headers:{'stripe-signature':signature}});
    };
    assert.equal((await deliver('pkr',3640)).status,200);
    assert.equal((await Order.findById(receipt._id)).isPaid,false);
    assert.equal((await deliver('usd',182)).status,200);
    assert.equal((await Order.findById(receipt._id)).isPaid,true);
    const refund = (amount,currency) => api.request('owner','POST','/api/refunds',{body:{orderId:receipt._id,reason:'other',description:'Fixture',amount,currency}});
    assert.equal((await refund(1.83,'USD')).status,409);
    assert.equal((await refund(1.00,'PKR')).status,409);
    assert.equal((await refund(1.00)).status,409);
    const full = await refund(undefined);
    assert.equal(full.status,201,JSON.stringify(full.json));
    assert.deepEqual([full.json.data.currency,full.json.data.amount],['USD',1.82]);
    t.mock.method(require('../src/utils/email'),'sendEmail',async()=>{});
    t.mock.method(stripe.refunds,'create',async params => {
        assert.equal(params.amount,182);
        return {...params,id:'re_fixture',status:'succeeded',currency:'usd'};
    });
    assert.equal((await api.request('owner','PATCH','/api/refunds/'+full.json.data._id+'/approve',{body:{}})).json.data.status,'processed');
    assert.equal((await update('owner',{currency:'USD'})).status,200);
    assert.equal((await Settings.findOne({restaurantId:api.a})).checkoutRates.length,2);
});
