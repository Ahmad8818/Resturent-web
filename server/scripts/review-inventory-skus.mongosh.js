// Run with mongosh against a restored application database using a read-only account.
const output = process.env.RMS_SKU_REVIEW_PATH;
if (!output) throw new Error('Set RMS_SKU_REVIEW_PATH to a new local JSON file.');
const collectionName = 'inventoryitems';
if (['admin', 'config', 'local'].includes(db.getName()) ||
    !db.getCollectionInfos({name: collectionName, type: 'collection'}, true).length) {
    throw new Error('Select the restored application database containing inventoryitems.');
}

// Group on the stored string with the collection's default collation, just like the declared SKU index.
const rows = db.getCollection(collectionName).aggregate([
    { $project: {
        sku: { $cond: [{ $eq: [{ $type: '$sku' }, 'string'] }, '$sku', null] },
        owner: { $cond: [{ $eq: [{ $type: '$restaurantId' }, 'objectId'] }, '$restaurantId', null] },
    } },
    { $group: {
        _id: '$sku', count: { $sum: 1 },
        firstOwner: { $min: '$owner' }, lastOwner: { $max: '$owner' },
        invalidOwners: { $sum: { $cond: [{ $eq: ['$owner', null] }, 1, 0] } },
    } },
    { $set: { validSku: { $and: [{ $ne: ['$_id', null] }, { $ne: ['$_id', ''] }] } } },
    { $group: {
        _id: null,
        documents: { $sum: '$count' },
        duplicateSkuGroups: { $sum: { $cond: [{ $and: ['$validSku', { $gt: ['$count', 1] }] }, 1, 0] } },
        crossTenantSkuGroups: { $sum: { $cond: [{ $and: ['$validSku', { $ne: ['$firstOwner', '$lastOwner'] }] }, 1, 0] } },
        invalidSkuDocuments: { $sum: { $cond: ['$validSku', 0, '$count'] } },
        invalidOwnerDocuments: { $sum: '$invalidOwners' },
    } },
    { $unset: '_id' },
], { allowDiskUse: true }).toArray();

const counts = rows[0] ?? { documents: 0, duplicateSkuGroups: 0, crossTenantSkuGroups: 0, invalidSkuDocuments: 0, invalidOwnerDocuments: 0 };
let status = 'clear';
if (!counts.documents) status = 'empty';
else if (counts.duplicateSkuGroups || counts.invalidSkuDocuments || counts.invalidOwnerDocuments) status = 'review_required';
const report = { collection: collectionName, checkedAt: new Date().toISOString(), status, ...counts };
require('node:fs').writeFileSync(output, EJSON.stringify(report, null, 2, { relaxed: true }), { flag: 'wx' });
