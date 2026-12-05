// Run from the checkout after npm ci --omit=dev in the extracted server directory.
const assert = require('node:assert/strict');
const { execFile, spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { once } = require('node:events');
const { readFile, mkdtemp, rm, realpath } = require('node:fs/promises');
const { createServer } = require('node:http');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const run = require('node:util').promisify(execFile);
const mongoose = require('../server/node_modules/mongoose');
const { isolatedDatabase, closeDatabase } = require('../server/tests/helpers/replica-set.cjs');
const release = path.resolve(process.argv[2]);
const cwd = path.join(release, 'server');

async function listen(server) {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    return server.address().port;
}

async function freePort() {
    const server = createServer();
    const port = await listen(server);
    await new Promise(resolve => server.close(resolve));
    return port;
}

async function checkProxy(api) {
    const executable = process.env.RMS_TEST_CADDY;
    if (!executable) return;
    const shop = 'http://127.0.0.1:' + await freePort();
    const admin = 'http://127.0.0.1:' + await freePort();
    const env = { ...process.env, STOREFRONT_HOST: shop, ADMIN_HOST: admin,
        API_UPSTREAM: new URL(api).host, SITE_ROOT: release.replaceAll('\\', '/') };
    const { stdout } = await run(executable, ['adapt', '--config', path.join(release, 'Caddyfile'),
        '--adapter', 'caddyfile'], { env, windowsHide: true });
    const config = JSON.parse(stdout);
    config.admin = { disabled: true, config: { persist: false } };
    for (const server of Object.values(config.apps.http.servers)) {
        server.listen = server.listen.map(address => '127.0.0.1' + address);
    }
    const proxy = spawn(executable, ['run', '--config', '-'], { env, windowsHide: true, stdio: ['pipe','ignore','pipe'] });
    const closed = once(proxy, 'close');
    proxy.stderr.resume();
    proxy.stdin.end(JSON.stringify(config));
    try {
        let ready = false;
        for (let tries = 0; tries < 40 && !ready; tries++) {
            assert.equal(proxy.exitCode, null);
            try { ready = (await fetch(shop + '/api/ready')).status === 200; } catch { /* starting */ }
            if (!ready) await delay(250);
        }
        assert.ok(ready);
        for (const [url, title] of [[shop, 'Dinora'], [admin, 'Restaurant Admin Dashboard']]) {
            const html = await (await fetch(url + '/login')).text();
            assert.ok(html.includes('<title>' + title));
            const asset = html.match(/src="(\/assets\/[^"]+\.js)"/)[1];
            const bundle = await fetch(url + asset);
            assert.equal(bundle.status, 200);
            assert.match(bundle.headers.get('cache-control'), /immutable/);
            await bundle.body.cancel();
            assert.equal((await fetch(url + '/site-config.js')).headers.get('cache-control'), 'no-store');
            assert.equal((await fetch(url + '/assets/missing.js')).status, 404);
            assert.equal((await fetch(url + '/api/users')).status, 401);
        }
        console.log('Caddy served both deep links and versioned assets and proxied live API requests.');
    } finally {
        if (proxy.exitCode === null && !proxy.signalCode) proxy.kill();
        await closed;
    }
}

async function openPage(site, api, withGoogle, page = '/login') {
    const dir = path.join(release, site);
    const server = createServer(async (req, res) => {
        try {
            const pathname = new URL(req.url, 'http://localhost').pathname;
            if (pathname.startsWith('/api/')) {
                const upstream = await fetch(api + pathname);
                res.writeHead(upstream.status, { 'Content-Type': 'application/json' }).end(await upstream.text());
                return;
            }
            if (pathname === '/site-config.js' && withGoogle) {
                res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(
                    'window.DINORA_SITE={firebase:{apiKey:"fixture-key",authDomain:"example.invalid",projectId:"fixture",appId:"fixture"}}');
                return;
            }
            const file = pathname === page ? 'index.html' : pathname.slice(1);
            const resolved = path.resolve(dir, file);
            if (!resolved.startsWith(dir + path.sep)) { res.writeHead(404).end(); return; }
            const types = { '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.png':'image/png' };
            const bytes = await readFile(resolved);
            res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' }).end(bytes);
        } catch { res.writeHead(404).end(); }
    });
    const profile = await mkdtemp(path.join(tmpdir(), 'dinora-edge-'));
    try {
        const port = await listen(server);
        const browser = process.env.RMS_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
        const { stdout } = await run(browser, ['--headless','--disable-gpu','--no-first-run','--disable-extensions',
            '--disable-sync','--disable-background-networking','--disable-component-update',
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--user-data-dir=' + profile,
            '--virtual-time-budget=10000','--dump-dom','http://127.0.0.1:' + port + page],
            { windowsHide: true, timeout: 60000, maxBuffer: 2000000 });
        return stdout;
    } finally {
        if (server.listening) await new Promise(resolve => server.close(resolve));
        const target = await realpath(profile);
        assert.equal(path.dirname(target), await realpath(tmpdir()));
        assert.match(path.basename(target), /^dinora-edge-/);
        await rm(target, { recursive: true, maxRetries: 8, retryDelay: 200 });
    }
}

