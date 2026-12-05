import BranchModel from '../../models/Branch';
import AppError from '../../utils/AppError';
import { z } from 'zod';
import type { AuthorizationScope } from '../../utils/authorizationScope';
import MenuItemModel, { IMenuItem } from './product.model';
import { uploadImage, deleteImage } from '../../services/cloudinaryService';
import { MenuRepository } from './product.repository';
import { enforceBranchScope } from '../../utils/security';
import RecipeModel from '../recipe/recipe.model';
import InventoryItemModel from '../inventory/inventory.model';
import { Types, FilterQuery } from 'mongoose';
import DealModel from '../deal/deal.model';
import CategoryModel from '../../models/Category';

const listQuery = z.object({
    page: z.coerce.number().int().positive().default(1), limit: z.coerce.number().int().min(1).max(100).default(10),
    category: z.string().regex(/^[a-f\d]{24}$/i).optional(), search: z.string().trim().max(120).optional(),
    'price[gte]': z.coerce.number().nonnegative().optional(), 'price[lte]': z.coerce.number().nonnegative().optional(),
    isVegetarian: z.enum(['true', 'false']).optional(),
    sort: z.string().regex(/^-?(price|name|createdAt|averageRating)(,-?(price|name|createdAt|averageRating))*$/).default('-createdAt'),
});

const saleFields = '_id name description price category restaurantId branchId image.url ingredients isVegetarian averageRating ratingsQuantity isAvailable maxAvailable featured isDeal dealPrice preparationTime tags createdAt updatedAt';

function catalogBranch(scope?: AuthorizationScope) {
    if (!scope?.restaurantId || !scope.selectedBranchId || !scope.allowedBranchIds.includes(scope.selectedBranchId)) {
        throw new AppError('A selected storefront branch is required.', 400);
    }
    return { restaurantId: scope.restaurantId, branchId: scope.selectedBranchId };
}
function productFields(scope?: AuthorizationScope) {
    return scope?.role === 'admin' || scope?.permissions.includes('deal.view_profit') ? saleFields + ' costPrice' : saleFields;
}
function publicCategory(match: ReturnType<typeof catalogBranch>) {
    return { path: 'category', match: { ...match, isActive: true }, select: 'name image.url' };
}

export class ProductService {
    static async getAllMenuItems(input: unknown, scope?: AuthorizationScope) {
        const branch = catalogBranch(scope);
        const parsed = listQuery.safeParse(input);
        if (!parsed.success) throw new AppError('Invalid menu filters.', 400);
        const query = parsed.data;
        const filter: FilterQuery<IMenuItem> = { ...branch, isAvailable: true, maxAvailable: { $gt: 0 } };
        if (query.category) filter.category = query.category;
        if (query.isVegetarian !== undefined) filter.isVegetarian = query.isVegetarian === 'true';
        if (query['price[gte]'] !== undefined || query['price[lte]'] !== undefined) {
            filter.price = { ...(query['price[gte]'] !== undefined && { $gte: query['price[gte]'] }),
                ...(query['price[lte]'] !== undefined && { $lte: query['price[lte]'] }) };
        }
        if (query.search) {
            const search = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            filter.$or = [{ name: search }, { description: search }];
        }
        const [items, total] = await Promise.all([
            MenuItemModel.find(filter).select(productFields(scope)).populate(publicCategory(branch))
                .sort(query.sort.split(',').join(' ')).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
            MenuItemModel.countDocuments(filter),
        ]);
        return { items, total, results: items.length };
    }

    static async getFeaturedItems(scope?: AuthorizationScope) {
        const branch = catalogBranch(scope);
        const items = await MenuItemModel.find({ ...branch, isAvailable: true, maxAvailable: { $gt: 0 }, featured: true })
            .select(productFields(scope)).populate(publicCategory(branch)).sort({ averageRating: -1 }).limit(10).lean();
        return { items, results: items.length };
    }

