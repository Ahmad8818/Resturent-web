const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { cp, mkdtemp, rm, realpath } = require('node:fs/promises');
const { createServer } = require('node:net');
const { tmpdir } = require('node:os');
const path = require('node:path');
const mongoose = require('mongoose');
let dbDir, tempRoot, daemon, stopped, port;
const fixtureDirs = new Set();

async function isolatedDatabase() {
    const portProbe = createServer();
    portProbe.listen(0, '127.0.0.1');
    await once(portProbe, 'listening');
    port = portProbe.address().port;
    await new Promise((resolve, reject) => portProbe.close(err => err ? reject(err) : resolve()));
    tempRoot = await realpath(tmpdir());
    dbDir = await mkdtemp(path.join(tempRoot, 'rms-rms_test-'));
    fixtureDirs.add(dbDir);
    await startDaemon();
    const host = '127.0.0.1:' + port;
    const bootstrap = new mongoose.mongo.MongoClient('mongodb://' + host + '/?directConnection=true');
    try {
        await bootstrap.connect();
        const admin = bootstrap.db('admin');
        const opts = await admin.command({ getCmdLineOpts: 1 });
        assert.equal(await realpath(opts.parsed.storage.dbPath), await realpath(dbDir));
        await admin.command({ replSetInitiate: { _id: 'rms_test', members: [{ _id: 0, host }] } });
    } finally {
        await bootstrap.close();
    }
    await connectFixture();
}

async function startDaemon() {
    daemon = spawn('mongod', ['--dbpath', dbDir, '--port', String(port), '--bind_ip', '127.0.0.1',
        '--replSet', 'rms_test', '--oplogSize', '32', '--wiredTigerCacheSizeGB', '0.25'],
        { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    stopped = new Promise(resolve => daemon.once('close', resolve));
    daemon.stderr.resume();
    await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Disposable mongod did not become ready')), 90000);
        function finish(fn, value) { clearTimeout(timer); fn(value); }
        daemon.once('error', err => finish(reject, err));
        daemon.once('exit', code => finish(reject, Error('Disposable mongod exited with code ' + code)));
        let log = '';
        daemon.stdout.on('data', data => {
            log += data.toString();
            if (log.includes('Waiting for connections')) finish(resolve);
            log = log.slice(-256);
        });
    });
}

async function connectFixture(provision = true) {
    await mongoose.connect('mongodb://127.0.0.1:' + port + '/rms_test_regression?replicaSet=rms_test', {
        serverSelectionTimeoutMS: 30000, autoIndex: provision, autoCreate: provision,
    });
}
// Rehearse an offline filesystem backup using only the daemon created in this process.
async function restoreColdCopy() {
    assert.ok(daemon && fixtureDirs.has(dbDir));
    const admin = mongoose.connection.db.admin();
    const opts = await admin.command({ getCmdLineOpts: 1 });
    assert.equal(await realpath(opts.parsed.storage.dbPath), await realpath(dbDir));
    assert.equal(opts.parsed.net.bindIp, '127.0.0.1');
    const source = dbDir;
    try { await admin.command({ shutdown: 1, force: true, timeoutSecs: 1 }); }
    catch (error) { if (error.name !== 'MongoNetworkError' && error.code !== 11600) throw error; }
    await stopped;
    assert.equal(daemon.exitCode, 0, 'Cold backup requires a clean shutdown');
    await mongoose.disconnect();
    dbDir = await mkdtemp(path.join(tempRoot, 'rms-rms_test-'));
    fixtureDirs.add(dbDir);
    await cp(source, dbDir, { recursive: true });
    await startDaemon();
    await connectFixture(false);
    const restored = await mongoose.connection.db.admin().command({ getCmdLineOpts: 1 });
    assert.equal(await realpath(restored.parsed.storage.dbPath), await realpath(dbDir));
}

async function closeDatabase() {
    try {
        await mongoose.disconnect();
    } finally {
        if (daemon && daemon.exitCode === null && daemon.signalCode === null) daemon.kill();
        if (stopped) await stopped;
        for (const directory of fixtureDirs) {
            const target = await realpath(directory);
            assert.equal(path.dirname(target), tempRoot);
            assert.match(path.basename(target), /^rms-rms_test-/);
            await rm(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
        }
    }
}
module.exports = { isolatedDatabase, closeDatabase, restoreColdCopy };
