import React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Star, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProductStore } from '@/stores/useProductStore';
import toast from 'react-hot-toast';

const reviewSchema = z.object({
    user: z.string().min(2, 'Name must be at least 2 characters'),
    comment: z.string().min(5, 'Comment must be at least 5 characters'),
    rating: z.number().min(1).max(5),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface WriteReviewFormProps {
    productId: string;
}

export const WriteReviewForm: React.FC<WriteReviewFormProps> = ({ productId }) => {
    const addReview = useProductStore((state) => state.addReview);

    const { register, handleSubmit, reset, setValue, control, formState: { errors } } = useForm<ReviewFormData>({
        resolver: zodResolver(reviewSchema),
        defaultValues: {
            rating: 5,
        }
    });

    const currentRating = useWatch({ control, name: 'rating' });

    const onSubmit = (data: ReviewFormData) => {
        addReview(productId, {
            ...data,
            date: new Date().toISOString().split('T')[0]
        });
        toast.success('Review submitted successfully!');
        reset();
    };

    return (
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
            <h3 className="text-xl font-bold text-secondary mb-6">Write a Review</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm font-bold text-gray-500">Your Rating:</span>
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setValue('rating', star)}
                                className="focus:outline-none transition-transform active:scale-90"
                            >
                                <Star
                                    size={24}
                                    className={`${star <= currentRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-1">
                    <input
                        {...register('user')}
                        placeholder="Your Name"
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all text-gray-700 placeholder:text-gray-400"
                    />
                    {errors.user && <p className="text-red-500 text-xs px-1">{errors.user.message}</p>}
                </div>

                <div className="space-y-1">
                    <textarea
                        {...register('comment')}
                        placeholder="Share your thoughts about this product..."
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all min-h-[120px] text-gray-700 placeholder:text-gray-400"
                    />
                    {errors.comment && <p className="text-red-500 text-xs px-1">{errors.comment.message}</p>}
                </div>

                <Button type="submit" className="w-full py-6 rounded-2xl flex items-center justify-center gap-2">
                    Submit Review <Send size={18} />
                </Button>
            </form>
        </div>
    );
};
