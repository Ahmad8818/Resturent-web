import { formatOrderMoney } from '@/utils/formatOrderMoney';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MessageSquare } from 'lucide-react';

interface ReviewReminderCardProps {
  orderId: string;
  orderCode?: string;
  branchName?: string;
  totalAmount: number;
  currency?: string;
  createdAt: string;
}

export const ReviewReminderCard: React.FC<ReviewReminderCardProps> = ({
  orderId,
  orderCode,
  branchName,
  totalAmount,
  currency,
  createdAt,
}) => {
  const navigate = useNavigate();
  const formattedDate = new Date(createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
      <div className="flex flex-col gap-3 bg-amber-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700">
            <Star size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Review your recent order</p>
            <p className="text-xs text-slate-500">Share feedback on your latest meal.</p>
          </div>
        </div>
        <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
          Pending review
        </span>
      </div>

      <div className="grid gap-4 px-5 py-4 sm:grid-cols-3 sm:gap-5">
        <div className="rounded-3xl bg-slate-50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Order</p>
          <p className="mt-2 font-semibold text-slate-900">#{orderCode || orderId}</p>
        </div>
        <div className="rounded-3xl bg-slate-50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Branch</p>
          <p className="mt-2 font-semibold text-slate-900">{branchName || 'Selected branch'}</p>
        </div>
        <div className="rounded-3xl bg-slate-50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Placed</p>
          <p className="mt-2 font-semibold text-slate-900">{formattedDate}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Total paid</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">{formatOrderMoney(totalAmount, currency)}</p>
        </div>

        <button
          onClick={() => navigate(`/reviews/order/${orderId}`)}
          className="inline-flex items-center justify-center gap-2 rounded-3xl bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
        >
          <MessageSquare size={16} /> Leave feedback
        </button>
      </div>
    </div>
  );
};
