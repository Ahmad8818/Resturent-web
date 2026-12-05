import { readdirSync } from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

export function loadApplicationModels() {
    const extension = path.extname(__filename);
    for (const group of ['models', 'modules']) {
        const directory = path.resolve(__dirname, '..', group);
        const suffix = group === 'models' ? extension : '.model' + extension;
        for (const file of readdirSync(directory, { recursive: true, encoding: 'utf8' })) {
            if (file.endsWith(suffix) && !file.endsWith('.d.ts')) require(path.join(directory, file));
        }
    }
}

export async function verifyApplicationIndexes() {
    const db = mongoose.connection.db;
    if (!db) throw new Error('Database is disconnected.');
    const collections = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map(row => row.name));
    const missing = new Set<string>();
    for (const name of mongoose.modelNames()) {
        const model = mongoose.model(name);
        if (model.modelName === 'LoyaltyProgram' && collections.has(model.collection.name)) {
            const indexes = await model.collection.indexes();
            if (indexes.some(index => index.unique && Object.keys(index.key).length === 1 && index.key.userId)) {
                throw new Error('Legacy unique loyalty user index requires reviewed reconciliation.');
            }
        }
        if (!collections.has(model.collection.name) || (await model.diffIndexes()).toCreate.length) {
            missing.add(model.collection.name);
        }
    }
    if (missing.size) throw new Error('Missing required collections or indexes: ' + [...missing].sort().join(', '));
}
