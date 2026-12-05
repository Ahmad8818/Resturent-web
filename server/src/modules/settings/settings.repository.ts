import { ClientSession } from 'mongoose';
import { BaseRepository } from '../../repositories/base.repository';
import RestaurantSettingsModel, { IRestaurantSettings } from './settings.model';

export class SettingsRepository extends BaseRepository<IRestaurantSettings> {
    constructor() {
        super(RestaurantSettingsModel);
    }

    async getOrCreate(restaurantId: string, userId: string, session?: ClientSession) {
        return this.model.findOneAndUpdate({ restaurantId }, { $setOnInsert: { restaurantId, createdBy: userId } },
            { upsert: true, new: true, setDefaultsOnInsert: true, session });
    }

}

export const settingsRepository = new SettingsRepository();
export default settingsRepository;
