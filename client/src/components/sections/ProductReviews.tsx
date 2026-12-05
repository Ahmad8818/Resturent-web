import { apiErrorMessage } from '@/utils/apiErrorMessage';
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Send, User as UserIcon } from 'lucide-react';
import { IReview, ICreateReview } from '@/types/review';
import api from '@/config/api';
import { useBranchContext } from '@/context/BranchContext';
import { useAuth } from '@/hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

interface ProductReviewsProps {
    productId: string;
    productName: string;
    isDeal?: boolean;
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({ productId, productName, isDeal = false }) => {
    const { user, isAuthenticated } = useAuth();
    const { selectedBranch } = useBranchContext();
    const branchId = selectedBranch?._id;
    const queryClient = useQueryClient();
    const [reviews, setReviews] = useState<IReview[]>([]);
    const [rating, setRating] = useState(5);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchReviews = useCallback(async (signal?: AbortSignal) => {
        try {
            const endpoint = isDeal 
                ? `/api/reviews/deal/${productId}` 
                : `/api/reviews/menu-item/${productId}`;
            const response = await api.get(endpoint, { params: { branchId }, signal });
            if (!signal?.aborted && response.data.success) {
                // API returns { reviews, total, totalPages, currentPage, results }
                const allReviews = response.data.data?.reviews || [];
                setReviews(Array.isArray(allReviews) ? allReviews : []);
            }
        } catch (error) {
            if (!signal?.aborted) console.error('Error fetching reviews:', error);
        }
    }, [isDeal, productId, branchId]);

    useEffect(() => {
        const controller = new AbortController();
        void fetchReviews(controller.signal);
        return () => controller.abort();
    }, [fetchReviews]);

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isAuthenticated || !user) {
            toast.error('Please login to add a review');
            return;
        }

        if (!comment.trim()) {
            toast.error('Please write a comment');
            return;
        }

