import { settingsRepository } from './settings.repository';
import { UpdateSettingsDto } from './settings.schema';
import { AuthorizationScope } from '../../utils/authorizationScope';
import AppError from '../../utils/AppError';
import AuditLogModel from '../../models/AuditLog';
import { runTransactionWithRetry } from '../../utils/transaction';

class SettingsService {
    private tenant(scope: AuthorizationScope) {
        if (!scope.restaurantId || scope.mode === 'customer') throw new AppError('Restaurant scope required.', 403);
        return { restaurantId: scope.restaurantId, userId: scope.userId };
    }

    getSettings(scope: AuthorizationScope) {
        const { restaurantId, userId } = this.tenant(scope);
        return settingsRepository.getOrCreate(restaurantId, userId);
    }

    updateSettings(data: UpdateSettingsDto, scope: AuthorizationScope) {
        const tenant = this.tenant(scope);
        if ((data.currency !== undefined || data.checkoutRate) && scope.role !== 'admin')
            throw new AppError('Only the tenant administrator can change checkout currency settings.', 403);
        if (scope.role !== 'admin' && (scope.managerScope !== 'restaurant' || !scope.permissions.includes('settings.update'))) {
            throw new AppError('Restaurant settings permission required.', 403);
        }
        return runTransactionWithRetry(async session => {
            const before = await settingsRepository.getOrCreate(tenant.restaurantId, tenant.userId, session);
            const { checkoutRate, ...fields } = data;
            const rates = before.checkoutRates ?? [];
            if (checkoutRate && checkoutRate.currency !== fields.currency)
                throw new AppError('Submit the checkout terms and matching currency together.', 400);
            if (fields.currency && fields.currency !== 'PKR' && !checkoutRate && !rates.some(r => r.currency === fields.currency))
                throw new AppError('Configure an exchange rate and delivery fee for this currency.', 409);
            const checkoutRates = checkoutRate && [...rates.filter(r => r.currency !== checkoutRate.currency),
                { ...checkoutRate, effectiveAt: new Date() }];
            const after = await settingsRepository.update(tenant, { _id: before._id }, { $set: {
                ...fields, ...(checkoutRates && { checkoutRates }),
            } },
                { session, new: true, runValidators: true });
            if (!after) throw new AppError('Settings changed during update.', 409);
            await AuditLogModel.create([{ action: 'UPDATE_SETTINGS', performedBy: tenant.userId, restaurantId: tenant.restaurantId,
                resourceType: 'SETTINGS', resourceId: before._id, details: { oldValue: before.toObject(), newValue: after.toObject() },
            }], { session });
            return after;
        });
    }
}
export const settingsService = new SettingsService();
export default settingsService;
