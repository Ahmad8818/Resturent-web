const { test } = require('node:test');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');

test('Firebase Admin and JWKS work when the runtime disables require of ES modules', () => {
    const result = execFileSync(process.execPath, ['--no-experimental-require-module', '-e', `
        const assert = require('node:assert/strict');
        const { generateKeyPairSync } = require('node:crypto');
        const { createRequire } = require('node:module');
        const entry = require.resolve('firebase-admin/auth');
        assert.equal(typeof require(entry).getAuth, 'function');
        const jwksClient = createRequire(entry)('jwks-rsa');
        const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
        const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'dinora-fixture', alg: 'RS256', use: 'sig' };
        const options = { cache: false, jwksUri: 'http://127.0.0.1:1', getKeysInterceptor: async () => [jwk] };
        const jwks = jwksClient(options);
        const token = require('jsonwebtoken').sign({}, privateKey, { algorithm: 'RS256', keyid: jwk.kid });
        const getPassportKey = jwksClient.passportJwtSecret(options);
        const passportKey = new Promise((resolve, reject) => getPassportKey({}, token, (err, key) => err ? reject(err) : resolve(key)));
        Promise.all([jwks.getSigningKey(jwk.kid), passportKey]).then(([key, passport]) => {
            const expected = publicKey.export({ type: 'spki', format: 'pem' }).trim();
            assert.equal(key.getPublicKey().trim(), expected);
            assert.equal(passport.trim(), expected);
            console.log('verified both signing key paths');
        }).catch(error => { console.error(error); process.exitCode = 1; });
    `], { cwd: path.resolve(__dirname, '..'), windowsHide: true, timeout: 15000, encoding: 'utf8' });
    assert.match(result, /verified both signing key paths/);
});
