import React from 'react';
import { Star, MessageSquare } from 'lucide-react';
import { Review } from '@/utils/dummyProducts';

interface ReviewsListProps {
    reviews: Review[];
}

export const ReviewsList: React.FC<ReviewsListProps> = ({ reviews }) => {
    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-secondary flex items-center gap-2">
                <MessageSquare className="text-primary" size={24} />
                Customer Reviews ({reviews.length})
            </h3>

            {reviews.length === 0 ? (
                <div className="bg-gray-50 p-8 rounded-3xl text-center border-2 border-dashed border-gray-200">
                    <p className="text-gray-400">No reviews yet. Be the first to write one!</p>
                </div>
            ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {reviews.map((review, index) => (
                        <div key={index} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="font-bold text-secondary">{review.user}</p>
                                    <p className="text-[10px] text-gray-400">{review.date || 'Recently'}</p>
                                </div>
                                <div className="flex bg-yellow-50 px-2 py-1 rounded-full items-center gap-1">
                                    <Star size={12} className="fill-yellow-400 text-yellow-400" />
                                    <span className="text-xs font-bold text-yellow-700">{review.rating}</span>
                                </div>
                            </div>
                            <p className="text-gray-500 text-sm italic">"{review.comment}"</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
