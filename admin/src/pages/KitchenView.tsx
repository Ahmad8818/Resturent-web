import React, { useState, useEffect, useRef } from 'react';
import {
  ChefHat, Clock, AlertTriangle, CheckCircle2, Play,
  ChevronRight, Volume2, VolumeX, Maximize2, Minimize2, User, Power, Loader2
} from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import {
  useLiveOrders,
  useUpdateOrderStatus,
  useAcceptOrder,
  useStartPreparing,
  useMarkReady,
  useRejectOrder,
  useToggleDuty,
} from '../hooks/order';
import { useAuth } from '../hooks/useAuth';
import { Order, OrderStatus } from '../types';
import toast from 'react-hot-toast';

export const KitchenView = () => {
  const { user, refetch: refetchUser } = useAuth() as any;
  const { data: orders = [], isLoading } = useLiveOrders();
  const updateStatus = useUpdateOrderStatus();
  const acceptOrder = useAcceptOrder();
  const startPreparing = useStartPreparing();
  const markReady = useMarkReady();
  const rejectOrder = useRejectOrder();
  const toggleDuty = useToggleDuty();
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const prevOrdersCount = useRef(orders.length);

  // Optimistic local duty state (syncs from user on mount)
  const [isOnDuty, setIsOnDuty] = useState<boolean>(user?.onDuty ?? false);

  useEffect(() => {
    if (user) setIsOnDuty(user.onDuty ?? false);
  }, [user]);

  // Sound notification for new orders
  useEffect(() => {
    if (orders.length > prevOrdersCount.current && !isMuted) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play().catch(e => console.log('Audio play failed:', e));
      toast('New order received!', { icon: '🔔' });
    }
    prevOrdersCount.current = orders.length;
  }, [orders, isMuted]);

  const handleStatusUpdate = (orderId: string, status: OrderStatus) => {
    updateStatus.mutate({ id: orderId, status });
  };

  const handleToggleDuty = () => {
    toggleDuty.mutate(undefined, {
      onSuccess: (data) => {
        setIsOnDuty(data.data.onDuty);
        if (refetchUser) refetchUser();
      }
    });
  };

  const activeOrders = orders.filter(o => ['CONFIRMED', 'PREPARING'].includes(o.orderStatus));
  const readyOrders = orders.filter(o => o.orderStatus === 'READY');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 font-medium">Loading Kitchen Queue...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${isFullscreen ? 'fixed inset-0 z-[100] bg-[#0B0F19] p-8 overflow-y-auto' : ''}`}>
      {/* Header Area */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <ChefHat className="w-8 h-8 text-indigo-400" />
            Kitchen Display System
          </h1>
          <p className="text-gray-400 font-medium mt-1">
            Managing <span className="text-indigo-400">{activeOrders.length}</span> active preparations
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* ── ON DUTY / OFF DUTY TOGGLE ── */}
          <button
            onClick={handleToggleDuty}
            disabled={toggleDuty.isPending}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-sm uppercase tracking-widest transition-all shadow-lg ${isOnDuty
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/25'
              : 'bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10'
              }`}
          >
            {toggleDuty.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Power className={`w-4 h-4 ${isOnDuty ? 'text-white' : 'text-gray-500'}`} />
            )}
            <span className={`w-2 h-2 rounded-full ${isOnDuty ? 'bg-white animate-pulse' : 'bg-gray-600'}`} />
            {isOnDuty ? 'On Duty' : 'Off Duty'}
          </button>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3 rounded-xl transition-all ${isMuted ? 'bg-rose-500/10 text-rose-400' : 'bg-white/5 text-gray-400 hover:text-white'}`}
          >
            {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-3 rounded-xl bg-white/5 text-gray-400 hover:text-white transition-all"
          >
            {isFullscreen ? <Minimize2 className="w-6 h-6" /> : <Maximize2 className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Off-Duty Warning Banner */}
      {!isOnDuty && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300">
          <Power className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <p className="text-sm font-bold">
            You are currently <span className="text-rose-400">Off Duty</span>. New orders will not be auto-assigned to you. Click <span className="text-white">"Go On Duty"</span> to start receiving orders.
          </p>
          <button
            onClick={handleToggleDuty}
            disabled={toggleDuty.isPending}
            className="ml-auto px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-black text-xs uppercase tracking-widest whitespace-nowrap transition-all"
          >
            Go On Duty
          </button>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {activeOrders.map((order) => (
          <GlassCard key={order._id} className={`flex flex-col h-full border-l-4 ${order.orderStatus === 'PREPARING' ? 'border-l-indigo-500' : 'border-l-amber-500'}`}>
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-white">#{order.orderCode}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${order.orderStatus === 'PREPARING' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-amber-500/20 text-amber-400'}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 mt-2">
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      <Clock className="w-4 h-4" />
                      <OrderTimer startTime={order.createdAt} />
                    </div>
                    {order.chefAssignment?.chefId && (
                      <div className="flex flex-col gap-0.5 mt-1 border-t border-white/5 pt-2">
                        <div className="flex items-center gap-2 text-indigo-400/80 text-xs font-bold uppercase">
                          <ChefHat className="w-3.5 h-3.5" />
                          Chef: {typeof order.chefAssignment.chefId === 'string' ? 'Assigned' : order.chefAssignment.chefId.name}
                        </div>
                        {typeof order.chefAssignment.chefId !== 'string' && (
                          <div className="flex items-center gap-2">
                            {/* On-duty indicator */}
                            <span className={`w-1.5 h-1.5 rounded-full ${(order.chefAssignment.chefId as any).onDuty
                              ? 'bg-emerald-500'
                              : 'bg-rose-500 animate-pulse'
                              }`} />
                            <span className="text-[10px] text-gray-500 font-medium">
                              {(order.chefAssignment.chefId as any).onDuty ? '🟢 On Duty' : '🔴 Off Duty'} &nbsp;·&nbsp;
                              {order.chefAssignment.chefId.activeOrdersCount || 0}/{order.chefAssignment.chefId.maxCapacity || 2} orders
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {/* Priority Indicator */}
                <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
              </div>

              {/* Items List */}
              <div className="space-y-3 mb-6">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <p className="text-lg font-bold text-white flex items-center gap-2">
                        <span className="text-indigo-400">{item.quantity}x</span> {item.name}
                      </p>
                      {item.spiceLevel && (
                        <p className="text-xs text-rose-400 font-bold uppercase mt-1">🔥 {item.spiceLevel} Spice</p>
                      )}
                      {item.addons && item.addons.length > 0 && (
                        <p className="text-[10px] text-gray-400 mt-1 italic">Extras: {item.addons.join(', ')}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {order.specialInstructions && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-6">
                  <p className="text-[10px] font-bold text-amber-400 uppercase mb-1">Note:</p>
                  <p className="text-sm text-amber-100 font-medium italic">"{order.specialInstructions}"</p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="p-4 border-t border-white/5 bg-white/5 flex gap-3">
              {order.orderStatus === 'CONFIRMED' && !order.chefAssignment?.acceptedAt && (
                <div className="flex w-full gap-2">
                  <button
                    onClick={() => acceptOrder.mutate(order._id)}
                    disabled={acceptOrder.isPending}
                    className="flex-1 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-xl font-black text-lg flex items-center justify-center gap-3 transition-all shadow-lg active:scale-95"
                  >
                    <CheckCircle2 className="w-6 h-6" /> ACCEPT
                  </button>
                  <button
                    onClick={() => rejectOrder.mutate(order._id)}
                    disabled={rejectOrder.isPending}
                    className="px-4 py-4 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 rounded-xl transition-all"
                    title="Reject Assignment"
                  >
                    <AlertTriangle className="w-6 h-6" />
                  </button>
                </div>
              )}

              {order.orderStatus === 'CONFIRMED' && order.chefAssignment?.acceptedAt && (
                <button
                  onClick={() => startPreparing.mutate(order._id)}
                  disabled={startPreparing.isPending}
                  className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white rounded-xl font-black text-lg flex items-center justify-center gap-3 transition-all shadow-lg active:scale-95"
                >
                  <Play className="w-6 h-6" /> START COOKING
                </button>
              )}

              {order.orderStatus === 'PREPARING' && (
                <button
                  onClick={() => markReady.mutate(order._id)}
                  disabled={markReady.isPending}
                  className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-xl font-black text-lg flex items-center justify-center gap-3 transition-all shadow-lg active:scale-95"
                >
                  <CheckCircle2 className="w-6 h-6" /> MARK AS READY
                </button>
              )}
            </div>
          </GlassCard>
        ))}

        {activeOrders.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center opacity-20 border-2 border-dashed border-white/10 rounded-3xl">
            <ChefHat className="w-24 h-24 mb-4" />
            <h3 className="text-2xl font-black uppercase tracking-widest">No orders in queue</h3>
          </div>
        )}
      </div>

      {/* Ready Orders Horizontal Scroll */}
      {readyOrders.length > 0 && (
        <div className="mt-12 backdrop-blur-xl bg-white/5 rounded-3xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              Ready at Counter ({readyOrders.length})
            </h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
            {readyOrders.map(order => (
              <div key={order._id} className="min-w-[200px] p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-2xl font-black text-white">#{order.orderCode}</p>
                <p className="text-xs text-gray-500 mt-1 uppercase font-bold">{order.orderType}</p>
                <button
                  onClick={() => handleStatusUpdate(order._id,
                    order.orderType === 'online' ? 'OUT_FOR_DELIVERY' :
                      order.orderType === 'takeaway' ? 'PICKED_UP' : 'SERVED'
                  )}
                  className="mt-3 text-xs font-bold text-indigo-400 flex items-center mx-auto gap-1"
                >
                  {order.orderType === 'online' ? 'Start Delivery' :
                    order.orderType === 'takeaway' ? 'Pick up' : 'Serve'} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper component for live timer
const OrderTimer = ({ startTime }: { startTime: string }) => {
  const [elapsed, setElapsed] = useState('');

  useEffect(() => {
    const update = () => {
      const diff = Date.now() - new Date(startTime).getTime();
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setElapsed(`${mins}m ${secs}s`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  return <span>{elapsed} ago</span>;
};


