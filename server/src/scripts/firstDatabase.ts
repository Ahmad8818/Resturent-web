import 'dotenv/config';
import mongoose from 'mongoose';
import { loadApplicationModels, verifyApplicationIndexes } from '../config/databaseIndexes';

async function prepare() {
    const [expected, ...extra] = process.argv.slice(2);
    if (!expected || extra.length || ['admin', 'local', 'config'].includes(expected)) {
        throw new Error('Pass the name of the empty application database.');
    }
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is required.');
    await mongoose.connect(uri, { autoCreate: false, autoIndex: false });
    const db = mongoose.connection.db;
    if (!db || db.databaseName !== expected) throw new Error('The selected database differs from the supplied name.');
    const topology = await db.admin().command({ hello: 1 });
    if (!topology.setName && topology.msg !== 'isdbgrid') throw new Error('A transaction-capable database is required.');
    loadApplicationModels();
    const models = mongoose.modelNames().map(name => mongoose.model(name));
    const allowed = new Set(models.map(model => model.collection.name));
    const existing = await db.listCollections({}, { nameOnly: true }).toArray();
    for (const { name } of existing) {
        if (!allowed.has(name) || await db.collection(name).findOne({}, { projection: { _id: 1 } })) {
            throw new Error('First-time provisioning requires an empty application database.');
        }
    }
    for (const model of models) {
        await model.createCollection();
        await model.createIndexes();
    }
    await verifyApplicationIndexes();
    console.log('Verified application collections and indexes on the selected empty database.');
}

prepare().catch((error: unknown) => {
    // Driver errors can include connection details. Expose only our precondition messages.
    console.error(error instanceof Error && error.constructor === Error ? error.message : 'Database provisioning failed.');
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
