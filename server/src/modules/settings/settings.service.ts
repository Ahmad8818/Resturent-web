import { settingsRepository } from './settings.repository';
import { IRestaurantSettings } from './settings.model';
import { TenantContext } from '../../repositories/base.repository';
import AppError from '../../utils/AppError';

export class SettingsService {
    
    async getSettings(tenant: TenantContext): Promise<IRestaurantSettings> {
        if (!tenant.restaurantId) {
            throw new AppError('Restaurant ID context is required to retrieve settings', 400);
        }

        let settings = await settingsRepository.findByRestaurantId(tenant.restaurantId);
        
        // If settings don't exist yet, auto-initialize them with default settings
        if (!settings) {
            settings = await settingsRepository.create({
                restaurantId: tenant.restaurantId,
                currency: 'USD',
                timezone: 'UTC',
                taxRate: 0,
                lateCheckInGraceMinutes: 15,
                overtimeThresholdMinutes: 480,
                leaveApproverRole: 'manager',
                advanceApproverRole: 'admin',
            }, tenant);
        }

        return settings;
    }

    async updateSettings(data: Partial<IRestaurantSettings>, tenant: TenantContext): Promise<IRestaurantSettings> {
        if (!tenant.restaurantId) {
            throw new AppError('Restaurant ID context is required to update settings', 400);
        }

        const currentSettings = await this.getSettings(tenant);

        const updated = await settingsRepository.update(
            tenant,
            { _id: currentSettings._id },
            { $set: data },
            { new: true }
        );

        if (!updated) {
            throw new AppError('Failed to update restaurant settings', 500);
        }

        return updated;
    }
}

export const settingsService = new SettingsService();
export default settingsService;
