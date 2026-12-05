const {test}=require('node:test');
const assert=require('node:assert/strict');
process.env.STRIPE_SECRET_KEY='sk_test_offline';
const {id,tenantApi}=require('./helpers/tenant-api.cjs');
const stripe=require('../src/config/stripe').default;
const Order=require('../src/modules/order/order.model').default;
const Refund=require('../src/modules/refund/refund.model').default;
const router=require('../src/modules/refund/refund.routes').default;
const {a,b,a1,b1,a2,identities,request,seed}=tenantApi({'/refunds':router});
const card=id(),cash=id(),foreign=id(),sibling=id();
seed(async()=>{await Order.collection.insertMany([[card,a,a1,'STRIPE'],[cash,a,a1,'COD'],[foreign,b,b1,'STRIPE'],[sibling,a,a2,'BANK']].map(
    ([_id,restaurantId,branchId,paymentMethod])=>({_id,restaurantId,branchId,paymentMethod,user:identities.customer,orderCode:String(_id),
    paymentStatus:'paid',isPaid:true,totalAmount:100,currency:'PKR',stripePaymentIntentId:'pi_fixture'})));});
const create=(orderId,amount,actor='manager',key='')=>request(actor,'POST','/api/refunds',{body:{orderId,amount,reason:'other',description:'Fixture',bankDetails:{accountNumber:'private'}},headers:key?{'idempotency-key':key}:{}});
const decide=(id,action,actor='manager')=>request(actor,'PATCH','/api/refunds/'+id+'/'+action,{body:{reason:'review'}});
test('refunds lock the paid balance, scope every review and recover a lost provider response',async t=>{
    t.mock.method(require('../src/utils/email'),'sendEmail',async()=>{});
    const operations=new Map();
    let first=true;
    const provider=t.mock.method(stripe.refunds,'create',async(params, options)=>{
        const result={id:'re_fixture',status:'succeeded',currency:'pkr',...params};
        operations.set(options.idempotencyKey,result);
        if(first){first=false;throw Error('Synthetic response interruption');}
        return result;
    });
    for(const orderId of [foreign,sibling])assert.equal((await create(orderId,10)).status,404);
    const responses=await Promise.all([create(card,60),create(card,60)]);
    assert.deepEqual(responses.map(r=>r.status).sort(),[201,409]);
    const row=responses.find(r=>r.status===201).json.data;
    assert.equal(row.orderId._id,String(card));
    assert.equal('bankDetails' in row,false);
    for(const action of ['approve','reject'])assert.equal((await decide(row._id,action,'foreignOwner')).status,404);
    assert.equal((await request('foreignOwner','GET','/api/refunds/'+row._id)).status,404);
    assert.equal(provider.mock.callCount(),0);
    assert.equal((await decide(row._id,'approve')).status,500);
    assert.equal((await Refund.findById(row._id)).status,'approved');
    assert.equal((await decide(row._id,'approve')).json.data.status,'processed');
    assert.equal((await decide(row._id,'approve')).json.data.status,'processed');
    assert.equal(provider.mock.callCount(),2);
    assert.equal(operations.size,1);
    const rest=await create(card,40,'manager','partial');
    assert.equal((await create(card,40,'manager','partial')).json.data._id,rest.json.data._id);
    assert.equal((await create(card,41,'manager','partial')).status,409);
    assert.equal((await decide(rest.json.data._id,'reject')).json.data.status,'rejected');
    assert.equal((await create(card,40)).status,201);
    const manual=await create(cash,100);
    assert.equal((await decide(manual.json.data._id,'approve')).json.data.status,'approved');
    assert.equal((await request('customer','GET','/api/refunds/my-refunds')).json.count,4);
    assert.equal((await request('owner','GET','/api/refunds')).json.pagination.total,4);
    assert.equal((await request('foreignOwner','GET','/api/refunds')).json.pagination.total,0);
});

