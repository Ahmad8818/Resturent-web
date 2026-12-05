const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { tenantApi, id } = require('./helpers/tenant-api.cjs');
process.env.STRIPE_SECRET_KEY = 'synthetic-sdk-constructor-only';
const publicRoutes = require('../src/routes/publicRoutes').default;
const bookings = require('../src/routes/bookingRoutes').default;
const tables = require('../src/routes/tableRoutes').default;
const branches = require('../src/routes/branchRoutes').default;
const Branch = require('../src/models/Branch').default;
const Booking = require('../src/models/TableBooking').default;
const Table = require('../src/models/Table').default;
const Order = require('../src/modules/order/order.model').default;
const f = tenantApi({ '/public': publicRoutes, '/bookings': bookings, '/tables': tables, '/branches': branches });
const [t1,t2,tb,off] = Array.from({length:4}, id);
const [one,two,foreign] = Array.from({length:3}, id);
const date = '2038-02-20';
const guest = { name: 'Test guest', email: 'test@example.test', phone:'5555555555', guests:3, date, time:'13:00' };
f.seed(async () => {
    await Branch.updateMany({}, { $set: { operatingHours:Array.from({length:7}, (_,dayOfWeek) =>
        ({dayOfWeek,openTime:'08:00',closeTime:'22:00'})), totalCapacity:100 } });
    await Table.collection.insertMany([[t1,f.a1],[t2,f.a2],[tb,f.b1],[off,f.a1]].map(([_id,branchId],i) =>
        ({_id,branchId,tableNumber:i===3?2:1,type:'family',capacity:4,isActive:i!==3})));
    await Booking.collection.insertMany([[one,t1,f.a1],[two,t2,f.a2],[foreign,tb,f.b1]].map(([_id,table,branchId],i) =>
        ({...guest,_id,table,branchId,name:'Guest '+i,date:new Date(date+'T00:00:00'),time:'09:00',duration:60,status:'pending'})));
    await Order.collection.insertMany([[f.a,f.a1],[f.a,f.a2],[f.b,f.b1]].map(([restaurantId,branchId],i) =>
        ({_id:id(), restaurantId,branchId,orderCode:'test-'+i,orderStatus:'READY',orderType:'dinein',tableNumber:1,customerName:'Diner '+i})));
});
test('floor and branch table aliases enforce workforce membership and partition identical table numbers', async () => {
    for (const path of ['/api/tables','/api/v1/tables/status']) assert.equal((await f.request('customer','GET',path)).status,403);
    const result = await f.request('owner','GET','/api/tables/status?date='+date,{branch:'all'});
    assert.equal(result.status,200);
    assert.deepEqual(result.json.data.map(t=>[t.bookings[0].name,t.currentOrder.customerName]).sort(),
        [['Guest 0','Diner 0'],['Guest 1','Diner 1']]);
    const local = await f.request('manager','GET','/api/v1/tables/status');
    assert.deepEqual(local.json.data.map(t=>t._id),[String(t1)]);
    assert.equal((await f.request('owner','GET','/api/branches/'+f.b1+'/tables')).status,404);
    assert.equal((await f.request('manager','GET','/api/branches/'+f.a2+'/tables')).status,404);
    assert.equal((await f.request('worker','GET','/api/branches/'+f.a1+'/tables')).status,200);
    assert.equal((await f.request('owner','DELETE','/api/tables/'+tb)).status,404);
    assert.equal((await f.request('manager','PATCH','/api/tables/'+t2,{body:{capacity:8}})).status,404);
    assert.equal((await Table.findById(t2)).capacity,4);
});
test('reservation counts, reads, edits, deletes and transitions honor the selected or consolidated branch set', async () => {
    for (const [actor,branch,total] of [['manager',f.a1,1],['owner',f.a2,1],['owner','all',2],['regional','all',2]]) {
        const r = await f.request(actor,'GET','/api/v1/bookings',{branch});
        assert.equal(r.status,200);
        assert.equal(r.json.data.total,total);
        assert.ok(r.json.data.bookings.every(b=>b.table && b.branchId && b._id!==String(foreign)));
    }
    for (const [actor,target] of [['manager',two],['owner',foreign]]) {
        const path='/api/bookings/'+target;
        assert.equal((await f.request(actor,'GET',path)).status,404);
        assert.equal((await f.request(actor,'PATCH',path,{body:{specialRequest:'changed'}})).status,404);
        assert.equal((await f.request(actor,'PATCH',path+'/status',{body:{status:'confirmed'}})).status,404);
        assert.equal((await f.request(actor,'DELETE',path)).status,404);
        assert.equal((await Booking.findById(target)).status,'pending');
    }
    assert.equal((await f.request('manager','PATCH','/api/bookings/'+one+'/status',{body:{status:'confirmed'}})).status,200);
});
test('guests and signed-in customers use both aliases; account ownership controls history and edits', async () => {
    process.env.DEFAULT_BRANCH_ID = String(f.b1);
    for (const path of ['/api/public/bookings','/api/v1/bookings']) {
        assert.equal((await f.request(null,'POST',path,{tenant:f.a,body:guest})).status,400);
    }
    const anon = await f.request(null,'POST','/api/public/bookings',{branch:f.a1,body:{...guest,time:'10:00'}});
    assert.equal(anon.status,201);
    assert.equal(anon.json.data.user,undefined);
    const own = await f.request('customer','POST','/api/v1/bookings',{branch:f.a1,body:guest});
    assert.equal(own.status,201);
    assert.equal(own.json.data.user,String(f.identities.customer));
    const path='/api/bookings/'+own.json.data._id;
    assert.deepEqual((await f.request('customer','GET','/api/bookings/my-bookings')).json.data.bookings.map(b=>b._id),[own.json.data._id]);
    assert.equal((await f.request('customer','GET',path)).status,200);
    assert.equal((await f.request('worker','GET',path)).status,404);
    assert.equal((await f.request('customer','PATCH',path,{body:{guests:5}})).status,409);
    assert.equal((await f.request('customer','PATCH',path,{body:{tableId:String(t2)}})).status,409);
    assert.equal((await f.request('customer','PATCH',path,{body:{time:'10:30'}})).status,409);
    assert.equal((await f.request('customer','PATCH',path,{body:{time:'13:15'}})).status,200);
    assert.equal((await f.request('customer','GET','/api/bookings/'+anon.json.data._id)).status,404);
});
test('allocation rejects ineligible tables and serializes competing creations and reschedules', async () => {
    const create = body=>f.request(null,'POST','/api/public/bookings',{branch:f.a1,body:{...guest,time:'15:00',...body}});
    for (const table of [id(),off,tb,t2]) assert.equal((await create({tableId:String(table)})).status,409);
    assert.equal((await create({tableId:String(t1),guests:5})).status,409);
    const writes = await Promise.all([create({tableId:String(t1)}),create({})]);
    assert.deepEqual(writes.map(r=>r.status).sort(),[201,409]);
    const next = await create({time:'16:00'});
    assert.equal(next.status,201);
    const edit = booking => f.request('owner','PATCH','/api/bookings/'+booking._id,{body:{time:'18:00'}});
    const edits = await Promise.all([edit(next.json.data),edit(writes.find(r=>r.status===201).json.data)]);
    assert.deepEqual(edits.map(r=>r.status).sort(),[200,409]);
});
test('slot query count stays constant with additional tables and returns public fields only', async () => {
    const counts = [];
    for (const extra of [0,12]) {
        if (extra) await Table.insertMany(Array.from({length:extra},(_,i)=>({branchId:f.a1,tableNumber:10+i,capacity:4,type:'family'})));
        const calls = [];
        mongoose.set('debug',(collection,method)=>{ if(method==='find') calls.push(collection); });
        try {
            const r = await f.request(null,'GET','/api/public/bookings/time-slots?date='+date+'&guests=3',{branch:f.a1});
            assert.equal(r.status,200);
            assert.equal(r.json.data.slots.includes('09:00'),Boolean(extra));
            assert.ok(r.json.data.slots.includes('20:00'));
        } finally {mongoose.set('debug',false);}
        counts.push(calls.filter(c=>c===Booking.collection.name || c===Table.collection.name).length);
    }
    assert.deepEqual(counts,[2,2]);
    const r=await f.request(null,'GET','/api/bookings/available?date='+date+'&time=20:00&guests=3',{branch:f.a1});
    assert.deepEqual(Object.keys(r.json.data.availableTables[0]).sort(),['_id','capacity','tableNumber','type']);
});
