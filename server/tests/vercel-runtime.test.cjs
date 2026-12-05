const assert = require('node:assert/strict');
const { test } = require('node:test');
const { randomBytes } = require('node:crypto');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { createInterface } = require('node:readline');
const mongoose = require('mongoose');
const Stripe = require('stripe');
const { isolatedDatabase, closeDatabase } = require('./helpers/replica-set.cjs');
const { loadApplicationModels } = require('../src/config/databaseIndexes');

const secret = () => randomBytes(32).toString('hex');

async function runHandler(t, settings = {}) {
    const source = `const { createServer } = require('node:http');
        const handler = require('./src/vercel').default;
        const server = createServer(handler);
        server.listen(0, '127.0.0.1', () => console.log(server.address().port));`;
    const child = spawn(process.execPath, ['--no-experimental-require-module', '-r', 'ts-node/register/transpile-only', '-e', source], {
        env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP,
            TMP: process.env.TMP, NODE_ENV: 'production', DOTENV_CONFIG_PATH: 'nonexistent-synthetic-fixture.env', ...settings },
        windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    });
    child.stderr.resume();
    const exit = once(child, 'exit');
    t.after(async () => {
        if (child.exitCode === null && child.signalCode === null) child.kill();
        await exit;
    });
    const lines = createInterface({ input: child.stdout });
    for await (const line of lines) {
        if (/^\d+$/.test(line)) return 'http://127.0.0.1:' + line;
    }
    assert.fail('Loopback Vercel handler did not start');
}

test('Vercel liveness survives missing configuration and unauthorized cron does not initialize the app', async t => {
    const api = await runHandler(t);
    assert.equal((await fetch(api + '/api/health')).status, 200);
    assert.equal((await fetch(api + '/api/cron/stock-reservations')).status, 401);
    assert.equal((await fetch(api + '/api/ready')).status, 503);
    assert.equal((await fetch(api + '/api/users')).status, 503);
    assert.equal((await fetch(api + '/api/health')).status, 200);
});

test('Vercel serves concurrent cold requests, verifies raw Stripe signatures and runs authorized jobs', async t => {
    await isolatedDatabase();
    t.after(closeDatabase);
    loadApplicationModels();
    const models = mongoose.modelNames().map(name => mongoose.model(name));
    await Promise.all(models.map(model => model.init()));
    const webhookSecret = 'whsec_' + secret();
    const cronSecret = secret();
    const api = await runHandler(t, {
        MONGODB_URI: `mongodb://127.0.0.1:${mongoose.connection.port}/${mongoose.connection.name}?replicaSet=rms_test`,
        JWT_SECRET: secret(), JWT_REFRESH_SECRET: secret(), STRIPE_WEBHOOK_SECRET: webhookSecret,
        STRIPE_SECRET_KEY: 'sk_test_fixture', CRON_SECRET: cronSecret, VERCEL: '1',
        FRONTEND_URL: 'https://shop.example.test', ADMIN_URL: 'https://admin.example.test',
    });
    const ready = await Promise.all([fetch(api + '/api/ready'), fetch(api + '/api/ready')]);
    assert.deepEqual(ready.map(res => res.status), [200, 200]);
    assert.equal((await fetch(api + '/api/users')).status, 401);

    const cron = { headers: { authorization: `Bearer ${cronSecret}` } };
    for (const [route, expected] of [['stock-reservations', { cancelled: 0, failedBranches: 0 }],
        ['inventory-expiry', { expiredItems: 0, expiredBatches: 0 }]]) {
        const url = api + '/api/cron/' + route;
        assert.equal((await fetch(url)).status, 401);
        assert.equal((await fetch(url, { ...cron, method: 'POST' })).status, 405);
        const response = await fetch(url, cron);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), expected);
    }

    const body = JSON.stringify({ id: 'evt_fixture', type: 'provider.fixture', data: { object: {} } });
    const signature = new Stripe('sk_test_fixture').webhooks.generateTestHeaderString({ payload: body, secret: webhookSecret });
    for (const [header, status] of [[signature, 200], ['invalid', 400]]) {
        const response = await fetch(api + '/api/orders/stripe-webhook', { method: 'POST', body,
            headers: { 'content-type': 'application/json', 'stripe-signature': header } });
        assert.equal(response.status, status);
    }
});
