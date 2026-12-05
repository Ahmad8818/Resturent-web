import { formatOrderMoney } from '@/utils/formatOrderMoney';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, X } from 'lucide-react';
import { IPendingReviewOrder } from '@/services/review.service';

interface ReviewPromptModalProps {
  order: IPendingReviewOrder;
  isOpen: boolean;
  onClose: () => void;
  onHide: () => void;
}

export const ReviewPromptModal: React.FC<ReviewPromptModalProps> = ({
  order,
  isOpen,
  onClose,
  onHide,
}) => {
  const navigate = useNavigate();

  if (!isOpen || !order) {
    return null;
  }

  const handleReview = () => {
    onClose();
    navigate(`/thank-you/${order._id}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
      <div className="w-full max-w-lg rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-600">Review reminder</p>
            <h2 className="mt-3 text-2xl font-black text-slate-900">Share your feedback</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Your recent order is marked complete. If you'd like, leave a quick review to help us improve.
            </p>
          </div>
          <button
            type="button"
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            onClick={onClose}
            aria-label="Close review prompt"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 rounded-3xl bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-4 text-sm text-slate-600">
            <div>
              <p className="font-semibold text-slate-900">Order</p>
              <p>#{order.orderCode || order._id}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">Total</p>
              <p>{formatOrderMoney(order.totalAmount, order.currency)}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleReview}
            className="inline-flex items-center justify-center gap-2 rounded-3xl bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            <MessageSquare size={16} /> Leave a review
          </button>
          <button
            type="button"
            onClick={onHide}
            className="rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Hide reminder
          </button>
        </div>
      </div>
    </div>
  );
};
