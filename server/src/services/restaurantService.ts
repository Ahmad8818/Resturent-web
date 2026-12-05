import { Types } from 'mongoose';
import { z } from 'zod';
import RestaurantModel from '../models/Restaurant';
import BranchModel from '../models/Branch';
import AppError from '../utils/AppError';
import type { AuthorizationScope } from '../utils/authorizationScope';
import { runTransactionWithRetry } from '../utils/transaction';
import { deleteImage, uploadImage } from './cloudinaryService';

const fields = z.strictObject({
    name: z.string().trim().min(1),
    slug: z.string().trim().min(1).optional(),
    description: z.string().max(500).optional(),
    location: z.string().optional(),
});
const editFields = fields.partial().extend({
    isActive: z.union([z.boolean(), z.enum(['true', 'false']).transform(value => value === 'true')]).optional(),
});

function owner(scope: AuthorizationScope) {
    if (scope.role !== 'admin') throw new AppError('Restaurant ownership required.', 403);
    return scope.userId;
}

function target(id: string, scope: AuthorizationScope) {
    if (id !== scope.restaurantId) throw new AppError('Restaurant not found.', 404);
    return scope.role === 'admin'
        ? { _id: id, owner: scope.userId, isActive: true }
        : { _id: id, isActive: true };
}

const logoFolder = (id: string) => 'restaurant/logos/' + id;
async function removeOwnedLogo(id: string, publicId?: string) {
    if (publicId?.startsWith(logoFolder(id) + '/')) await deleteImage(publicId);
}

export class RestaurantService {
    static async createRestaurant(input: unknown, scope: AuthorizationScope, file?: Buffer) {
        const ownerId = owner(scope);
        const parsed = fields.safeParse(input);
        if (!parsed.success) throw new AppError('Invalid restaurant details.', 400);
        const { name, slug, ...details } = parsed.data;
        const _id = new Types.ObjectId();
        const logo = file ? await uploadImage(file, logoFolder(_id.toString())) : undefined;
        return RestaurantModel.create({
            _id, ...details, name, slug: slug ?? name.toLowerCase().replace(/\s+/g, '-'), owner: ownerId, logo,
        });
    }

    static getRestaurants(scope: AuthorizationScope) {
        if (scope.role === 'admin') {
            return RestaurantModel.find({ owner: scope.userId, isActive: true }).select('-owner').sort({ createdAt: -1 });
        }
        if (!scope.restaurantId || scope.role === 'user') throw new AppError('Restaurant access required.', 403);
        return RestaurantModel.find({ _id: scope.restaurantId, isActive: true }).select('-owner');
    }

    static async getRestaurant(id: string, scope: AuthorizationScope) {
        const restaurant = await RestaurantModel.findOne(target(id, scope));
        if (!restaurant) throw new AppError('Restaurant not found.', 404);
        return restaurant;
    }

    static async updateRestaurant(id: string, input: unknown, scope: AuthorizationScope, file?: Buffer) {
        owner(scope);
        const parsed = editFields.safeParse(input);
        if (!parsed.success) throw new AppError('Invalid restaurant update.', 400);
        const before = await this.getRestaurant(id, scope);
        const logo = file ? await uploadImage(file, logoFolder(id)) : undefined;
        const filter = target(id, scope);
        const updated = await RestaurantModel.findOneAndUpdate(
            { ...filter, ...(logo ? { 'logo.public_id': before.logo?.public_id ?? null } : {}) },
            { $set: { ...parsed.data, ...(logo ? { logo } : {}) } },
            { new: true, runValidators: true },
        );
        if (!updated) throw new AppError('Restaurant changed. Refresh and retry.', 409);
        if (logo) await removeOwnedLogo(id, before.logo?.public_id);
        return updated;
    }

    static async deleteRestaurant(id: string, scope: AuthorizationScope) {
        owner(scope);
        const filter = target(id, scope);
        const removed = await runTransactionWithRetry(async session => {
            const doc = await RestaurantModel.findOneAndDelete(filter, { session });
            if (!doc) throw new AppError('Restaurant not found.', 404);
            if (await BranchModel.exists({ restaurantId: doc._id }).session(session)) {
                throw new AppError('Delete the restaurant branches first.', 400);
            }
            return doc;
        });
        await removeOwnedLogo(id, removed.logo?.public_id);
    }

    static async getDashboard(id: string, scope: AuthorizationScope) {
        const restaurant = await this.getRestaurant(id, scope);
        const branches = scope.selectedBranchId ? [scope.selectedBranchId] : scope.allowedBranchIds;
        const totalBranches = await BranchModel.countDocuments({ _id: { $in: branches }, restaurantId: id, isActive: true });
        return { restaurant, totalBranches };
    }
}
