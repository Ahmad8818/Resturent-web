const { test } = require('node:test');
const assert = require('node:assert/strict');
const { tenantApi } = require('./helpers/tenant-api.cjs');
const { a,a1,a2,b1,request } = tenantApi({ '/branches':require('../src/routes/branchRoutes').default });
test('the directory describes effective membership and supports an authorized manager switching branches',async()=>{
    for(const [actor,allowed,canSelectAll] of [['regional',[a1,a2],true],['manager',[a1],false],['owner',[a1,a2],true]]){
        const result=await request(actor,'GET','/api/branches');
        assert.equal(result.status,200);
        assert.deepEqual(result.json.data.map(b=>b._id).sort(),allowed.map(String).sort());
        assert.equal(result.json.scope.restaurantId,String(a));
        assert.equal(result.json.scope.canSelectAll,canSelectAll);
    }
    for(const branch of [a1,a2]){
        const detail=await request('regional','GET','/api/branches/'+branch,{branch});
        assert.equal(detail.status,200);
        assert.equal(detail.json.data._id,String(branch));
        assert.equal((await request('regional','GET','/api/branches/'+branch+'/tables',{branch})).status,200);
    }
    assert.equal((await request('manager','GET','/api/branches/'+a2)).status,404);
    assert.equal((await request('manager','GET','/api/branches/'+a2+'/tables',{branch:a2})).status,403);
    assert.equal((await request('regional','GET','/api/branches/'+b1)).status,404);
});

test('optional deployment defaults validate the actual restaurant and branch relationship',async()=>{
    const {validateDefaultTenancy}=require('../src/utils/tenancyValidator');
    process.env.DEFAULT_RESTAURANT_ID=String(a);
    delete process.env.DEFAULT_BRANCH_ID;
    await validateDefaultTenancy();
    process.env.DEFAULT_BRANCH_ID=String(a1);
    await validateDefaultTenancy();
    process.env.DEFAULT_BRANCH_ID=String(b1);
    await assert.rejects(validateDefaultTenancy(),/inconsistent/);
    delete process.env.DEFAULT_RESTAURANT_ID;
    delete process.env.DEFAULT_BRANCH_ID;
});
