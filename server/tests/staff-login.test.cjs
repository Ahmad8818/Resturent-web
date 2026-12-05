const { before, beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { tenantApi } = require('./helpers/tenant-api.cjs');
const User = require('../src/models/User').default;
const Staff = require('../src/modules/staff/staff.model').default;
const mailer = require('../src/utils/email');
const { authLimiter, staffVerificationLimiter } = require('../src/middleware/rateLimiter');
const { generateAccessToken } = require('../src/utils/generateToken');
const f = tenantApi({ '/auth': require('../src/routes/authRoutes').default });
const password = 'FixturePass123';
const post = (path, body) => f.request(null, 'POST', '/api/auth/' + path, { body });
const login = (email, extra) => post('login', { email, password, portal: 'staff', ...extra });
const profile = token => f.request(null, 'GET', '/api/auth/staff/me', { headers: { authorization: 'Bearer ' + token } });
const create = (email, fields = {}) => User.create({ name: 'Fixture manager', email, password,
    role: 'manager', restaurantId: f.a, branchId: f.a1, ...fields });
const code = mail => mail.mock.calls.at(-1).arguments[0].html.match(/>(\d{6})</)[1];
before(() => { process.env.JWT_REFRESH_SECRET = randomBytes(32).toString('hex'); });
beforeEach(() => { for (const limiter of [authLimiter, staffVerificationLimiter]) limiter.resetKey('127.0.0.1'); });

test('eligible manager verifies once after password proof, resends and enters their own branch', async t => {
    const mail = t.mock.method(mailer, 'sendEmail', async () => {});
    const email = 'pending-manager@example.test';
    const user = await create(email);
    const wrong = await login(email, { password: 'incorrect' });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.json.code, undefined);
    assert.equal(mail.mock.callCount(), 0);
    const pending = await login(email);
    assert.equal(pending.status, 401);
    assert.equal(pending.json.code, 'STAFF_EMAIL_VERIFICATION_REQUIRED');
    assert.equal(pending.headers.has('set-cookie'), false);
    const first = { email, challenge: pending.json.data.challenge };
    const firstOtp = code(mail);
    const resent = await post('staff/resend-verification', first);
    assert.equal(resent.status, 200);
    const latest = { email, challenge: resent.json.data.challenge };
    const otp = code(mail);
    assert.equal((await post('staff/verify-email', { ...first, otp: firstOtp })).status, 400);
    assert.equal((await post('staff/verify-email', { ...latest, otp: '000000' })).status, 400);
    const verified = await post('staff/verify-email', { ...latest, otp });
    assert.equal(verified.status, 200);
    assert.equal(verified.json.data.user.verify_email, true);
    assert.equal(verified.json.data.user.branchId, String(f.a1));
    assert.equal((await profile(verified.json.data.accessToken)).status, 200);
    assert.equal((await post('staff/verify-email', { ...latest, otp })).status, 400);
    assert.equal((await profile(generateAccessToken(user._id))).status, 401);
    assert.equal((await login(email)).status, 200);
    assert.equal(mail.mock.callCount(), 2);
});

test('customer, unsupported role and unassigned staff cannot start panel verification; storefront customers can sign in', async t => {
    const mail = t.mock.method(mailer, 'sendEmail', async () => {});
    for (const [name, fields] of [['customer', { role:'user', verify_email:true }], ['cashier', { role:'cashier' }],
        ['unassigned', { branchId:null }], ['mismatch', { branchId:f.b1 }]]) {
        const email = name + '-panel@example.test';
        const user = await create(email, fields);
        const response = await login(email);
        assert.equal(response.status, 403);
        assert.equal(response.json.code, 'STAFF_ACCESS_DENIED');
        assert.equal(response.headers.has('set-cookie'), false);
        if (name === 'customer') {
            assert.equal((await profile(generateAccessToken(user._id))).status, 403);
            assert.equal((await post('login', { email, password })).status, 200);
        }
    }
    assert.equal(mail.mock.callCount(), 0);
});

test('suspension during verification and terminated legacy profiles block sign-in and session reuse', async t => {
    const mail = t.mock.method(mailer, 'sendEmail', async () => {});
    const email = 'blocked-manager@example.test';
    const user = await create(email);
    const pending = await login(email);
    await User.updateOne({ _id:user._id }, { status:'Suspended' });
    const denied = await post('staff/verify-email', { email, challenge:pending.json.data.challenge, otp:code(mail) });
    assert.equal(denied.json.code, 'STAFF_ACCESS_DENIED');
    assert.equal((await User.findById(user._id)).verify_email, false);
    await User.updateOne({ _id:user._id }, { status:'Active', verify_email:true });
    const valid = await login(email);
    assert.equal(valid.status, 200);
    const refreshToken = (await User.findById(user._id)).refresh_token;
    await Staff.collection.insertOne({ userId:user._id, restaurantId:f.a, branchId:f.a1, status:'terminated' });
    for (const response of [await login(email), await profile(valid.json.data.accessToken),
        await post('refresh-token', { refreshToken, portal:'staff' })]) {
        assert.equal(response.json.code, 'STAFF_ACCESS_DENIED');
        assert.equal(response.headers.has('set-cookie'), false);
    }
});
