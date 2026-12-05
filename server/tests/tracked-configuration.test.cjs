const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

test('the Git index excludes private environment files and deployment variants are ignored', () => {
    const cwd = path.resolve(__dirname, '../..');
    const git = args => execFileSync('git', args, { cwd, encoding:'utf8', windowsHide:true });
    const tracked = git(['ls-files', '--cached', '-z']).split('\0');
    const privateEnv = /(?:^|\/)\.env(?:$|\.(?!(?:example|sample|template)$).+)/;
    assert.deepEqual(tracked.filter(file => privateEnv.test(file)), []);
    const privatePaths = ['.env', 'admin/.env', 'client/.env', 'server/.env', 'server/.env.production', 'client/.env.staging'];
    assert.deepEqual(git(['check-ignore','--no-index','--',...privatePaths]).trimEnd().split(/\r?\n/),privatePaths);
});
