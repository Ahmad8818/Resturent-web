const fs = require('node:fs');
const { isDeepStrictEqual } = require('node:util');
const mongoose = require('mongoose');
const { isolatedDatabase, closeDatabase } = require('../tests/helpers/replica-set.cjs');

const { loadApplicationModels: loadModels } = require('../src/config/databaseIndexes');

async function fixtureCatalog() {
    const catalog = {};
    for (const name of mongoose.modelNames()) {
        const model = mongoose.model(name);
        await model.init();
        catalog[model.collection.name] = await model.collection.indexes();
    }
    return catalog;
}

function byName(indexes) {
    const result = new Map();
    for (const index of indexes) {
        if (!index || typeof index.name !== 'string' || !index.key || typeof index.key !== 'object' ||
            Array.isArray(index.key) || !Object.keys(index.key).length || result.has(index.name))
            throw new Error('Invalid or duplicate index metadata.');
        // Compound key order matters. Physical index format, namespace and build flags vary by server.
        const {name, key, v, ns, background, ...options} = index;
        result.set(name,{key:Object.entries(key),options});
    }
    return result;
}

function compareCatalogs(expected, observed) {
    if (!observed || Array.isArray(observed) || typeof observed !== 'object') throw new Error('Expected a collection-to-index-list JSON object.');
    const findings = [];
    for (const collection of new Set([...Object.keys(expected), ...Object.keys(observed)])) {
        const actual = observed[collection];
        if (actual !== undefined && !Array.isArray(actual)) throw new Error('Invalid index list for ' + collection);
        if (!Object.hasOwn(observed,collection)) findings.push({collection, difference:'missing collection'});
        else if (!Object.hasOwn(expected,collection)) findings.push({collection, difference:'additional collection'});
        else {
            const declared = byName(expected[collection]), deployed = byName(actual);
            for (const index of new Set([...declared.keys(),...deployed.keys()])) {
                if (!deployed.has(index)) findings.push({collection,index,difference:'missing index'});
                else if (!declared.has(index)) findings.push({collection,index,difference:'additional index'});
                else if (!isDeepStrictEqual(declared.get(index),deployed.get(index))) findings.push({collection,index,difference:'key or options differ'});
            }
        }
    }
    return findings;
}

async function main() {
    const file = process.argv[2];
    if (!file || process.argv.length !== 3) throw new Error('Pass one offline index-catalog JSON file.');
    const observed = JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
    loadModels();
    try {
        // The only connection this command opens is the fixture it starts on loopback.
        await isolatedDatabase();
        const expected = await fixtureCatalog();
        const findings = compareCatalogs(expected,observed);
        console.log(JSON.stringify({collections:Object.keys(expected).length, findings},null,2));
        if (findings.length) process.exitCode = 1;
    } finally {
        await closeDatabase();
    }
}
module.exports = {loadModels,fixtureCatalog,compareCatalogs};
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 2; });