test('manual refunds require independent tenant admin attestation and private, method-specific proof',async t=>{
    const evidence = require('../src/modules/refund/refund.model').ManualRefundEvidence;
    const mail = t.mock.method(require('../src/utils/email'),'sendEmail',async()=>{});
    const bankId=id(), cashId=id();
    await Order.collection.insertMany([[bankId,'BANK'],[cashId,'COD']].map(([_id,paymentMethod]) => ({
        _id,restaurantId:a,branchId:a1,paymentMethod,user:identities.customer,orderCode:String(_id),
        paymentStatus:'paid',isPaid:true,totalAmount:100,currency:'PKR',
    })));
    const cashClaim = (await create(cashId,20)).json.data._id;
    const bankClaim = (await create(bankId,30)).json.data._id;
    const ownerClaim = (await create(bankId,10)).json.data._id;
    const cashProof = {kind:'cash_receipt',receipt:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jzasAAAAASUVORK5CYII='};
    const bankProof = {kind:'bank_reference',reference:'OFFLINE-TRANSFER-1'};
    const settle=(actor,claim,body,branch)=>request(actor,'PATCH','/api/v1/refunds/'+claim+'/settle',{branch,body});
    const read=(actor,claim,branch)=>request(actor,'GET','/api/refunds/'+claim+'/evidence',{branch});
    assert.equal((await settle('owner',cashClaim,cashProof)).status,409);
    assert.equal((await decide(cashClaim,'approve')).status,200);
    assert.equal((await decide(bankClaim,'approve')).status,200);
    assert.equal((await decide(ownerClaim,'approve','owner')).status,409);
    assert.equal((await Refund.findById(ownerClaim)).status,'pending');
    // Prior versions allowed the sole tenant administrator to approve a manual claim.
    await Refund.updateOne({_id:ownerClaim},{$set:{status:'approved',approvedBy:identities.owner,approvedAt:new Date(),operationKey:'refund:'+ownerClaim}});
    assert.equal((await settle('owner',ownerClaim,bankProof)).status,403);
    assert.equal((await settle('manager',bankClaim,bankProof)).status,403);
    assert.equal((await settle('foreignOwner',bankClaim,bankProof)).status,404);
    assert.equal((await settle('owner',bankClaim,bankProof,a2)).status,404);
    assert.equal((await settle('owner',cashClaim,bankProof)).status,409);
    for (const invalid of [{},{...cashProof,receipt:'bm90IGFuIGltYWdl'}, {...bankProof,reference:'   '}, {...bankProof,approvedBy:identities.owner}]) {
        assert.equal((await settle('owner',cashClaim,invalid)).status,400);
    }
    assert.equal(await evidence.countDocuments(),0);
    const failure=t.mock.method(Refund.prototype,'save',async()=>{throw new Error('Synthetic settlement write failure');});
    assert.equal((await settle('owner',bankClaim,bankProof)).status,500);
    failure.mock.restore();
    assert.equal(await evidence.countDocuments(),0);
    assert.equal((await Refund.findById(bankClaim)).status,'approved');
    const results=await Promise.all([settle('owner',bankClaim,bankProof),settle('owner',bankClaim,bankProof)]);
    assert.deepEqual(results.map(r=>r.status),[200,200]);
    assert.equal(mail.mock.callCount(),1);
    assert.equal((await settle('owner',cashClaim,cashProof)).json.data.status,'processed');
    assert.equal((await settle('owner',bankClaim,{...bankProof,reference:'another'})).status,409);
    const dupe = (await create(bankId,10)).json.data._id;
    await decide(dupe,'approve');
    assert.equal((await settle('owner',dupe,bankProof)).status,409);
    assert.equal((await Refund.findById(dupe)).status,'approved');
    assert.equal(await evidence.countDocuments(),2);
    assert.equal(mail.mock.callCount(),2);
    const privateCash=await read('owner',cashClaim);
    assert.equal(privateCash.json.data.receipt,cashProof.receipt);
    assert.equal(privateCash.headers.get('cache-control'),'private, no-store');
    const privateBank=(await read('owner',bankClaim)).json.data;
    assert.equal(privateBank.bankReference,bankProof.reference);
    assert.equal(privateBank.attestedBy,String(identities.owner));
    for (const [actor,status] of [['customer',403],['manager',403],['foreignOwner',404]]) assert.equal((await read(actor,bankClaim)).status,status);
    assert.equal((await read('owner',bankClaim,a2)).status,404);
    const history=await request('customer','GET','/api/refunds/my-refunds');
    assert.equal(history.json.data.find(r=>r._id===bankClaim).status,'processed');
    assert.ok(!JSON.stringify(history.json).includes(bankProof.reference));
    assert.ok(!JSON.stringify(history.json).includes(cashProof.receipt));
});
