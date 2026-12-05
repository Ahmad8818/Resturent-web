const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { initializeApp, deleteApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { tenantApi } = require('./helpers/tenant-api.cjs');
const auth = require('../src/routes/authRoutes').default;
const mailer = require('../src/utils/email');
const User = require('../src/models/User').default;
const { generateAccessToken, generateRefreshToken } = require('../src/utils/generateToken');
const { authLimiter, googleLimiter, resetLimiter } = require('../src/middleware/rateLimiter');

const f = tenantApi({ '/auth': auth });
const post = (route, body) => f.request(null, 'POST', '/api/auth/' + route, { body });
const me = token => f.request(null, 'GET', '/api/auth/me', { headers: { authorization: 'Bearer ' + token } });
const password = 'PreviousTest123';
const newPassword = 'ReplacementTest123';
const future = () => new Date(Date.now() + 60000);
const makeUser = (email, fields = {}) => User.create({ email, name: 'Test staff', password, ...fields });
const claims = (email, subject = 'google-subject') => ({ email, email_verified: true,
    firebase: { sign_in_provider: 'google.com', identities: { 'google.com': [subject] } } });
const mailedCode = mock => mock.mock.calls.at(-1).arguments[0].html.match(/>(\d{6})</)[1];
const google = (idToken, otp) => post('google', { idToken, otp });
let app;
before(() => {
    process.env.JWT_REFRESH_SECRET = randomBytes(32).toString('hex');
    app = initializeApp({ projectId: 'offline-test' });
});
after(async () => { if (app) await deleteApp(app); });
beforeEach(() => {
    for (const limiter of [authLimiter, googleLimiter, resetLimiter]) limiter.resetKey('127.0.0.1');
});

test('emailed reset OTP verifies the mailbox, changes the password once and invalidates existing sessions', async t => {
    const mail = t.mock.method(mailer, 'sendEmail', async () => {});
    const email = 'pending@example.test';
    const user = await makeUser(email, { failedLoginAttempts: 4, lockUntil: future() });
    const oldAccess = generateAccessToken(user._id);
    const oldRefresh = generateRefreshToken(user._id);
    await User.updateOne({ _id: user._id }, { refresh_token: oldRefresh });
    assert.equal((await post('login', { email, password })).status, 401);
    assert.equal((await post('forgot-password', { email })).status, 200);
    assert.equal(mail.mock.calls[0].arguments[0].to, email);
    const reset = () => post('reset-password', { email, otp: mailedCode(mail), newPassword });
    const responses = await Promise.all([reset(), reset()]);
    assert.deepEqual(responses.map(r => r.status).sort(), [200, 400]);
    const stored = await User.findById(user._id).select('+otpPurpose +password');
    assert.equal(stored.verify_email, true);
    assert.equal(stored.otpPurpose, undefined);
    assert.equal(stored.otp, null);
    assert.equal(stored.refresh_token, '');
    assert.equal(stored.sessionVersion, 1);
    assert.equal(stored.lockUntil, null);
    assert.equal(stored.failedLoginAttempts, 0);
    assert.notEqual(stored.password, newPassword);
    assert.equal((await me(oldAccess)).status, 401);
    assert.equal((await post('login', { email, password })).status, 401);
    const login = await post('login', { email, password: newPassword });
    assert.equal(login.status, 200);
    assert.equal((await me(login.json.data.accessToken)).status, 200);
    assert.equal((await post('refresh-token', { refreshToken: oldRefresh })).status, 401);
});

test('reset rejects verification codes, wrong or expired reset codes and suspended accounts', async () => {
    const email = 'invalid@example.test';
    const otp = '432198';
    const user = await makeUser(email, { otp, otpPurpose: 'verify', otpExpires: future() });
    const reset = code => post('reset-password', { email, otp: code, newPassword });
    assert.equal((await reset(otp)).status, 400);
    await User.updateOne({ _id: user._id }, { otpPurpose: 'reset' });
    assert.equal((await reset('111111')).status, 400);
    await User.updateOne({ _id: user._id }, { otpExpires: new Date(0) });
    assert.equal((await reset(otp)).status, 400);
    await User.updateOne({ _id: user._id }, { otpExpires: future(), status: 'Suspended' });
    assert.equal((await reset(otp)).status, 400);
    const stored = await User.findById(user._id).select('+password');
    assert.equal(stored.verify_email, false);
    assert.ok(await stored.comparePassword(password));
});

test('verified Google Gmail claim preserves staff scope and retires pending credentials', async t => {
    const email = 'staff-fixture@gmail.com';
    const user = await makeUser(email, { role: 'manager', restaurantId: f.a, branchId: f.a1,
        otp: '123456', otpPurpose: 'verify', otpExpires: future() });
    const oldRefresh = generateRefreshToken(user._id);
    await User.updateOne({ _id: user._id }, { refresh_token: oldRefresh });
    t.mock.method(getAuth(app), 'verifyIdToken', async token => claims(email, token));
    const result = await google('google-A');
    assert.equal(result.status, 200);
    const staff = result.json.data.user;
    assert.deepEqual([staff._id, staff.role, staff.restaurantId, staff.branchId],
        [String(user._id), 'manager', String(f.a), String(f.a1)]);
    assert.equal((await me(result.json.data.accessToken)).status, 200);
    assert.equal((await post('login', { email, password })).status, 401);
    assert.equal((await post('verify-email', { email, otp: '123456' })).status, 400);
    assert.equal((await post('refresh-token', { refreshToken: oldRefresh })).status, 401);
    assert.equal((await me(generateAccessToken(user._id))).status, 401);
    assert.equal((await google('google-B')).status, 401);
    assert.equal((await google('google-A')).status, 200);
});

test('third-party mailbox linking binds the current code to the verified Google identity and preserves a verified password', async t => {
    const email = 'external@example.test';
    const user = await makeUser(email, { verify_email: true, signUpWithGoogle: true });
    const mail = t.mock.method(mailer, 'sendEmail', async () => {});
    t.mock.method(getAuth(app), 'verifyIdToken', async token => claims(email, token));
    const challenge = await google('google-A');
    assert.equal(challenge.json.code, 'GOOGLE_LINK_CODE_REQUIRED');
    assert.equal(challenge.headers.has('set-cookie'), false);
    const code = mailedCode(mail);
    assert.equal((await google('google-B', code)).status, 400);
    await User.updateOne({ _id: user._id }, { 'googleLinkChallenge.expiresAt': new Date(0) });
    assert.equal((await google('google-A', code)).status, 400);
    assert.equal((await google('google-A')).json.code, 'GOOGLE_LINK_CODE_REQUIRED');
    const linked = await google('google-A', mailedCode(mail));
    assert.equal(linked.status, 200);
    assert.equal((await google('google-A')).status, 200);
    assert.equal(mail.mock.callCount(), 2);
    assert.equal((await post('login', { email, password })).status, 200);
    const profile = (await me(linked.json.data.accessToken)).json.data;
    assert.equal(profile.googleSubject, undefined);
    assert.equal(profile.googleLinkChallenge, undefined);
    assert.equal((await User.findById(user._id).select('+googleLinkChallenge')).googleLinkChallenge, undefined);
});

test('only a verified Google provider can sign in and suspension remains effective', async t => {
    const email = 'other-fixture@gmail.com';
    t.mock.method(getAuth(app), 'verifyIdToken', async token => {
        const data = claims(email);
        if (token === 'bad') throw new Error('Invalid test token');
        if (token === 'unverified') data.email_verified = false;
        if (token === 'other') data.firebase.sign_in_provider = 'password';
        return data;
    });
    for (const token of ['bad', 'unverified', 'other']) assert.equal((await google(token)).status, 401);
    assert.equal(await User.countDocuments({ email }), 0);
    const registered = await google('valid');
    assert.equal(registered.status, 200);
    assert.equal(registered.json.data.user.role, 'user');
    await User.updateOne({ email }, { status: 'Suspended' });
    assert.equal((await google('valid')).status, 401);
});

test('staff Google sign-in requires an existing eligible assignment before creating or linking an account', async t => {
    t.mock.method(getAuth(app), 'verifyIdToken', async email => claims(email));
    const staffLogin = email => post('google', { idToken: email, portal: 'staff' });
    const unknown = 'unknown-staff@gmail.com';
    assert.equal((await staffLogin(unknown)).json.code, 'STAFF_ACCESS_DENIED');
    assert.equal(await User.countDocuments({ email: unknown }), 0);
    const customer = await makeUser('customer-staff@gmail.com', { verify_email:true });
    assert.equal((await staffLogin(customer.email)).json.code, 'STAFF_ACCESS_DENIED');
    assert.equal((await User.findById(customer._id)).signUpWithGoogle, false);
    const manager = await makeUser('eligible-staff@gmail.com', { role:'manager', branchId:f.a1, restaurantId:f.a });
    const result = await staffLogin(manager.email);
    assert.equal(result.status, 200);
    assert.equal(result.json.data.user.verify_email, true);
    assert.equal(result.json.data.user._id, String(manager._id));
});
