const { test } = require('node:test');
const assert = require('node:assert/strict');
const { id,tenantApi }=require('./helpers/tenant-api.cjs');
const Staff=require('../src/modules/staff/staff.model').default;
const User=require('../src/models/User').default;
const Attendance=require('../src/modules/attendance/attendance.model').default;
const {ShiftModel} = require('../src/modules/shift/shift.model');
const f=tenantApi({'/attendance':require('../src/modules/attendance/attendance.routes').default,
    '/staff':require('../src/modules/staff/staff.routes').default});
const self=id(),peer=id(),boss=id(),mine=id(),theirs=id(),shift=id();
f.seed(async()=>{
    await User.updateOne({_id:f.identities.sibling},{branchId:f.a1});
    for(const [profile,actor] of [[self,'worker'],[peer,'sibling'],[boss,'manager']]) {
        await Staff.collection.insertOne({_id:profile,userId:f.identities[actor],restaurantId:f.a,branchId:f.a1,
            createdBy:f.identities.owner,employeeCode:actor,status:'active',employmentType:'full_time'});
    }
    await ShiftModel.collection.insertOne({_id:shift,restaurantId:f.a,branchId:f.a1,name:'Shift',startTime:'08:00',endTime:'16:00'});
    for(const [_id,staffProfileId,userId] of [[mine,self,f.identities.worker],[theirs,peer,f.identities.sibling]]) {
        await Attendance.collection.insertOne({_id,staffProfileId,userId,restaurantId:f.a,branchId:f.a1,
            date:new Date('2038-01-05'),status:'absent',shiftId:shift,shiftSnapshot:{shiftId:shift,startTime:'08:00',endTime:'16:00'}});
    }
});
test('self-service binds create, detail, context, daily list and clock writes to one employee',async()=>{
    const api=(method,suffix,body)=>f.request('worker',method,'/api/attendance'+suffix,{body});
    for(const suffix of ['/'+theirs,'/context?staffProfileId='+peer]) assert.equal((await api('GET',suffix)).status,404);
    const forDate=await api('GET','?date=2038-01-05');
    assert.equal(forDate.status,200);
    assert.deepEqual(forDate.json.data.data.map(r=>r._id),[String(mine)]);
    for(const action of ['check-in','check-out']) assert.equal((await api('POST','/'+theirs+'/'+action,{})).status,404);
    assert.equal((await api('POST','',{staffProfileId:String(peer),date:'2038-01-06',status:'absent'})).status,404);
    assert.equal((await api('POST','',{staffProfileId:String(self),userId:String(f.identities.sibling),date:'2038-01-06',status:'absent'})).status,400);
    assert.equal((await api('POST','',{staffProfileId:String(self),date:'2038-01-06',status:'absent'})).status,201);
    const clock=()=>api('POST','/'+mine+'/check-in',{checkInTime:'2038-01-05T08:00:00Z'});
    assert.deepEqual((await Promise.all([clock(),clock()])).map(r=>r.status).sort(),[200,409]);
    assert.equal((await api('POST','/'+mine+'/check-out',{checkOutTime:'2038-01-05T16:00:00Z'})).status,200);
    assert.ok(!(await Attendance.findById(theirs)).checkIn);
    assert.equal((await f.request('manager','POST','/api/attendance/'+theirs+'/check-in',{body:{}})).status,200);
});
test('staff management enforces delegated permission and protects existing and proposed manager roles',async()=>{
    const patch=(profile,body)=>f.request('manager','PATCH','/api/staff/'+profile,{body});
    assert.equal((await patch(self,{name:'Authorized Name'})).status,403);
    await User.updateOne({_id:f.identities.manager},{permissions:['staff.manage']});
    assert.equal((await patch(self,{role:'manager'})).status,403);
    assert.equal((await patch(boss,{role:'waiter'})).status,404);
    assert.equal((await f.request('manager','DELETE','/api/staff/'+boss)).status,404);
    assert.equal((await patch(self,{name:'Authorized Name'})).status,200);
    assert.equal((await User.findById(f.identities.worker)).role,'waiter');
    assert.equal((await User.findById(f.identities.worker)).name,'Authorized Name');
});
