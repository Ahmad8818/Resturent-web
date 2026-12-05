const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { mkdtemp, rm, realpath, access } = require('node:fs/promises');
const { readFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { createServer } = require('node:http');
const { once } = require('node:events');
const { execFile } = require('node:child_process');
const run = require('node:util').promisify(execFile);

function recoveryEntry(project, projectDir) {
    const admin = project === 'admin';
    const fixture = readFileSync(path.join(__dirname, 'helpers/browser-auth-recovery.jsx'), 'utf8');
    return {
        stdin: { loader: 'jsx', resolveDir: projectDir, contents:
            `import { AuthProvider } from './src/context/${admin ? 'AuthContext' : 'AuthProvider'}';
             import api from './src/${admin ? 'services/authApi' : 'config/api'}';\n` + fixture },
        plugins: [{ name: 'offline-google-popup', setup(build) {
            build.onResolve({ filter: /^(?:\.\.\/config\/firebase|@firebase\/auth)$/ }, args => ({
                path: args.path, namespace: 'offline-google',
            }));
            build.onLoad({ filter: /.*/, namespace: 'offline-google' }, () => ({ contents:
                "export const auth = {}, googleProvider = {}; export async function signInWithPopup() {" +
                "return {user:{email:'guest@example.test',getIdToken:async () => 'fixture-id-token'}};}" }));
        } }],
    };
}

for (const project of ['admin', 'client']) {
  for (const suite of ['scope', 'refresh', 'recovery', ...(project === 'admin' ? ['staff-login', 'refund', 'currency'] : ['receipt'])]) {
    test(project + ' isolated browser ' + suite + ' contracts', async () => {
        const projectDir = path.resolve(__dirname, '../../' + project);
        const build = require(require.resolve('esbuild', { paths: [projectDir] })).build;
        const entry = suite === 'recovery' ? recoveryEntry(project, projectDir) :
            suite !== 'refresh' ? {entryPoints:[path.join(projectDir, 'tests', suite + '-contract.tsx')]} :
            {stdin:{resolveDir:projectDir,contents:`
                import axios from 'axios';
                import client from './src/config/api';
                import { verifyRefresh } from '../server/tests/helpers/browser-refresh.mjs';
                ${project === 'admin' ? "import second from './src/services/authApi';" : "import {apiClient as second} from './src/services/api';"}
                verifyRefresh(axios,client,second,'${project}').then(()=>document.querySelector('#evidence').textContent='PASS')
                    .catch(error=>document.querySelector('#evidence').textContent=error.message);
            `}};
        const { outputFiles } = await build({ ...entry,
            tsconfig: path.join(projectDir, project === 'client' ? 'tsconfig.app.json' : 'tsconfig.json'),
            bundle: true, write: false, jsx: 'automatic', platform: 'browser',
            define: { 'import.meta.env': JSON.stringify({ VITE_API_URL: '/api/v1' }), 'process.env.NODE_ENV': '"production"' } });
        const html = '<!doctype html><div id="root"></div><output id="evidence"></output><script src="/fixture.js"></script>';
        const server = createServer((req, res) => {
            res.setHeader('Content-Security-Policy', "default-src 'self'; connect-src 'self'; script-src 'self'; style-src 'unsafe-inline'");
            if (req.url === '/fixture.js') res.writeHead(200, {'Content-Type':'text/javascript'}).end(outputFiles[0].contents);
            else if (req.url.startsWith('/?')) res.writeHead(200, {'Content-Type':'text/html'}).end(html);
            else res.writeHead(404).end();
        });
        const executable = process.env.RMS_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
        await access(executable);
        const parent = await realpath(tmpdir());
        const profile = await mkdtemp(path.join(parent, 'rms-ui-'));
        try {
            server.listen(0, '127.0.0.1');
            await once(server, 'listening');
            const { stdout } = await run(executable, ['--headless','--disable-gpu','--no-first-run','--disable-extensions',
                '--disable-background-networking','--disable-sync','--disable-component-update','--disable-default-apps',
                '--user-data-dir=' + profile, '--virtual-time-budget=15000', '--dump-dom',
                'http://127.0.0.1:' + server.address().port + '/?restaurantSlug=alpha'],
                { windowsHide: true, timeout: 60000, maxBuffer: 1000000 });
            assert.equal(stdout.match(/<output id="evidence">([^<]*)<\/output>/)?.[1], 'PASS');
        } finally {
            if (server.listening) await new Promise(resolve => server.close(resolve));
            const target = await realpath(profile);
            assert.equal(path.dirname(target), parent);
            assert.match(path.basename(target), /^rms-ui-/);
            await rm(target, { recursive: true, force: true, maxRetries: 8, retryDelay: 180 });
        }
    });
  }
}
