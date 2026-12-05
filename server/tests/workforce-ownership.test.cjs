const { test } = require('node:test');
const assert = require('node:assert/strict');
const { id, tenantApi } = require('./helpers/tenant-api.cjs');
const User = require('../src/models/User').default;
const Staff = require('../src/modules/staff/staff.model').default;
const Roles = require('../src/modules/role/role.model').default;
const { ShiftModel, ShiftAssignmentModel } = require('../src/modules/shift/shift.model');
const routes = require('../src/modules/staff/staff.routes').default;
const restaurants = require('../src/routes/restaurantRoutes').default;
const { a, b, a1, a2, b1, identities, request, seed } = tenantApi({ '/staff': routes, '/restaurants': restaurants });
const valid = id(), corrupt = id(), assignment = id(), ownShift = id(), foreignShift = id();
seed(async () => {
    await Staff.collection.insertMany([valid, corrupt].map((_id, i) => ({
        _id, restaurantId: a, branchId: a1, userId: i ? identities.foreign : identities.worker,
        employeeCode: 'EMP-' + i, createdBy: i ? identities.foreignOwner : identities.owner, status: 'active',
    })));
    await ShiftModel.collection.insertMany([ownShift, foreignShift].map((_id, i) => ({
        _id, name: i ? 'Foreign shift' : 'Own shift', restaurantId: i ? b : a, branchId: i ? b1 : a1,
    })));
    await ShiftAssignmentModel.collection.insertOne({ _id: assignment, staffProfileId: valid,
        restaurantId: a, branchId: a1, userId: identities.worker, shiftId: ownShift,
        effectiveFrom: new Date(0), effectiveTo: null, isActive: true });
});
test('scoped HR list and detail enforce ownership again on populated accounts and both shift joins', async () => {
    const detail = await request('owner', 'GET', '/api/staff/' + valid, { branch: a1 });
    assert.equal(detail.status, 200);
    assert.equal(detail.json.data.userId._id, String(identities.worker));
    assert.equal((await request('owner', 'GET', '/api/staff/' + corrupt, { branch: a1 })).status, 404);
    async function listed() {
        const res = await request('owner', 'GET', '/api/v1/staff', { branch: a1 });
        assert.equal(res.status, 200);
        assert.ok(!JSON.stringify(res.json).includes('foreign@example.test'));
        return res.json.data.staff.find(staff => staff._id === String(valid));
    }
    assert.equal((await listed()).currentShift.shift.name, 'Own shift');
    await ShiftAssignmentModel.updateOne({ _id: assignment }, { shiftId: foreignShift });
    assert.equal((await listed()).currentShift, undefined);
    await ShiftAssignmentModel.updateOne({ _id: assignment }, { shiftId: ownShift, restaurantId: b, branchId: b1 });
    assert.equal((await listed()).currentShift, undefined);
});
test('role permissions require a matching tenant and branch, including marked system roles', async () => {
    const role = id();
    await Roles.collection.insertOne({ _id: role, name: 'fixture', isActive: true, isSystem: true,
        restaurantId: b, branchId: null, permissions: ['restaurant.view'] });
    await User.updateOne({ _id: identities.manager }, { roleRef: role });
    const read = () => request('manager', 'GET', '/api/restaurants/' + a, { branch: a1 });
    assert.equal((await read()).status, 403);
    await Roles.updateOne({ _id: role }, { restaurantId: a, branchId: a2 });
    assert.equal((await read()).status, 403);
    await Roles.updateOne({ _id: role }, { branchId: a1 });
    assert.equal((await read()).status, 200);
    await Roles.updateOne({ _id: role }, { branchId: null });
    assert.equal((await read()).status, 200);
    await Roles.updateOne({ _id: role }, { isActive: false });
    assert.equal((await read()).status, 403);
});
test('a worker cannot derive an assigned branch through another account’s staff profile', async () => {
    await User.updateOne({ _id: identities.manager }, { branchId: null, staffProfileId: valid });
    assert.equal((await request('manager', 'GET', '/api/staff/' + valid)).status, 403);
});
