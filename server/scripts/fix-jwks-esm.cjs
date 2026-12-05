const { readFileSync, writeFileSync } = require('node:fs');
const { createRequire } = require('node:module');
const { dirname, join } = require('node:path');

// Firebase Admin 14.5.1 uses jwks-rsa 4.1.0, whose synchronous require of jose 6
// fails in Vercel runtimes without require(ESM). Keep the locked crypto dependency
// and load it through native import inside the asynchronous JWKS and Passport paths.
const fromFirebase = createRequire(require.resolve('firebase-admin/auth'));
const sourceDirectory = dirname(fromFirebase.resolve('jwks-rsa'));
const version = JSON.parse(readFileSync(join(sourceDirectory, '..', 'package.json'), 'utf8')).version;
const commonJsImport = "const jose = require('jose');";
const nativeImport = "const jose = await import('jose');";
const replacements = [
    ['utils.js', 'async function retrieveSigningKeys(jwks) {', 'async function retrieveSigningKeys(jwks) {', '  '],
    ['integrations/passport.js', 'return function secretProvider(req, rawJwtToken, cb) {',
        'return async function secretProvider(req, rawJwtToken, cb) {', '    '],
];
const patches = [];

for (const [relativeFile, before, after, indent] of replacements) {
    const file = join(sourceDirectory, relativeFile);
    const source = readFileSync(file, 'utf8');
    if (!source.includes(commonJsImport)) {
        if (version === '4.1.0' && !source.includes(nativeImport)) {
            throw new Error('The expected Firebase JWKS compatibility change is missing.');
        }
        continue;
    }
    const newline = source.includes('\r\n') ? '\r\n' : '\n';
    if (version !== '4.1.0' || !source.startsWith(commonJsImport + newline) || source.split(before).length !== 2) {
        throw new Error('Review the Firebase JWKS compatibility patch for the installed jwks-rsa release.');
    }
    patches.push([file, source.slice(commonJsImport.length + newline.length)
        .replace(before, `${after}${newline}${indent}${nativeImport}`)]);
}

for (const [file, source] of patches) writeFileSync(file, source);
if (patches.length) {
    console.log('Applied native jose import for Firebase Admin JWKS.');
}