        try {
            setSubmitting(true);
            const reviewData: ICreateReview = {
                ...(isDeal ? { dealId: productId } : { menuItemId: productId }),
                rating,
                review: comment.trim(),
            };

            const response = await api.post('/api/reviews', reviewData, { params: { branchId } });
            
            if (response.data.success) {
                toast.success('Review added successfully!');
                setComment('');
                setRating(5);
                await fetchReviews();
                
                // Invalidate deals query cache to show updated ratings
                if (isDeal) {
                    queryClient.invalidateQueries({ queryKey: ['menu', 'deals'] });
                    queryClient.invalidateQueries({ queryKey: ['menu', 'featured'] });
                }
            }
        } catch (error) {
            const errorMsg = apiErrorMessage(error, 'Failed to add review');
            toast.error(errorMsg);
        } finally {
            setSubmitting(false);
        }
    };

    const renderStars = (rating: number, isReadOnly?: boolean) => {
        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <motion.button
                        key={star}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => !isReadOnly && setRating(star)}
                        onMouseEnter={() => !isReadOnly && setHoveredRating(star)}
                        onMouseLeave={() => !isReadOnly && setHoveredRating(0)}
                        className={`transition-colors ${!isReadOnly ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                        <Star
                            size={isReadOnly ? 16 : 24}
                            className={`transition-all ${
                                star <= (hoveredRating || rating)
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                            }`}
                        />
                    </motion.button>
                ))}
            </div>
        );
    };

    const averageRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    return (
        <div className="space-y-8">
            {/* Stats */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 rounded-2xl"
            >
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Overall Rating</p>
                        <div className="flex items-center gap-4 mt-2">
                            <span className="text-4xl font-heading text-secondary">
                                {averageRating}
                            </span>
                            <div className="flex gap-1">
                                {renderStars(Math.round(parseFloat(averageRating as string)), true)}
                            </div>
                            <span className="text-sm text-gray-500">
                                ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                            </span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Add Review Form - WhatsApp Style */}
            {isAuthenticated && user && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-4 sticky bottom-0 bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-gray-200/50"
                >
                    {/* Rating Section */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Rating</label>
                        <div>{renderStars(rating)}</div>
                    </div>

                    {/* WhatsApp Style Input */}
                    <form onSubmit={handleSubmitReview} className="space-y-3">
                        <div className="flex items-end gap-3 bg-gray-50 rounded-full border-2 border-gray-200 hover:border-primary/50 transition-colors p-2 px-4 focus-within:border-primary focus-within:bg-white">
                            {/* Left Icons */}
                            {/* <motion.button
                                type="button"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                className="flex-shrink-0 text-primary hover:text-primary/80 transition-colors p-2 rounded-full hover:bg-primary/10"
                            >
                                <Smile size={20} />
                            </motion.button> */}

                            {/* Input Field */}
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder={`Share your experience with ${productName}...`}
                                rows={1}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey && comment.trim()) {
                                        handleSubmitReview(e);
                                    }
                                }}
                                className="flex-1 bg-transparent outline-none resize-none max-h-32 text-gray-700 placeholder-gray-400 font-medium text-sm leading-relaxed"
                                disabled={submitting}
                            />

                            {/* Right Icons */}
                            <div className="flex-shrink-0 flex items-center gap-1">
                                {/* <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="text-primary hover:text-primary/80 transition-colors p-2 rounded-full hover:bg-primary/10"
                                >
                                    <Heart size={20} />
                                </motion.button> */}

                                {/* Send Button */}
                                <motion.button
                                    type="submit"
                                    disabled={submitting || !comment.trim()}
                                    whileHover={{ scale: comment.trim() ? 1.1 : 1 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`flex-shrink-0 p-2.5 rounded-full transition-all ${
                                        comment.trim() && !submitting
                                            ? 'bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl'
                                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    }`}
                                >
                                    {submitting ? (
                                        <div className="animate-spin">
                                            <Send size={18} />
                                        </div>
                                    ) : (
                                        <Send size={18} />
                                    )}
                                </motion.button>
                            </div>
                        </div>

                        {/* Character count */}
                        <div className="text-right">
                            <span className={`text-xs font-medium ${
                                comment.length > 500 ? 'text-red-500' : 'text-gray-400'
                            }`}>
                                {comment.length}/500
                            </span>
                        </div>
                    </form>
                </motion.div>
            )}

            {!isAuthenticated && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-6 rounded-2xl text-center sticky bottom-0"
                >
                    <p className="text-gray-600 font-medium">
                        Please login to add a review
                    </p>
                </motion.div>
            )}

            {/* Reviews List with scrollbar hidden */}
            <div>
                <h3 className="font-bold text-lg text-secondary mb-4">
                    All Reviews ({reviews.length})
                </h3>

                {reviews.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-8 rounded-2xl text-center"
                    >
                        <p className="text-gray-500 font-medium">
                            No reviews yet. Be the first to review!
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4 max-h-[500px] overflow-y-auto hide-scrollbar pr-2"
                    >
                        <AnimatePresence>
                            {reviews.map((review, index) => (
                                <motion.div
                                    key={review._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="glass-card p-4 rounded-xl border border-gray-100/50 hover:border-primary/30 transition-all"
                                >
                                    <div className="flex gap-4">
                                        {/* Avatar */}
                                        <div className="flex-shrink-0">
                                            {review.userAvatar ? (
                                                <img
                                                    src={review.userAvatar}
                                                    alt={review.userName}
                                                    className="w-10 h-10 rounded-full object-cover border border-gray-200"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center flex-shrink-0">
                                                    <UserIcon size={20} className="text-white" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Review Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                                <div className="flex-1">
                                                    <p className="font-bold text-secondary text-sm">
                                                        {review.userName}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <div className="flex gap-0.5">
                                                    {renderStars(review.rating, true)}
                                                </div>
                                            </div>

                                            <p className="text-gray-700 text-sm leading-relaxed break-words">
                                                {review.review || review.comment}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>
        </div>
    );
};
