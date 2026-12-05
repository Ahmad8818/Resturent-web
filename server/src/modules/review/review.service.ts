import { Types } from 'mongoose';
import ReviewModel, { IReview, ReviewType } from '../../models/Review';
import MenuItemModel from '../product/product.model';
import { IOrder } from '../order/order.model';
import { ReviewRepository } from './review.repository';
import { DealRepository } from '../deal/deal.repository';

export interface ReviewCreatePayload {
    review: string;
    rating: number;
    menuItemId?: string;
    dealId?: string;
    userId: string;
    restaurantId?: string;
    branchId?: string;
    reviewType?: ReviewType;
}

export class ReviewService {
    static readonly reviewTypes: ReviewType[] = ['MENU_ITEM', 'DEAL', 'ORDER', 'RESTAURANT', 'BRANCH'];

    /**
     * Validates and converts a string to ObjectId
     * Throws if the string is not a valid 24-character hex string
     */
    private static toObjectId(id: string | undefined): Types.ObjectId | undefined {
        if (!id) return undefined;
        
        // Validate it's a 24-character hex string
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            throw new Error(`Invalid MongoDB ObjectId format: "${id}". Must be a 24-character hexadecimal string.`);
        }
        
        return new Types.ObjectId(id);
    }

    static determineReviewType(payload: Partial<ReviewCreatePayload>): ReviewType {
        if (payload.reviewType && this.reviewTypes.includes(payload.reviewType)) {
            return payload.reviewType;
        }

        if (payload.menuItemId) {
            return 'MENU_ITEM';
        }

        if (payload.dealId) {
            return 'DEAL';
        }

        return 'ORDER';
    }

    static inferReviewType(review: IReview): ReviewType {
        if (review.reviewType && this.reviewTypes.includes(review.reviewType)) {
            return review.reviewType;
        }

        if (review.dealId) {
            return 'DEAL';
        }

        if (review.menuItem) {
            return 'MENU_ITEM';
        }

        if (review.orderId) {
            return 'ORDER';
        }

        return 'ORDER';
    }

    static buildReviewDocument(input: ReviewCreatePayload): Partial<IReview> {
        const reviewType = this.determineReviewType(input);
        const data: Partial<IReview> = {
            review: input.review,
            overallRating: input.rating,
            user: this.toObjectId(input.userId),
            status: 'reviewed',
            reviewType,
        };

        if (input.menuItemId) {
            data.menuItem = this.toObjectId(input.menuItemId);
        }

        if (input.dealId) {
            data.dealId = this.toObjectId(input.dealId);
        }

        if (input.restaurantId) {
            data.restaurantId = this.toObjectId(input.restaurantId);
        }

        if (input.branchId) {
            data.branchId = this.toObjectId(input.branchId);
        }

        return data;
    }

    static async createReview(payload: ReviewCreatePayload): Promise<IReview> {
        if (payload.menuItemId && payload.dealId) {
            throw new Error('Cannot create a review for both menuItemId and dealId in the same request.');
        }

        const reviewDocument = this.buildReviewDocument(payload);
        const review = await ReviewRepository.create(reviewDocument);

        await review.populate({ path: 'user', select: 'name avatar email' });
        return review;
    }

    static async createOrderReview(
        review: string,
        overallRating: number,
        userId: string,
        orderId: string,
        branchId?: string,
        menuItemRatings?: Array<{ menuItemId: string; rating: number; comment?: string }>,
        images?: Array<{ url: string; publicId: string }>,
        orderData?: IOrder,
    ): Promise<IReview> {
        const menuItems = Array.isArray(menuItemRatings)
            ? menuItemRatings
                .filter((item) => {
                    // Validate menuItemId is a valid ObjectId format and rating is valid
                    if (!item.menuItemId || item.rating < 1 || item.rating > 5) return false;
                    if (!/^[0-9a-fA-F]{24}$/.test(item.menuItemId)) return false;
                    return true;
                })
                .map((item) => ({
                    menuItem: new Types.ObjectId(item.menuItemId),
                    rating: item.rating,
                    comment: item.comment?.trim(),
                }))
            : [];

        // Extract dealId from order if any item is a deal
        let dealId: Types.ObjectId | undefined = undefined;
        if (orderData && Array.isArray(orderData.items)) {
            const dealItem = orderData.items.find((item) => item.isDeal === true);
            if (dealItem && dealItem.dealId) {
                dealId = this.toObjectId(dealItem.dealId.toString());
            }
        }

        const reviewDocument: Partial<IReview> = {
            review: review.trim(),
            overallRating,
            user: this.toObjectId(userId),
            orderId: this.toObjectId(orderId),
            restaurantId: orderData?.restaurantId,
            branchId: branchId ? this.toObjectId(branchId) : undefined,
            dealId: dealId,
            status: 'reviewed',
            reviewType: 'ORDER',
            menuItems: menuItems.length ? menuItems : undefined,
            images: images?.length ? images : undefined,
        };

        const createdReview = await ReviewRepository.create(reviewDocument);
        await createdReview.populate({ path: 'user', select: 'name avatar email' });
        return createdReview;
    }

    static async getLatestReviewsForDeal(dealId: string, limit = 3) {
        return ReviewRepository.findLatestByDealId(dealId, limit);
    }

    static async countReviewsForDeal(dealId: string) {
        if (!Types.ObjectId.isValid(dealId)) return 0;
        return ReviewRepository.countDocuments({
            dealId: new Types.ObjectId(dealId),
            status: 'reviewed'
        });
    }

    static async getReviewByOrderId(orderId: string, userId: string): Promise<IReview | null> {
        if (!Types.ObjectId.isValid(orderId)) return null;
        return ReviewRepository.findOne({ orderId: new Types.ObjectId(orderId), user: new Types.ObjectId(userId) });
    }

    static async recalculateCaches(review: IReview | null) {
        if (!review) return;

        const reviewType = this.inferReviewType(review);
        const menuItemIds = new Set<string>();
        const dealIds = new Set<string>();

        if (reviewType === 'MENU_ITEM' || reviewType === 'ORDER' || !review.reviewType) {
            if (review.menuItem) {
                menuItemIds.add(review.menuItem.toString());
            }

            if (Array.isArray(review.menuItems)) {
                review.menuItems.forEach((item) => {
                    if (item?.menuItem) {
                        menuItemIds.add(item.menuItem.toString());
                    }
                });
            }
        }

        // Check for dealId regardless of reviewType - ORDER reviews can reference deals
        if (review.dealId) {
            dealIds.add(review.dealId.toString());
        }

        const recalculationPromises = [] as Promise<unknown>[];
        if (menuItemIds.size) {
            recalculationPromises.push(
                Promise.all(Array.from(menuItemIds).map((id) => MenuItemModel.calcAverageRatings(new Types.ObjectId(id))))
            );
        }

        if (dealIds.size) {
            recalculationPromises.push(
                Promise.all(Array.from(dealIds).map((id) => DealRepository.recalculateRatingCache(id)))
            );
        }

        await Promise.all(recalculationPromises);
    }
}
