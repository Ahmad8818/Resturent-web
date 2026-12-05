import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Tag, Edit2, Trash2, ToggleLeft, ToggleRight,
  Loader, Package, MapPin, Calendar, Clock, Percent, Hash,
  TrendingUp, BarChart2, ShoppingBag
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { dealApiService } from '../../services/deal.api';
import { DEALS_QUERY_KEY, useDeleteDeal , useUpdateDealStatus, } from '../../hooks/deal';
// import { useDeleteDeal } from '../hooks/useDeleteDeal';
// import { useUpdateDealStatus } from '../hooks/useDealAnalytics';
import { usePermission } from '../../hooks/usePermission';
import DealStatusBadge from '../../components/deals/DealStatusBadge';
import DealProfitCard from '../../components/deals/DealProfitCard';
import toast from 'react-hot-toast';
import { IDealItem } from '../../types/deal.types';

const DealDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { hasPermission } = usePermission();

  const { data: deal, isLoading } = useQuery({
    queryKey: [DEALS_QUERY_KEY, id],
    queryFn: () => dealApiService.getDealById(id!),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
  });

  const { mutate: deleteDeal } = useDeleteDeal();
  const { mutate: updateStatus } = useUpdateDealStatus();

  const handleDelete = () => {
    if (!id || !window.confirm('Delete this deal? This action cannot be undone.')) return;
    deleteDeal(id, {
      onSuccess: () => {
        toast.success('Deal deleted');
        navigate('/admin/deals');
      }
    });
  };

  const handleToggleStatus = () => {
    if (!id || !deal) return;
    const newStatus = deal.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    updateStatus({ id, status: newStatus });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader className="w-10 h-10 text-indigo-400 animate-spin" />
        <span className="text-slate-400 text-sm font-medium">Loading deal details...</span>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <p className="text-slate-400 font-semibold text-sm">Deal not found.</p>
        <button
          type="button"
          onClick={() => navigate('/admin/deals')}
          className="mt-4 text-indigo-400 hover:text-indigo-300 underline text-sm"
        >
          Back to Deals
        </button>
      </div>
    );
  }

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4 justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/admin/deals')}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-all flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-white tracking-tight">{deal.name}</h1>
              <DealStatusBadge status={deal.status} />
            </div>
            <p className="text-slate-400 text-sm">{deal.description}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {hasPermission('deal.activate') && (
            <button
              type="button"
              onClick={handleToggleStatus}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all text-sm font-semibold ${
                deal.status === 'ACTIVE'
                  ? 'bg-slate-800 border-white/10 text-slate-300 hover:text-white'
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
              }`}
            >
              {deal.status === 'ACTIVE' ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
              {deal.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
            </button>
          )}
          {hasPermission('deal.update') && (
            <button
              type="button"
              onClick={() => navigate(`/admin/deals/${id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl transition-all text-sm font-semibold"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
          )}
          {hasPermission('deal.delete') && (
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl transition-all text-sm font-semibold"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Deal Summary Card */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                <Tag className="w-4 h-4 text-indigo-400" />
              </div>
              <h2 className="text-white font-bold text-base">Deal Summary</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Type</p>
                <p className="text-white font-bold text-sm">{deal.type}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Selling Price</p>
                <p className="text-white font-bold text-sm">{deal.sellingPrice.toLocaleString()} PKR</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Cost Price</p>
                <p className="text-white font-bold text-sm">{deal.costPrice?.toLocaleString() ?? 'Unavailable'} PKR</p>
              </div>
              {deal.couponCode && (
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Coupon Code</p>
                  <p className="text-white font-bold font-mono text-sm">{deal.couponCode}</p>
                </div>
              )}
              {deal.discountValue !== undefined && (
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Discount</p>
                  <p className="text-white font-bold text-sm">
                    {deal.type === 'PERCENTAGE' ? `${deal.discountValue}%` : `${deal.discountValue} PKR`}
                  </p>
                </div>
              )}
              {deal.buyQty && deal.getQty && (
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Buy-Get Rule</p>
                  <p className="text-white font-bold text-sm">Buy {deal.buyQty} Get {deal.getQty}</p>
                </div>
              )}
              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Total Used</p>
                <p className="text-white font-bold text-sm">{deal.totalUsed.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Products in Deal */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Package className="w-4 h-4 text-purple-400" />
              </div>
              <h2 className="text-white font-bold text-base">Items in Deal</h2>
              <span className="ml-auto px-2 py-0.5 bg-white/10 text-slate-400 text-xs rounded-full font-semibold">
                {deal.items?.length || 0} items
              </span>
            </div>
            <div className="space-y-2">
              {deal.items?.length > 0 ? deal.items.map((item: IDealItem, idx: number) => {
                const product = typeof item.productId === 'object' ? item.productId : null;
                return (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                    {product?.image?.url ? (
                      <img src={product.image.url} alt={product.name} className="w-10 h-10 object-cover rounded-lg" />
                    ) : (
                      <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-slate-500 text-xs">
                        N/A
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-white font-semibold text-sm">{product?.name ?? 'Unknown Product'}</p>
                      <p className="text-slate-500 text-xs mt-0.5">
                        Qty: {item.quantity}
                        {item.isFree && <span className="ml-2 text-emerald-400 font-bold">FREE</span>}
                      </p>
                    </div>
                    {product?.price && (
                      <span className="text-slate-400 text-xs font-semibold">{product.price.toLocaleString()} PKR</span>
                    )}
                  </div>
                );
              }) : (
                <p className="text-slate-500 text-sm text-center py-4">No items attached to this deal.</p>
              )}
            </div>
          </div>

          {/* Performance Stats */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <BarChart2 className="w-4 h-4 text-emerald-400" />
              </div>
              <h2 className="text-white font-bold text-base">Performance</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Orders', value: deal.totalOrders?.toLocaleString() ?? '0', icon: ShoppingBag, color: 'text-indigo-400' },
                { label: 'Total Revenue', value: `${deal.totalRevenue?.toLocaleString() ?? '0'} PKR`, icon: TrendingUp, color: 'text-emerald-400' },
                { label: 'Total Cost', value: `${deal.totalCost?.toLocaleString() ?? 'Unavailable'} PKR`, icon: BarChart2, color: 'text-amber-400' },
                { label: 'Total Profit', value: `${deal.totalProfit?.toLocaleString() ?? 'Unavailable'} PKR`, icon: TrendingUp, color: 'text-purple-400' },
              ].map(stat => (
                <div key={stat.label} className="bg-white/5 rounded-xl p-4">
                  <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
                  <p className="text-white font-bold text-sm">{stat.value}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          {/* Profit Card */}
          {deal.costPrice !== undefined && (
            <DealProfitCard sellingPrice={deal.sellingPrice} costPrice={deal.costPrice} />
          )}

          {/* Validity & Schedule */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-amber-400" />
              </div>
              <h2 className="text-white font-bold text-base">Validity</h2>
            </div>
            {deal.startDate && (
              <div>
                <p className="text-slate-500 text-xs mb-1">Start Date</p>
                <p className="text-white text-sm font-semibold">{new Date(deal.startDate).toLocaleDateString()}</p>
              </div>
            )}
            {deal.endDate && (
              <div>
                <p className="text-slate-500 text-xs mb-1">End Date</p>
                <p className="text-white text-sm font-semibold">{new Date(deal.endDate).toLocaleDateString()}</p>
              </div>
            )}
            {deal.startTime && deal.endTime && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <p className="text-white text-sm font-semibold">{deal.startTime} – {deal.endTime}</p>
              </div>
            )}
            {deal.daysOfWeek && deal.daysOfWeek.length > 0 && (
              <div>
                <p className="text-slate-500 text-xs mb-2">Active Days</p>
                <div className="flex flex-wrap gap-1.5">
                  {days.map((day, i) => (
                    <span
                      key={i}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                        deal.daysOfWeek!.includes(i)
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                          : 'bg-white/5 text-slate-600 border border-white/5'
                      }`}
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Branches */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-7 h-7 rounded-lg bg-sky-500/20 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-sky-400" />
              </div>
              <h2 className="text-white font-bold text-base">Branches</h2>
            </div>
            <p className="text-slate-300 text-sm font-semibold">
              {deal.branchIds?.length
                ? `${deal.branchIds.length} branch${deal.branchIds.length > 1 ? 'es' : ''} assigned`
                : 'All branches'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealDetailsPage;
