import { formatOrderMoney } from '@/utils/formatOrderMoney';
import { apiErrorMessage } from '@/utils/apiErrorMessage';
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Star, ArrowLeft } from 'lucide-react';
import { reviewService } from '@/services/review.service';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-hot-toast';
import { orderService } from '@/services/order.service';
import type { CustomerReceipt } from '@/types/order';

const OrderReviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [order, setOrder] = useState<CustomerReceipt | null>(null);
  const [isLoadingOrder, setIsLoadingOrder] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    if (!id) return;

    const fetchOrder = async () => {
      setIsLoadingOrder(true);
      try {
        const response = await orderService.getOrderByCode(id);
        if (response.success) {
          setOrder(response.data);
        }
      } catch (error) {
        console.error('[OrderReviewPage] Failed to load order details:', error);
      } finally {
        setIsLoadingOrder(false);
      }
    };

    fetchOrder();
  }, [id]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;

    if (review.trim().length < 10) {
      toast.error('Please enter at least 10 characters for your review.');
      return;
    }

    setIsSubmitting(true);
    try {
      await reviewService.submitOrderReview(id, {
        overallRating: rating,
        review: review.trim(),
      });
      toast.success('Thank you! Your review has been submitted.');
      navigate('/');
    } catch (error) {
      const message = apiErrorMessage(error, 'Failed to submit review.');
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="px-8 py-8 sm:px-12 sm:py-10">
            <button
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary mb-6"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={16} /> Back
            </button>
            <h1 className="text-3xl font-black text-slate-900 mb-4">Thank you for your order</h1>
            <p className="text-sm text-slate-500 mb-8">
              We&apos;d love your feedback. Review the items from your most recent order and submit a short note.
            </p>

            {isLoadingOrder ? (
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center text-slate-500">
                Loading order details...
              </div>
            ) : (
              <>
                {order && order.items.length > 0 && (
                  <div className="space-y-4 mb-8 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Order</p>
                        <p className="font-semibold text-slate-900">#{order.orderCode || order._id}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Total</p>
                        <p className="font-semibold text-slate-900">{formatOrderMoney(order.totalAmount, order.currency)}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {order.items.map((item, index) => (
                        <div key={`${item.dealId ?? item.menuItem}-${index}`} className="flex items-center justify-between rounded-3xl bg-white px-4 py-3 shadow-sm">
                          <div>
                            <p className="font-semibold text-slate-900">{item.name || 'Menu item'}</p>
                            <p className="text-xs text-slate-500">Quantity: {item.quantity}</p>
                          </div>
                          <p className="font-semibold text-slate-900">{formatOrderMoney(item.price, order.currency)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="space-y-3">
                    <label className="font-semibold text-sm text-slate-900">Your rating</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-3xl transition ${rating >= value ? 'bg-amber-400 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                          aria-label={`${value} star${value > 1 ? 's' : ''}`}
                        >
                          <Star size={18} />
                        </button>
                      ))}
                      <span className="text-sm text-slate-500">{rating} / 5</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="review" className="font-semibold text-sm text-slate-900">Your review</label>
                    <textarea
                      id="review"
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                      rows={6}
                      className="w-full rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="Share how your meal went."
                    />
                    <p className="text-xs text-slate-400">Minimum 10 characters.</p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                    <p className="text-xs text-slate-400">Your honest feedback helps improve the experience.</p>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-3xl bg-primary px-6 py-4 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderReviewPage;
