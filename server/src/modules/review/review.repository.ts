import { ClientSession, Types } from 'mongoose';
import ReviewModel, { IReview } from '../../models/Review';

export class ReviewRepository {
    static async create(data: Partial<IReview>, session?: ClientSession): Promise<IReview> {
        const review = new ReviewModel(data);
        if (session) {
            await review.save({ session });
        } else {
            await review.save();
        }
        return review;
    }

    static async findById(id: string): Promise<IReview | null> {
        if (!Types.ObjectId.isValid(id)) return null;
        return ReviewModel.findById(id).exec();
    }

    static async findOne(filter: Record<string, any>): Promise<IReview | null> {
        return ReviewModel.findOne(filter).exec();
    }

    static async findByIdAndUpdate(id: string, data: Record<string, any>): Promise<IReview | null> {
        if (!Types.ObjectId.isValid(id)) return null;
        return ReviewModel.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
    }

    static async findByIdAndDelete(id: string): Promise<IReview | null> {
        if (!Types.ObjectId.isValid(id)) return null;
        return ReviewModel.findByIdAndDelete(id).exec();
    }

    static async countDocuments(filter: Record<string, any>): Promise<number> {
        return ReviewModel.countDocuments(filter).exec();
    }

    static async findLatestByDealId(dealId: string, limit = 3) {
        if (!Types.ObjectId.isValid(dealId)) return [];
        return ReviewModel.find({ dealId: new Types.ObjectId(dealId), status: 'reviewed' })
            .populate('user', 'name avatar email')
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();
    }
}
