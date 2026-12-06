import 'dotenv/config';
import mongoose, { type PipelineStage } from 'mongoose';
import Branch from '../models/Branch';
import Restaurant from '../models/Restaurant';
import User from '../models/User';
import Loyalty from '../modules/loyalty/loyalty.model';

const objectIdType = (field: string) => ({ $eq: [{ $type: `$${field}` }, 'objectId'] });
const scoped = { $and: ['restaurantId', 'branchId', 'userId'].map(objectIdType) };
const unscoped = { $in: [{ $type: '$restaurantId' }, ['missing', 'null']] };

export async function inspectLoyaltyIndexes() {
    if (!await mongoose.connection.db?.listCollections({ name: Loyalty.collection.name }, { nameOnly: true }).hasNext()) {
        throw new Error('The loyalty collection is missing from the selected database.');
    }

    const legacyIndexes = (await Loyalty.collection.indexes())
        .filter(index => index.unique && Object.keys(index.key).length === 1 && Object.prototype.hasOwnProperty.call(index.key, 'userId'))
        .map(index => index.name);
    const missingIndexes = (await Loyalty.diffIndexes()).toCreate;
    const financialActivity = {
        $or: [
            ...['points', 'totalPointsEarned', 'pointsRedeemed', 'totalSpent', 'orderCount']
                .map(field => ({ $ne: [{ $ifNull: [`$${field}`, 0] }, 0] })),
            { $cond: [
                { $isArray: '$redeemHistory' },
                { $gt: [{ $size: '$redeemHistory' }, 0] },
                { $ne: [{ $ifNull: ['$redeemHistory', null] }, null] },
            ] },
        ],
    };

    async function count(pipeline: PipelineStage[]) {
        const [result] = await Loyalty.aggregate<{ rows: number }>([...pipeline, { $count: 'rows' }]).allowDiskUse(true);
        return result?.rows ?? 0;
    }

    const [unscopedRows, unscopedFinancialRows, malformedScopedRows, duplicateMemberships, invalidOwnershipRows] = await Promise.all([
        count([{ $match: { $expr: unscoped } }]),
        count([{ $match: { $expr: { $and: [unscoped, financialActivity] } } }]),
        count([{ $match: { $expr: { $not: [{ $or: [unscoped, scoped] }] } } }]),
        count([
            { $match: { $expr: scoped } },
            { $group: { _id: { restaurantId: '$restaurantId', branchId: '$branchId', userId: '$userId' }, rows: { $sum: 1 } } },
            { $match: { rows: { $gt: 1 } } },
        ]),
        count([
            { $match: { $expr: scoped } },
            { $lookup: { from: Restaurant.collection.name, localField: 'restaurantId', foreignField: '_id', pipeline: [{ $project: { _id: 1 } }], as: 'restaurant' } },
            { $lookup: { from: Branch.collection.name, localField: 'branchId', foreignField: '_id', pipeline: [{ $project: { restaurantId: 1 } }], as: 'branch' } },
            { $lookup: { from: User.collection.name, localField: 'userId', foreignField: '_id', pipeline: [{ $match: { role: 'user' } }, { $project: { restaurantId: { $ifNull: ['$restaurantId', null] } } }], as: 'customer' } },
            { $match: { $expr: { $not: [{ $and: [
                { $in: ['$restaurantId', '$restaurant._id'] },
                { $in: ['$restaurantId', '$branch.restaurantId'] },
                { $gt: [{ $size: { $setIntersection: ['$customer.restaurantId', [null, '$restaurantId']] } }, 0] },
            ] }] } } },
        ]),
    ]);

    return { legacyIndexes, missingIndexes, unscopedRows, unscopedFinancialRows, malformedScopedRows, duplicateMemberships, invalidOwnershipRows };
}

export async function reconcileLoyaltyIndexes() {
    const report = await inspectLoyaltyIndexes();
    if (report.unscopedFinancialRows || report.malformedScopedRows || report.duplicateMemberships || report.invalidOwnershipRows) {
        throw new Error('Loyalty records require ownership or balance review before replacing the legacy index. Run the read-only report.');
    }

    // Build the reviewed constraints first. Failure here leaves the legacy index in place.
    await Loyalty.createIndexes();
    if ((await Loyalty.diffIndexes()).toCreate.length) throw new Error('The required loyalty indexes are still missing.');
    for (const name of report.legacyIndexes) {
        if (!name) throw new Error('Legacy loyalty index has no usable name.');
        await Loyalty.collection.dropIndex(name);
    }
    return inspectLoyaltyIndexes();
}

async function main() {
    const [database, mode, ...extra] = process.argv.slice(2);
    if (!database || ['admin', 'config', 'local'].includes(database) || extra.length || (mode !== undefined && mode !== '--apply')) {
        throw new Error('Pass the selected application database name and optionally --apply.');
    }
    const uri = process.env.RMS_LOYALTY_MONGODB_URI;
    if (!uri) throw new Error('Set RMS_LOYALTY_MONGODB_URI for the intended database in your private shell.');
    await mongoose.connect(uri, { autoCreate: false, autoIndex: false });
    if (mongoose.connection.name !== database) throw new Error('The connection selects a different database from the supplied name.');
    const report = mode === '--apply' ? await reconcileLoyaltyIndexes() : await inspectLoyaltyIndexes();
    console.log(JSON.stringify({ mode: mode === '--apply' ? 'apply' : 'read-only', ...report }, null, 2));
}

if (require.main === module) {
    main().catch((error: unknown) => {
        console.error(error instanceof Error && error.constructor === Error ? error.message : 'Loyalty index operation failed. Check database access and index compatibility in your private shell.');
        process.exitCode = 1;
    }).finally(() => mongoose.disconnect());
}
