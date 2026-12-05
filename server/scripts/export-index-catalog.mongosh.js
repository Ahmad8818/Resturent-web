// Run in mongosh on the explicitly selected application database using a read-only account.
const outputPath = process.env.RMS_INDEX_CATALOG_PATH;
if (!outputPath) throw new Error('Set RMS_INDEX_CATALOG_PATH to a new local JSON file.');
if (['admin', 'config', 'local'].includes(db.getName())) {
    throw new Error('Select the application database before exporting its catalog.');
}
const catalog = Object.create(null);
for (const { name } of db.getCollectionInfos({ type: 'collection' }, true)) {
    if (!name.startsWith('system.')) catalog[name] = db.getCollection(name).getIndexes();
}
// Shell startup warnings can appear on stdout even with --quiet. Keep them outside the catalog.
require('node:fs').writeFileSync(outputPath, EJSON.stringify(catalog, null, 2, { relaxed: true }), { flag: 'wx' });
