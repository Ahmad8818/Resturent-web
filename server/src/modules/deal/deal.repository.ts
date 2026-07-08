import { ClientSession, Types } from 'mongoose';
import DealModel from './deal.model';
import ReviewModel from '../../models/Review';
import { IDeal, DealQueryFilters } from './deal.types';

export class DealRepository {
    static async findById(id: string, session?: ClientSession): Promise<IDeal | null> {
        const query = DealModel.findOne({ _id: new Types.ObjectId(id), isDeleted: false });
        if (session) query.session(session);
        return query.populate('items.productId').exec();
    }

    static async findByIdRaw(id: string): Promise<IDeal | null> {
        return DealModel.findOne({ _id: new Types.ObjectId(id), isDeleted: false }).exec();
    }

    static async findByIds(ids: string[], session?: ClientSession): Promise<IDeal[]> {
        const objectIds = ids.map(id => new Types.ObjectId(id));
        const query = DealModel.find({ _id: { $in: objectIds }, isDeleted: false });
        if (session) query.session(session);
        return query.exec();
    }

    static async create(data: Record<string, any>, session?: ClientSession): Promise<IDeal> {
        const deal = new DealModel(data);
        if (session) {
            await deal.save({ session });
        } else {
            await deal.save();
        }
        return deal;
    }

    static async updateById(
        id: string,
        data: Record<string, any>,
        session?: ClientSession
    ): Promise<IDeal | null> {
        const query = DealModel.findOneAndUpdate(
            { _id: new Types.ObjectId(id), isDeleted: false },
            { $set: data },
            { new: true, runValidators: true }
        );
        if (session) query.session(session);
        return query.populate('items.productId').exec();
    }

    static async softDeleteById(id: string, userId: string, session?: ClientSession): Promise<IDeal | null> {
        const query = DealModel.findOneAndUpdate(
            { _id: new Types.ObjectId(id), isDeleted: false },
            { $set: { isDeleted: true, updatedBy: new Types.ObjectId(userId) } },
            { new: true }
        );
        if (session) query.session(session);
        return query.exec();
    }

    static async list(
        filters: DealQueryFilters & { restaurantId: string },
        page: number = 1,
        limit: number = 10
    ): Promise<{ items: IDeal[]; total: number }> {
        const queryFilter: any = {
            restaurantId: new Types.ObjectId(filters.restaurantId),
            isDeleted: false
        };

        if (filters.branchId) {
            queryFilter.branchIds = new Types.ObjectId(filters.branchId);
        }

        if (filters.status) {
            queryFilter.status = filters.status;
        }

        if (filters.type) {
            queryFilter.type = filters.type;
        }

        if (filters.startDate || filters.endDate) {
            queryFilter.$or = [];
            const dateQuery: any = {};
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
                .populate('items.productId')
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
        quantity: number,
        revenue: number,
        cost: number,
        profit: number,
        session?: ClientSession
    ): Promise<void> {
        const query = DealModel.updateOne(
            { _id: new Types.ObjectId(dealId) },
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