    static async getDealsItems(scope?: AuthorizationScope) {
        const { branchId: branchIdValue, restaurantId: restaurantIdValue } = catalogBranch(scope);
        const now = new Date();
        const query = {
            restaurantId: restaurantIdValue, branchIds: branchIdValue,
            isDeleted: false,
            status: 'ACTIVE',
            $and: [
                { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
                { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gt: now } }] },
            ],
        };


        const deals = await DealModel.find(query)
            .populate({ path: 'items.productId', match: { restaurantId: restaurantIdValue, branchId: branchIdValue }, select: saleFields })
            .sort({ createdAt: -1 })
            .lean();

        const activeDeals = deals.filter((deal: any) => {
            if (deal.daysOfWeek?.length && !deal.daysOfWeek.includes(now.getDay())) return false;
            if (deal.startTime && deal.endTime) {
                const currentMinutes = now.getHours() * 60 + now.getMinutes();
                const [startHour, startMinute] = deal.startTime.split(':').map(Number);
                const [endHour, endMinute] = deal.endTime.split(':').map(Number);
                if (currentMinutes < startHour * 60 + startMinute || currentMinutes >= endHour * 60 + endMinute) return false;
            }

            return (deal.items || []).every((dealItem: any) => {
                const product = dealItem.productId;
                return product
                    && product.branchId?.toString() === branchIdValue
                    && product.restaurantId?.toString() === restaurantIdValue
                    && product.isAvailable
                    && Number(product.maxAvailable) >= Number(dealItem.quantity || 1);
            });
        });

        const items = activeDeals.map((deal: any) => {
            const originalPrice = deal.items?.reduce((sum: number, item: any) => {
                const productPrice = Number(item.productId?.price ?? 0);
                return sum + productPrice * Number(item.quantity ?? 1);
            }, 0);
            const maxAvailable = deal.items?.length
                ? Math.min(...deal.items.map((item: any) =>
                    Math.floor(Number(item.productId?.maxAvailable ?? 0) / Number(item.quantity || 1))))
                : 9999;

            return {
                _id: deal._id,
                dealId: deal._id,
                name: deal.name,
                description: deal.description,
                price: originalPrice || deal.sellingPrice,
                category: 'Deals',
                image: { url: deal.image?.url ?? '' },
                ingredients: [],
                isVegetarian: false,
                averageRating: Number(deal.averageRating ?? 0),
                ratingsQuantity: Number(deal.ratingsQuantity ?? 0),
                isAvailable: maxAvailable > 0,
                maxAvailable,
                featured: true,
                isDeal: true,
                dealPrice: deal.sellingPrice,
                preparationTime: 0,
                tags: [
                    deal.type === 'COMBO' ? 'combo' : 'discount',
                    deal.type === 'PERCENTAGE' ? 'discount' : 'deal',
                    deal.type === 'COMBO' ? 'limited' : 'featured'
                ].filter(Boolean),
                createdAt: deal.createdAt,
                updatedAt: deal.updatedAt,
                dealMeta: {
                    type: deal.type,
                    discountValue: deal.discountValue,
                    buyQty: deal.buyQty,
                    getQty: deal.getQty,
                    branchIds: [branchIdValue],
                    items: deal.items,
                    startDate: deal.startDate,
                    endDate: deal.endDate,
                    startTime: deal.startTime,
                    endTime: deal.endTime,
                    daysOfWeek: deal.daysOfWeek,
                },
            };
        });

        return { items, results: items.length };
    }

    static async getMenuItem(id: string, scope?: AuthorizationScope) {
        const branch = catalogBranch(scope);
        const item = await MenuItemModel.findOne({ _id: id, ...branch }).select(productFields(scope)).populate(publicCategory(branch)).lean();
        if (!item) throw new AppError('Menu item not found.', 404);
        if (!item.isAvailable || Number(item.maxAvailable ?? 0) <= 0) {
            throw new AppError('This product is currently out of stock at the selected branch.', 409, 'OUT_OF_STOCK');
        }
        return item;
    }

    static async createMenuItem(user: any, restaurantId: string | Types.ObjectId | undefined, body: Record<string, unknown>, fileBuffer: Buffer, branchId?: string) {
        if (!restaurantId) {
            throw new AppError('Restaurant context required.', 400);
        }
        if (!branchId) {
            throw new AppError('Branch context required (x-branch-id header missing).', 400);
        }

        const uploadResult = await uploadImage(fileBuffer, 'restaurant/menu');

        if (typeof body.ingredients === 'string') {
            try { body.ingredients = JSON.parse(body.ingredients as string); } catch { body.ingredients = []; }
        }
        if (typeof body.tags === 'string') {
            try { body.tags = JSON.parse(body.tags as string); } catch { body.tags = []; }
        }

        delete body.restaurantId;
        delete body.branchId;

        if (body.category) {
            const category = await CategoryModel.findOne({
                _id: body.category,
                restaurantId: new Types.ObjectId(restaurantId.toString()),
                branchId: new Types.ObjectId(branchId),
                isActive: true,
            }).select('_id').lean();
            if (!category) {
                throw new AppError('Category is invalid or outside the selected restaurant and branch.', 400);
            }
        }

        return MenuRepository.create({
            ...body,
            image: uploadResult,
            restaurantId: restaurantId,
            branchId: new Types.ObjectId(branchId)
        });
    }

    static async updateMenuItem(id: string, body: Record<string, unknown>, fileBuffer?: Buffer, user?: any, branchId?: string) {
        delete body.restaurantId;
        delete body.branchId;
        const filter = user ? enforceBranchScope({ _id: id }, user, branchId) : { _id: id };
        const item = await MenuRepository.findOne(filter);
        if (!item) throw new AppError('Menu item not found.', 404);
        const scope = user?.authorizationScope;
        if (!scope?.restaurantId || !scope?.selectedBranchId) {
            throw new AppError('Verified restaurant and branch scope are required.', 400);
        }
        if (body.category) {
            const category = await CategoryModel.findOne({
                _id: body.category,
                restaurantId: new Types.ObjectId(scope.restaurantId),
                branchId: new Types.ObjectId(scope.selectedBranchId),
                isActive: true,
            }).select('_id').lean();
            if (!category) {
                throw new AppError('Category is invalid or outside the selected restaurant and branch.', 400);
            }
        }

        if (fileBuffer) {
            if (item.image?.public_id) await deleteImage(item.image.public_id);
            body.image = await uploadImage(fileBuffer, 'restaurant/menu');
        }

        return MenuRepository.updateById(id, body, {
            restaurantId: scope.restaurantId,
            branchId: scope.selectedBranchId,
        });
    }

    static async deleteMenuItem(id: string, user?: any, branchId?: string) {
        const filter = user ? enforceBranchScope({ _id: id }, user, branchId) : { _id: id };
        const item = await MenuRepository.findOne(filter);
        if (!item) throw new AppError('Menu item not found.', 404);
        const scope = user?.authorizationScope;
        if (!scope?.restaurantId || !scope?.selectedBranchId) {
            throw new AppError('Verified restaurant and branch scope are required.', 400);
        }

        if (item.image?.public_id) await deleteImage(item.image.public_id);
        await MenuRepository.deleteById(id, {
            restaurantId: scope.restaurantId,
            branchId: scope.selectedBranchId,
        });
        return null;
    }

    // ─── Caching Logic for Ingredient-Based Availability ─────────────────────

    /**
     * Triggered when an inventory item is updated.
     * Finds all products that depend on this ingredient and recalculates their availability.
     */
    static async recalculateAvailabilityForIngredient(inventoryItemId: string, branchId: string, session?: import('mongoose').ClientSession): Promise<void> {
        const branch = await BranchModel.findById(branchId).select('restaurantId').session(session ?? null).lean();
        if (!branch) return;
        const recipes = await RecipeModel.find({ restaurantId: branch.restaurantId,
            'ingredients.inventoryItemId': new Types.ObjectId(inventoryItemId),
            branchId: new Types.ObjectId(branchId) 
        }).session(session ?? null);

        const productIds = recipes.map(r => r.productId.toString());
        
        for (const productId of productIds) {
            await this.recalculateAvailabilityForProduct(productId, branchId, session);
        }
    }

    /**
     * Calculates the maximum number of items that can be fulfilled and updates the product cache.
     */
    static async recalculateAvailabilityForProduct(productId: string, branchId: string, session?: import('mongoose').ClientSession): Promise<void> {
        const branch = await BranchModel.findById(branchId).select('restaurantId').session(session ?? null).lean();
        if (!branch) return;
        const recipe = await RecipeModel.findOne({ restaurantId: branch.restaurantId,
            productId: new Types.ObjectId(productId), 
            branchId: new Types.ObjectId(branchId) 
        }).session(session ?? null);

        if (!recipe) {
            // No recipe = uncapped availability (e.g. digital goods or non-inventory items)
            await MenuItemModel.updateOne(
                { _id: productId, branchId, restaurantId: branch.restaurantId },
                { $set: { maxAvailable: 9999, isAvailable: true, costPrice: 0 } }
            ).session(session ?? null);
            return;
        }

        // Fetch all required ingredients
        const invItemIds = recipe.ingredients.map(i => i.inventoryItemId);
        const inventoryItems = await InventoryItemModel.find({
            _id: { $in: invItemIds },
            branchId: new Types.ObjectId(branchId), restaurantId: branch.restaurantId
        }).session(session ?? null);

        const normalizeInventoryItem = (item: any) => {
            let quantity = item.availableQuantity !== undefined ? item.availableQuantity : (item.quantity - (item.reservedQuantity || 0));
            let costPerUnit = item.costPerUnit || 0;

            if (item.unit === 'kg' || item.unit === 'l') {
                quantity = quantity * 1000;
                costPerUnit = costPerUnit / 1000;
            }

            return { quantity, costPerUnit };
        };

        const inventoryMap = new Map(inventoryItems.map(i => [
            i._id.toString(),
            normalizeInventoryItem(i).quantity
        ]));

        const costMap = new Map(inventoryItems.map(i => [
            i._id.toString(),
            normalizeInventoryItem(i).costPerUnit
        ]));

        let maxFulfillable = 999999;
        let costPrice = 0;

        for (const req of recipe.ingredients) {
            // Compute ingredient cost
            const costPerUnit = costMap.get(req.inventoryItemId.toString()) || 0;
            costPrice += req.quantityRequired * costPerUnit;

            if (req.isOptional) continue; // Optional items don't block availability

            const availableQty = inventoryMap.get(req.inventoryItemId.toString()) || 0;
            const fulfillableForThisIngredient = Math.floor(availableQty / req.quantityRequired);
            
            if (fulfillableForThisIngredient < maxFulfillable) {
                maxFulfillable = fulfillableForThisIngredient;
            }
        }

        const isAvailable = maxFulfillable > 0;

        await MenuItemModel.updateOne(
            { _id: productId, branchId, restaurantId: branch.restaurantId },
            { $set: { maxAvailable: maxFulfillable, isAvailable: isAvailable, costPrice: costPrice } }
        ).session(session ?? null);
    }
}
