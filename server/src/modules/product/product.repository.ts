import { ClientSession, Types } from 'mongoose';
import MenuItemModel from './product.model';
import RestaurantModel from '../../models/Restaurant';
import type { IMenuItem } from './product.model';

export type { IMenuItem };

// ─── MenuRepository ───────────────────────────────────────────────────────────

export class MenuRepository {

    /**
     * Fetch all available items that belong to a given set of IDs AND a branch.
     * Used during order creation to lock prices within the transaction.
     */
    static async findAvailableByIdsAndBranch(
        ids:      string[],
        branchId: string,
        restaurantId?: Types.ObjectId,
        session?: ClientSession,
    ): Promise<IMenuItem[]> {
        const q = MenuItemModel.find({
            _id:         { $in: ids },
            branchId:    new Types.ObjectId(branchId),
            ...(restaurantId ? { restaurantId } : {}),
            isAvailable: true,
            maxAvailable: { $gt: 0 },
        });
        if (session) q.session(session);
        return q.exec();
    }

    /** Find a single item by ID. */
    static async findById(id: string, session?: ClientSession): Promise<IMenuItem | null> {
        const q = MenuItemModel.findById(id).populate('category', 'name image');
        if (session) q.session(session);
        return q.exec();
    }

    /**
     * Fetch items by IDs with no availability or branch filter.
     * Used only to build human-readable error messages.
     */
    static async findByIds(ids: string[]): Promise<IMenuItem[]> {
        return MenuItemModel.find({ _id: { $in: ids } }).lean<IMenuItem[]>();
    }

    /** All available items with optional ApiFeatures query. */
    static async findAllAvailable(filter: Record<string, unknown> = {}): Promise<IMenuItem[]> {
        return MenuItemModel
            .find({ isAvailable: true, ...filter })
            .populate('category', 'name image')
            .lean<IMenuItem[]>();
    }

    /** Find a single item with filter. */
    static async findOne(filter: Record<string, unknown> = {}): Promise<IMenuItem | null> {
        return MenuItemModel.findOne(filter).populate('category', 'name image').lean<IMenuItem>();
    }

    /** Featured available items. */
    static async findFeatured(filter: Record<string, unknown> = {}): Promise<IMenuItem[]> {
        return MenuItemModel
            .find({ isAvailable: true, maxAvailable: { $gt: 0 }, featured: true, ...filter })
            .populate('category', 'name')
            .sort({ averageRating: -1 })
            .limit(10)
            .lean<IMenuItem[]>();
    }

    /** Deal items. */
    static async findDeals(filter: Record<string, unknown> = {}): Promise<IMenuItem[]> {
        return MenuItemModel
            .find({ isAvailable: true, isDeal: true, ...filter })
            .populate('category', 'name')
            .sort({ createdAt: -1 })
            .limit(10)
            .lean<IMenuItem[]>();
    }

    /** Find the restaurant that belongs to this admin ID. */
    static async findRestaurantByOwner(adminId: string) {
        return RestaurantModel.findOne({ owner: adminId });
    }

    /** Create a new menu item. */
    static async create(data: Record<string, unknown>): Promise<IMenuItem> {
        return MenuItemModel.create(data);
    }



    /** Scoped update for admin menu management. */
    static async updateById(
        id:   string,
        data: Record<string, unknown>,
        scope?: { restaurantId: string; branchId: string },
    ): Promise<IMenuItem | null> {
        const filter: Record<string, unknown> = { _id: id };
        if (scope) {
            filter.restaurantId = scope.restaurantId;
            filter.branchId = scope.branchId;
        }
        return MenuItemModel.findOneAndUpdate(filter, data, { new: true, runValidators: true });
    }

    /** Scoped hard-delete for a menu item. */
    static async deleteById(
        id: string,
        scope?: { restaurantId: string; branchId: string },
    ): Promise<void> {
        const filter: Record<string, unknown> = { _id: id };
        if (scope) {
            filter.restaurantId = scope.restaurantId;
            filter.branchId = scope.branchId;
        }
        await MenuItemModel.findOneAndDelete(filter);
    }

    /** Count of all available items. */
    static async countAvailable(filter: Record<string, unknown> = {}): Promise<number> {
        return MenuItemModel.countDocuments({ isAvailable: true, ...filter });
    }
}