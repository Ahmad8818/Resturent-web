import { ClientSession, FilterQuery, PipelineStage, Types } from 'mongoose';
import Review, { IReview } from '../../models/Review';
import User from '../../models/User';
import Order from '../order/order.model';
import Product from '../product/product.model';
import Deal from '../deal/deal.model';
import AppError from '../../utils/AppError';

export interface ReviewScope {
    restaurantId: string;
    branchIds: string[];
    consolidated: boolean;
}

function ownership(scope: ReviewScope, filter: FilterQuery<IReview>): PipelineStage[] {
    const tenant = new Types.ObjectId(scope.restaurantId);
    const branches = scope.branchIds.map(id => new Types.ObjectId(id));
    const absent = (field: string) => ({ $eq: [{ $ifNull: [field, null] }, null] });
    const sameOrAbsent = (field: string, expected: string) => ({ $or: [absent(field), { $eq: [field, expected] }] });
    return [
        { $match: { ...filter, restaurantId: { $in: [tenant, null] }, branchId: { $in: [...branches, null] } } },
        { $lookup: { from: Order.collection.name, localField: 'orderId', foreignField: '_id', as: 'orders',
            pipeline: [{ $match: { restaurantId: tenant, branchId: { $in: branches } } }, { $project: { branchId: 1, user: 1 } }] } },
        { $lookup: { from: Product.collection.name, localField: 'menuItem', foreignField: '_id', as: 'products',
            pipeline: [{ $match: { restaurantId: tenant, branchId: { $in: branches } } }, { $project: { name: 1, 'image.url': 1, branchId: 1 } }] } },
        { $lookup: { from: Deal.collection.name, localField: 'dealId', foreignField: '_id', as: 'deals',
            pipeline: [{ $match: { restaurantId: tenant, branchIds: { $in: branches } } }, { $project: { branchIds: 1 } }] } },
        { $set: { parentOrder: { $first: '$orders' }, product: { $first: '$products' }, deal: { $first: '$deals' } } },
        { $set: { resolvedBranch: { $ifNull: ['$parentOrder.branchId', '$product.branchId', '$branchId', null] } } },
        { $match: { $expr: { $and: [
            sameOrAbsent('$branchId', '$resolvedBranch'),
            { $or: [absent('$orderId'), { $and: [{ $eq: ['$orderId', '$parentOrder._id'] }, { $eq: ['$user', '$parentOrder.user'] }] }] },
            { $or: [absent('$menuItem'), { $and: [{ $eq: ['$menuItem', '$product._id'] }, { $eq: ['$resolvedBranch', '$product.branchId'] }] }] },
            { $or: [absent('$dealId'), { $and: [{ $eq: ['$dealId', '$deal._id'] }, { $or: [
                { $in: ['$resolvedBranch', { $ifNull: ['$deal.branchIds', []] }] },
                { $and: [absent('$resolvedBranch'), { $setIsSubset: [{ $ifNull: ['$deal.branchIds', []] }, branches] }] },
            ] }] }] },
            { $or: [
                { $in: ['$resolvedBranch', branches] },
                { $gt: [{ $size: '$deals' }, 0] },
                ...(scope.consolidated ? [{ $eq: ['$restaurantId', tenant] }] : []),
            ] },
        ] } } },
    ];
}

export class ReviewRepository {
    static async page(scope: ReviewScope, page: number, limit: number, filter: FilterQuery<IReview> = {}, publicView = false) {
        const display: PipelineStage.Project['$project'] = publicView
            ? { review: 1, rating: '$overallRating', createdAt: 1, userName: { $ifNull: ['$author.name', 'Customer'] }, userAvatar: '$author.avatar.url' }
            : { review: 1, rating: '$overallRating', overallRating: 1, status: 1, reviewType: 1, createdAt: 1,
                user: { name: { $ifNull: ['$author.name', 'Customer'] }, avatar: '$author.avatar.url' },
                menuItem: { $ifNull: ['$product', null] } };
        const [result] = await Review.aggregate<{reviews: unknown[]; count: { total: number }[]}>([
            ...ownership(scope, filter),
            { $facet: { count: [{ $count: 'total' }], reviews: [
                { $sort: { createdAt: -1, _id: -1 } }, { $skip: (page - 1) * limit }, { $limit: limit },
                { $lookup: { from: User.collection.name, localField: 'user', foreignField: '_id', as: 'authors',
                    pipeline: [{ $project: { name: 1, avatar: 1 } }] } },
                { $set: { author: { $first: '$authors' } } }, { $project: display },
            ] } },
        ]);
        const total = result.count[0]?.total ?? 0;
        return { reviews: result.reviews, total, currentPage: page, totalPages: Math.ceil(total / limit), results: result.reviews.length };
    }

    static async moderationTarget(scope: ReviewScope, id: string, author?: string) {
        const [record] = await Review.aggregate<IReview>([...ownership(scope, { _id: new Types.ObjectId(id),
            ...(author && { user: new Types.ObjectId(author) }) }), { $limit: 1 }]);
        if (!record) throw new AppError('Review not found.', 404);
        // The post-mutation hook updates rating caches for each nested item.
        const itemIds = [...new Set((record.menuItems ?? []).map(item => String(item.menuItem)))];
        if (itemIds.length && await Product.countDocuments({ _id: { $in: itemIds }, restaurantId: scope.restaurantId,
            branchId: record.branchId ?? { $in: scope.branchIds } }) !== itemIds.length) throw new AppError('Review ownership could not be verified.', 409);
        return { _id: record._id, user: record.user, restaurantId: record.restaurantId ?? null, branchId: record.branchId ?? null,
            orderId: record.orderId ?? null, menuItem: record.menuItem ?? null, dealId: record.dealId ?? null,
            menuItems: record.menuItems ?? null, updatedAt: record.updatedAt ?? null };
    }

    static async create(data: Partial<IReview>, session?: ClientSession) {
        return new Review(data).save({ session });
    }

    static findOne(filter: FilterQuery<IReview>) { return Review.findOne(filter); }
    static countDocuments(filter: FilterQuery<IReview>) { return Review.countDocuments(filter); }
    static async findLatestByDealId(dealId: string, limit = 3) {
        if (!Types.ObjectId.isValid(dealId)) return [];
        return Review.find({ dealId, status: 'reviewed' }).select('review overallRating createdAt user')
            .populate('user', 'name avatar -_id').sort({ createdAt: -1 }).limit(limit).lean();
    }
}
