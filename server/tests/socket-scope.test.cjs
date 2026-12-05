const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { once } = require('node:events');
const WebSocket = require('ws');
const { tenantApi } = require('./helpers/tenant-api.cjs');
const Manager = require('../src/websocket/socketManager').default;
const User = require('../src/models/User').default;
const { generateAccessToken } = require('../src/utils/generateToken');
const { a1,a2,b1,identities } = tenantApi({});
let manager, url;
const peers = new Set();
before(async()=>{
    const http=createServer();
    manager=new Manager(http);
    http.listen(0,'127.0.0.1'); await once(http,'listening');
    url='ws://127.0.0.1:'+http.address().port+'/socket.io/?EIO=4&transport=websocket';
});
after(async()=>{
    for(const peer of peers)peer.terminate();
    if(manager)await new Promise(resolve=>manager.getIO().close(resolve));
});
function peer(actor,branchId,token=generateAccessToken(identities[actor])){
    const socket=new WebSocket(url), events=[];
    peers.add(socket);
    socket.on('message',data=>{
        const packet=String(data);
        if(packet[0]==='0')socket.send('40'+JSON.stringify({token,branchId}));
        if(packet==='2')socket.send('3');
        if(packet.startsWith('44'))events.push(['denied']);
        if(packet.startsWith('42'))events.push(JSON.parse(packet.slice(2)));
    });
    return {socket, events, async wait(name){
        for(let i=0;i<200;i++){
            const entry=events.find(([key])=>key===name);
            if(entry)return entry[1];
            await new Promise(r=>setTimeout(r,15));
        }
        throw Error('Socket event timeout '+name);
    }};
}
test('personal, selected branch and role events revalidate membership on delivery and reconnect',async()=>{
    const local=peer('manager'),regional=peer('regional',String(a2)),foreign=peer('foreignOwner',String(b1)),customer=peer('customer');
    for(const p of [local,regional,foreign,customer])await p.wait('connected');
    await peer('manager',String(b1)).wait('denied');
    manager.broadcastDailySalesSnapshot(String(a2),{ totalRevenue:12 });
    assert.equal((await regional.wait('report:daily_snapshot')).totalRevenue,12);
    manager.notifyOrderReady('order', String(identities.customer),'receipt');
    await customer.wait('order:ready_for_pickup');
    for(const p of [local,foreign,customer])assert.ok(!p.events.some(([key])=>key==='report:daily_snapshot'));
    assert.equal(manager.getBranchUsersCount(String(a1)),1);
    await User.updateOne({_id:identities.regional},{branchId:a1,managerScope:'branch'});
    const closed=once(regional.socket,'close');
    manager.broadcastDailySalesSnapshot(String(a2),{ totalRevenue:30 });
    await closed;
    assert.equal(regional.events.filter(([key])=>key==='report:daily_snapshot').length,1);
    await peer('regional',String(a2)).wait('denied');
    assert.equal((await peer('regional',String(a1)).wait('connected')).branchId,String(a1));
    const revoked=once(customer.socket,'close');
    await User.updateOne({_id:identities.customer},{$inc:{sessionVersion:1}});
    await manager.notifyUser(String(identities.customer),'private', {title:'Fixture'});
    await revoked;
    assert.ok(!customer.events.some(([key])=>key==='private'));
    await peer('customer').wait('denied');
});
test('expiry closes an idle socket and suspended users cannot reconnect',async()=>{
    process.env.JWT_ACCESS_EXPIRES_IN='2s';
    const c=peer('worker'), closed=once(c.socket,'close');
    await c.wait('connected'); await closed;
    await User.updateOne({_id:identities.worker},{status:'Suspended'});
    await peer('worker').wait('denied');
});
