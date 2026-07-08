import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/config/api';
import { useQuery } from '@tanstack/react-query';
import {
  ShoppingBag, ArrowLeft, RefreshCw, AlertCircle,
  Clock, CheckCircle2, ChefHat, PackageCheck, Truck, XCircle, ChevronRight, Navigation,
  Utensils
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useBranch } from '@/hooks/useBranch';
import { OrderStatus } from '@/types/order';

// ─── Backend-matching Interfaces ───────────────────────────────────────────────
interface IOrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
}

interface IDeliveryAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

interface IOrder {
  _id: string;
  orderCode: string;
  userId: string;
  branchId: string;
  items: IOrderItem[];
  deliveryAddress: IDeliveryAddress;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: OrderStatus;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

const STATUS_CONFIG: Record<string, { label: string, color: string, Icon: any }> = {
  CREATED: { label: 'Created', color: 'bg-yellow-100 text-yellow-600 border-yellow-200', Icon: Clock },
  CONFIRMED: { label: 'Confirmed', color: 'bg-blue-100 text-blue-600 border-blue-200', Icon: CheckCircle2 },
  PREPARING: { label: 'Preparing', color: 'bg-orange-100 text-orange-600 border-orange-200', Icon: ChefHat },
  READY: { label: 'Ready', color: 'bg-green-100 text-green-600 border-green-200', Icon: PackageCheck },
  SERVED: { label: 'Served', color: 'bg-indigo-100 text-indigo-600 border-indigo-200', Icon: Utensils },
  PICKED_UP: { label: 'Picked Up', color: 'bg-indigo-100 text-indigo-600 border-indigo-200', Icon: PackageCheck },
  OUT_FOR_DELIVERY: { label: 'On the Way', color: 'bg-blue-100 text-blue-600 border-blue-200', Icon: Truck },
  DELIVERED: { label: 'Delivered', color: 'bg-green-100 text-green-600 border-green-200', Icon: CheckCircle2 },
  COMPLETED: { label: 'Completed', color: 'bg-slate-900 text-white border-slate-950', Icon: CheckCircle2 },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-600 border-red-200', Icon: XCircle },
};

// ─── Skeleton ──────────────────────────────────────────────────────────────────
const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-slate-200 rounded-lg ${className}`} />
);

const TableSkeleton: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
    <div className="flex justify-between items-center mb-8">
      <Skeleton className="w-48 h-10" />
      <Skeleton className="w-32 h-10" />
    </div>
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex gap-4 items-center">
            <Skeleton className="w-24 h-6" />
            <Skeleton className="flex-1 h-6" />
            <Skeleton className="w-20 h-6" />
            <Skeleton className="w-20 h-6" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────
export const OrderStatusPage: React.FC = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { selectedBranch } = useBranch();
  const navigate = useNavigate();
  const activeBranchId = selectedBranch?._id || '';

  // 1. Fetch all user orders with React Query
  const {
    data: orders = [] as IOrder[],
    isLoading: isFetching,
    error,
    refetch
  } = useQuery({
    queryKey: ['myOrders', user?._id, activeBranchId],
    queryFn: async () => {
      const response = await api.get<{ success: boolean; data: any }>(
        `/api/orders/my-orders?limit=20${activeBranchId ? `&branchId=${activeBranchId}` : ''}`
      );
      const data = response.data.data;
      // Handle both raw array and paginated object structure { orders, total }
      if (Array.isArray(data)) return data;
      if (data && Array.isArray(data.orders)) return data.orders;
      return [];
    },
    enabled: !!user && !authLoading,
    refetchInterval: 120000, // Poll every 2 minutes to keep it live
  });

  const fetchError = error ? (error as any)?.response?.data?.message || 'Failed to load your orders.' : '';

  if (authLoading || isFetching) return <TableSkeleton />;

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center">
          <ShoppingBag size={52} className="text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Sign in to view orders</h2>
          <button onClick={() => navigate('/login')} className="mt-4 bg-orange-500 text-white font-bold px-8 py-3 rounded-2xl hover:bg-orange-600 transition-colors">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <AlertCircle size={52} className="text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Something went wrong</h2>
          <p className="text-slate-500 mb-6 text-sm">{fetchError}</p>
          <button onClick={() => refetch()} className="flex items-center gap-2 bg-orange-500 text-white font-bold px-6 py-3 rounded-2xl mx-auto hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20">
            <RefreshCw size={16} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  const sortedOrders = [...orders].sort((a, b) => {
    const activeStatuses = ['CREATED', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'PICKED_UP', 'OUT_FOR_DELIVERY'];
    const isAActive = activeStatuses.includes(a.orderStatus);
    const isBActive = activeStatuses.includes(b.orderStatus);

    if (isAActive && !isBActive) return -1;
    if (!isAActive && isBActive) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Find the latest non-delivered order
  const latestNonDeliveredOrder = sortedOrders.find(
    order => order.orderStatus !== 'COMPLETED' && order.orderStatus !== 'DELIVERED' && order.orderStatus !== 'CANCELLED'
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* ── Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Orders</h1>
              {latestNonDeliveredOrder && (
                <div
                  onClick={() => navigate(`/track/${latestNonDeliveredOrder.orderCode}`)}
                  className="flex items-center gap-1.5 bg-orange-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full animate-pulse cursor-pointer hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20"
                >
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                  LIVE TRACKING
                </div>
              )}
            </div>
            <p className="text-slate-500 text-sm mt-1 font-medium italic text-orange-600/80">Active orders prioritized first</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 bg-white text-slate-600 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold shadow-sm hover:bg-slate-50 transition-all"
            >
              <ArrowLeft size={16} /> Home
            </button>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 bg-white text-orange-500 px-4 py-2.5 rounded-xl border border-orange-100 text-sm font-bold shadow-sm hover:bg-orange-50 transition-all group"
            >
              <RefreshCw size={16} className={isFetching ? 'animate-spin' : 'group-active:animate-spin'} /> Refresh
            </button>
          </div>
        </div>

        {/* ── Track Latest Non-Delivered Order ─────────────────────────────── */}
        {latestNonDeliveredOrder && (
          <div className="bg-gradient-to-r from-orange-50 to-orange-100/50 border-2 border-orange-300 rounded-3xl p-6 shadow-lg shadow-orange-200/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-black uppercase tracking-widest text-orange-600 mb-1">📍 Track Your Order</p>
                <h2 className="text-xl font-black text-orange-900 mb-2">Your order is {STATUS_CONFIG[latestNonDeliveredOrder.orderStatus]?.label || 'processing'}!</h2>
                <p className="text-sm text-orange-800">
                  Order <span className="font-bold">#{latestNonDeliveredOrder.orderCode}</span> • {latestNonDeliveredOrder.items.length} {latestNonDeliveredOrder.items.length === 1 ? 'item' : 'items'} • ₨{latestNonDeliveredOrder.totalAmount.toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => navigate(`/track/${latestNonDeliveredOrder.orderCode}`)}
                className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-black px-6 py-3 rounded-2xl transition-all shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 active:scale-95 whitespace-nowrap"
              >
                <Navigation size={18} /> Track Now
              </button>
            </div>
          </div>
        )}

        {/* ── Orders Table Section ─────────────────────────────────────────── */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
          {sortedOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Order Items</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Total Price</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Order ID</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Date</th>
                    <th className="px-6 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedOrders.map((order) => {
                    const status = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.pending;
                    const StatusIcon = status.Icon;
                    const isNonDelivered = order.orderStatus !== 'COMPLETED' && order.orderStatus !== 'DELIVERED' && order.orderStatus !== 'CANCELLED';

                    return (
                      <tr key={order._id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-5">
                          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black tracking-wide border transition-all ${status.color}`}>
                            <StatusIcon size={12} className={order.orderStatus !== 'delivered' && order.orderStatus !== 'cancelled' ? 'animate-pulse' : ''} />
                            {status.label.toUpperCase()}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col max-w-[200px]">
                            <span className="text-sm font-bold text-slate-800 line-clamp-1 truncate">
                              {order.items.map((i: IOrderItem) => i.name).join(', ')}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-sm font-black text-slate-900">₨{order.totalAmount.toFixed(2)}</span>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-[11px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-md tracking-tighter">
                            #{order.orderCode}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-600">
                              {new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          {isNonDelivered ? (
                            <button
                              onClick={() => navigate(`/track/${order.orderCode}`)}
                              className="flex items-center gap-1.5 bg-orange-100 hover:bg-orange-200 text-orange-600 font-bold px-3 py-1.5 rounded-lg text-xs transition-all active:scale-95 ml-auto"
                            >
                              <Navigation size={14} /> Track
                            </button>
                          ) : (
                            <span className="text-slate-300 text-sm">
                              <ChevronRight size={20} />
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-24 text-center px-6">
              <ShoppingBag size={64} className="text-slate-100 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-slate-800 mb-2">No orders found</h2>
              <p className="text-slate-500 mb-8 max-w-sm mx-auto">It looks like you haven't placed any orders yet. Ready to try our delicious food?</p>
              <button
                onClick={() => navigate('/')}
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-10 py-4 rounded-3xl transition-all shadow-xl shadow-orange-500/30 hover:-translate-y-1"
              >
                Start Ordering
              </button>
            </div>
          )}
        </div>

        {/* Help section */}
        <div className="bg-orange-500/5 border border-orange-200/50 rounded-2xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
            <AlertCircle size={20} className="text-orange-500" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Need help with an order?</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              If you have any issues with your active orders, please contact our support team. Mention your Order ID for faster assistance.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderStatusPage;
