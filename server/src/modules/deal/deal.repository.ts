import { ClientSession, FilterQuery, Types } from 'mongoose';
import { AuthorizationScope, workforceBranchFilter } from '../../utils/authorizationScope';
import DealModel from './deal.model';
import ReviewModel from '../../models/Review';
import { IDeal, DealQueryFilters } from './deal.types';

export class DealRepository {
    static managementScope(scope: AuthorizationScope, write = false): FilterQuery<IDeal> {
        const { $in: branches } = workforceBranchFilter(scope).branchId;
        return { restaurantId: scope.restaurantId, isDeleted: false, branchIds: { $in: branches },
            ...(write && { $nor: [{ branchIds: { $elemMatch: { $nin: branches } } }] }) };
    }

    static findById(id: string, scope: AuthorizationScope) {
        return DealModel.findOne({ _id: id, ...this.managementScope(scope) });
    }

    static findForUpdate(id: string, scope: AuthorizationScope) {
        return DealModel.findOne({ _id: id, ...this.managementScope(scope, true) });
    }

    static findByIds(ids: string[], restaurantId: Types.ObjectId, branchId: Types.ObjectId, session?: ClientSession) {
        return DealModel.find({ _id: { $in: ids }, restaurantId, branchIds: branchId, isDeleted: false }).session(session ?? null);
    }

    static async create(data: Record<string, unknown>, session?: ClientSession): Promise<IDeal> {
        const deal = new DealModel(data);
        if (session) {
            await deal.save({ session });
        } else {
            await deal.save();
        }
        return deal;
    }

    static updateById(id: string, scope: AuthorizationScope, data: Record<string, unknown>, updatedAt?: Date) {
        return DealModel.findOneAndUpdate({ _id: id, ...this.managementScope(scope, true), ...(updatedAt && { updatedAt }) },
            { $set: data }, { new: true, runValidators: true });
    }

    static async list(filters: DealQueryFilters, scope: AuthorizationScope, page: number, limit: number) {
        const queryFilter = this.managementScope(scope);

        if (filters.status) {
            queryFilter.status = filters.status;
        }

        if (filters.type) {
            queryFilter.type = filters.type;
        }

        if (filters.startDate || filters.endDate) {
            queryFilter.$or = [];
            const dateQuery: { $gte?: Date; $lte?: Date } = {};
            if (filters.startDate) {
                dateQuery.$gte = new Date(filters.startDate);
            }
            if (filters.endDate) {
                dateQuery.$lte = new Date(filters.endDate);
            }
            queryFilter.$or.push({ startDate: dateQuery });
            queryFilter.$or.push({ endDate: dateQuery });
        }

        if (filters.search) {
            queryFilter.$text = { $search: filters.search };
        }

        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            DealModel.find(queryFilter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            DealModel.countDocuments(queryFilter)
        ]);

        return { items, total };
    }

    static async incrementUsage(
        dealId: string,
        restaurantId: Types.ObjectId,
        branchId: Types.ObjectId,
        quantity: number,
        revenue: number,
        cost: number,
        profit: number,
        session?: ClientSession
    ): Promise<void> {
        const query = DealModel.updateOne(
            { _id: new Types.ObjectId(dealId), restaurantId, branchIds: branchId },
            {
                $inc: {
                    totalUsed: quantity,
                    totalOrders: 1,
                    totalRevenue: revenue,
                    totalCost: cost,
                    totalProfit: profit
                }
            }
        );
        if (session) query.session(session);
        await query.exec();
    }

    static async recalculateRatingCache(dealId: string): Promise<void> {
        if (!Types.ObjectId.isValid(dealId)) return;

        const stats = await ReviewModel.aggregate([
            {
                $match: {
                    dealId: new Types.ObjectId(dealId),
                    status: 'reviewed'
                }
            },
            {
                $group: {
                    _id: '$dealId',
                    ratingsQuantity: { $sum: 1 },
                    averageRating: { $avg: '$overallRating' }
                }
            }
        ]).exec();

        if (stats.length > 0) {
            await DealModel.updateOne(
                { _id: new Types.ObjectId(dealId), isDeleted: false },
                {
                    $set: {
                        averageRating: Math.round(stats[0].averageRating * 10) / 10,
                        ratingsQuantity: stats[0].ratingsQuantity,
                    }
                }
            ).exec();
            return;
        }

        await DealModel.updateOne(
            { _id: new Types.ObjectId(dealId), isDeleted: false },
            {
                $set: {
                    averageRating: 0,
                    ratingsQuantity: 0,
                }
            }
        ).exec();
    }
}
