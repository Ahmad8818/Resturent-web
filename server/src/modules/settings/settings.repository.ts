import { BaseRepository } from '../../repositories/base.repository';
import RestaurantSettingsModel, { IRestaurantSettings } from './settings.model';

export class SettingsRepository extends BaseRepository<IRestaurantSettings> {
    constructor() {
        super(RestaurantSettingsModel);
    }

    async findByRestaurantId(restaurantId: string): Promise<IRestaurantSettings | null> {
        return this.findOne({ restaurantId }, { restaurantId });
    }
}

export const settingsRepository = new SettingsRepository();
export default settingsRepository;
