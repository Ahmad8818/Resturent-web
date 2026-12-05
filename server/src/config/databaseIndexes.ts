import mongoose from 'mongoose';

export function loadApplicationModels() {
    // Static paths keep models discoverable by both the release build and Vercel file tracing.
    require('../models/AuditLog');
    require('../models/Branch');
    require('../models/CashDrawerShift');
    require('../models/Category');
    require('../models/Chef');
    require('../models/Counter');
    require('../models/Idempotency');
    require('../models/Restaurant');
    require('../models/Review');
    require('../models/Table');
    require('../models/TableBooking');
    require('../models/User');
    require('../models/VoidRefundLog');
    require('../models/WasteLog');
    require('../modules/attendance/attendance.model');
    require('../modules/coupon/coupon.model');
    require('../modules/deal/deal.model');
    require('../modules/delivery/delivery.model');
    require('../modules/inventory/inventory.model');
    require('../modules/inventory/inventoryLog.model');
    require('../modules/leave/leave.model');
    require('../modules/loyalty/loyalty.model');
    require('../modules/notification/notification.model');
    require('../modules/order/order.model');
    require('../modules/payroll/payroll.model');
    require('../modules/product/product.model');
    require('../modules/recipe/recipe.model');
    require('../modules/refund/refund.model');
    require('../modules/reports/export.model');
    require('../modules/role/permission.model');
    require('../modules/role/role.model');
    require('../modules/settings/settings.model');
    require('../modules/shift/shift.model');
    require('../modules/staff/staff.model');
    require('../modules/stock/stockLog.model');
    require('../modules/stock/stockReservation.model');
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