async function main() {
    let api, exit;
    await isolatedDatabase();
    try {
        const { host, port, name, db } = mongoose.connection;
        assert.equal(host, '127.0.0.1');
        assert.equal(name, 'rms_test_regression');
        const apiPort = await freePort();
        const env = {
            SystemRoot: process.env.SystemRoot, PATH: process.env.PATH, TEMP: tmpdir(), TMP: tmpdir(),
            NODE_ENV: 'production',
            DOTENV_CONFIG_PATH: 'nonexistent-synthetic-fixture.env',
            MONGODB_URI: 'mongodb://' + host + ':' + port + '/' + name + '?replicaSet=rms_test',
            BIND_HOST: host, PORT: String(apiPort), FRONTEND_URL: 'https://shop.example.test',
            ADMIN_URL: 'https://admin.example.test', STRIPE_SECRET_KEY: 'sk_test_offline_fixture',
            STRIPE_WEBHOOK_SECRET: 'whsec_' + randomBytes(32).toString('hex'),
            JWT_SECRET: randomBytes(32).toString('hex'), JWT_REFRESH_SECRET: randomBytes(32).toString('hex')
        };
        const options = { cwd, env, windowsHide: true, timeout: 60000 };
        const prepare = target => run(process.execPath, ['dist/scripts/firstDatabase.js', target], options);
        await assert.rejects(prepare('wrong_database'), /differs from the supplied name/);
        await assert.rejects(run(process.execPath, ['dist/server.js'], { ...options, env: { ...env, STRIPE_WEBHOOK_SECRET: '' } }), /Set STRIPE_WEBHOOK_SECRET/);
        await assert.rejects(run(process.execPath, ['dist/server.js'], options), /Missing required collections or indexes/);
        assert.equal((await db.listCollections().toArray()).length, 0);
        await prepare(name);
        await prepare(name);
        const count = (await db.listCollections().toArray()).length;
        assert.ok(count > 0);
        await db.collection('inventoryitems').insertOne({ restaurantId: new mongoose.Types.ObjectId(), sku: 'RELEASE-TEST' });
        await assert.rejects(prepare(name), /requires an empty application database/);
        await assert.rejects(run(process.execPath, ['dist/server.js'], { ...options, env: { ...env, JWT_REFRESH_SECRET: env.JWT_SECRET } }), /separate access and refresh/);
        const base = 'http://' + host + ':' + apiPort;
        async function startApi() {
            api = spawn(process.execPath, ['dist/server.js'], { ...options, timeout: 0, stdio: ['ignore','pipe','pipe'] });
            exit = once(api, 'exit');
            api.stdout.resume();
            api.stderr.resume();
            for (let tries = 0; tries < 160; tries++) {
                assert.equal(api.exitCode, null);
                try { if ((await fetch(base + '/api/ready')).status === 200) return; } catch { /* starting */ }
                await delay(250);
            }
            assert.fail('API must become ready');
        }
        await startApi();
        assert.equal((await fetch(base + '/api/health')).status, 200);
        assert.equal((await fetch(base + '/api/users')).status, 401);
        console.log('Packaged API passed startup guards, repeatable initialization for ' + count + ' collections, readiness and authentication.');
        await checkProxy(base);
        for (const site of ['storefront', 'admin']) {
            for (const withGoogle of [false, true]) {
                const html = await openPage(site, base, withGoogle);
                assert.match(html, /type="email"/);
                assert.match(html, /type="password"/);
                assert.equal(/>\s*(?:Continue with )?Google\s*</.test(html), withGoogle);
            }
            console.log(site + ' login rendered with and without Google configuration.');
        }
        for (const [page, title] of [['/terms', /Terms of Service/], ['/privacy', /Privacy Policy/]]) {
            const html = await openPage('storefront', base, false, page);
            assert.match(html, title);
            assert.match(html, /href="\/about"/);
        }
        console.log('Storefront policy deep links rendered from the archive.');
        api.kill();
        await exit;
        await startApi();
        assert.equal((await fetch(base + '/api/health')).status, 200);
        console.log('Packaged API recovered readiness after process restart.');
        await closeDatabase();
        assert.equal((await fetch(base + '/api/ready')).status, 503);
        assert.equal((await fetch(base + '/api/health')).status, 200);
        console.log('Readiness returned 503 after database shutdown while liveness returned 200.');
    } finally {
        if (api && api.exitCode === null && !api.signalCode) { api.kill(); await exit; }
        if (mongoose.connection.readyState !== 0) await closeDatabase();
    }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
