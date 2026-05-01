import React from 'react';
import { 
  Truck, MapPin, Phone, Package, CheckCircle2, 
  Clock, Navigation2, MoreVertical, Loader2
} from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { useOrdersQuery, useUpdateOrderStatus } from '../hooks/order';
import { Order, OrderStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const DeliveryView = () => {
  const { user } = useAuth();
  const { data: orders = [], isLoading } = useOrdersQuery({
    assignedTo: user?._id || '',
    orderStatus: 'READY,OUT_FOR_DELIVERY,DELIVERED'
  });
  const updateStatus = useUpdateOrderStatus();

  const handleStatusUpdate = (orderId: string, status: OrderStatus) => {
    updateStatus.mutate({ id: orderId, status });
  };

  const pendingDeliveries = orders.filter(o => o.orderStatus === 'READY');
  const activeDeliveries = orders.filter(o => o.orderStatus === 'OUT_FOR_DELIVERY');
  const deliveredButNotCompleted = orders.filter(o => o.orderStatus === 'DELIVERED');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-white tracking-tight">Delivery Tasks</h1>
        <p className="text-gray-400 font-medium">Manage your assigned deliveries for this shift</p>
      </div>

      {/* Task Tabs/Groups */}
      <div className="space-y-6">
        {/* Active Deliveries - In Progress */}
        {activeDeliveries.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <Navigation2 className="w-4 h-4" /> In Progress ({activeDeliveries.length})
            </h2>
            {activeDeliveries.map(order => (
              <DeliveryCard 
                key={order._id} 
                order={order} 
                onDeliver={() => handleStatusUpdate(order._id, 'DELIVERED')}
                isUpdating={updateStatus.isPending}
                label="Mark Delivered"
              />
            ))}
          </div>
        )}

        {/* Delivered but not Completed */}
        {deliveredButNotCompleted.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-green-400 uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Delivered ({deliveredButNotCompleted.length})
            </h2>
            {deliveredButNotCompleted.map(order => (
              <DeliveryCard 
                key={order._id} 
                order={order} 
                onDeliver={() => handleStatusUpdate(order._id, 'COMPLETED')}
                isUpdating={updateStatus.isPending}
                label="Complete Order"
              />
            ))}
          </div>
        )}

        {/* Pending Shipments */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
             <Package className="w-4 h-4" /> Ready for Pickup ({pendingDeliveries.length})
          </h2>
          {pendingDeliveries.map(order => (
            <DeliveryCard 
              key={order._id} 
              order={order} 
              onDeliver={() => handleStatusUpdate(order._id, 'OUT_FOR_DELIVERY')}
              isUpdating={updateStatus.isPending}
              label="Start Delivery"
            />
          ))}
          {pendingDeliveries.length === 0 && activeDeliveries.length === 0 && (
            <div className="text-center py-20 opacity-20 border-2 border-dashed border-white/10 rounded-3xl">
              <Truck className="w-16 h-16 mx-auto mb-4" />
              <p className="text-lg font-bold">No tasks assigned</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DeliveryCard = ({ order, onDeliver, isUpdating, label = "Mark Delivered" }: { 
  order: Order, 
  onDeliver: () => void, 
  isUpdating: boolean,
  label?: string 
}) => {
  return (
    <GlassCard className="relative overflow-hidden group">
      <div className="p-5 space-y-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <Hash className="w-6 h-6" />
             </div>
             <div>
                <p className="text-lg font-black text-white">{order.orderCode}</p>
                <div className="flex items-center gap-2 mt-0.5">
                   <StatusBadge status={order.orderStatus} />
                   {order.priority === 'urgent' && (
                     <span className="bg-rose-500/20 text-rose-400 text-[10px] font-black uppercase px-2 py-0.5 rounded animate-pulse">Urgent</span>
                   )}
                </div>
             </div>
          </div>
          <button className="p-2 text-gray-500 hover:text-white transition-colors">
             <MoreVertical className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 pt-2">
           <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gray-500 mt-1 flex-shrink-0" />
              <div>
                 <p className="text-sm text-gray-300 font-medium leading-relaxed">
                   {order.deliveryAddress.street}, {order.deliveryAddress.city}
                 </p>
              </div>
           </div>

           <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-500 flex-shrink-0" />
                <p className="text-sm text-indigo-400 font-bold hover:underline cursor-pointer">
                  {order.user?.phone || 'No phone provided'}
                </p>
           </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
           <a 
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.deliveryAddress.street + ' ' + (order.deliveryAddress.city || ''))}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-white/10 transition-all font-mono"
           >
              <Navigation2 className="w-4 h-4" /> NAVIGATE
           </a>
           <button 
              onClick={onDeliver}
              disabled={isUpdating}
              className={`flex-[2] py-3 text-xs font-black rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${
                order.orderStatus === 'READY' 
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white' 
                : order.orderStatus === 'DELIVERED'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white'
              }`}
           >
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              {label.toUpperCase()}
           </button>
        </div>
      </div>
    </GlassCard>
  );
};

const Hash = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
  </svg>
);
