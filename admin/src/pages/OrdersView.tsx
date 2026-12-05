import React, { useState, useMemo } from 'react';
import { ShoppingBag, Loader, AlertCircle, Eye, User, MapPin, Phone, Mail, Clock, Info, Filter, Calendar } from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { StatusDropdown } from '../components/ui/StatusDropdown';
import { CanAccess } from '../components/CanAccess';
import { Modal } from '../components/Modal';
import { Order, OrderStatus, UserData } from '../types';
import { useLiveOrders, useUpdateOrderStatus, useAssignChef } from '../hooks/order';
import { useUsersQuery } from '../hooks/user';
import toast from 'react-hot-toast';

export const OrdersView = () => {
  const [filter, setFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [dateFilters, setDateFilters] = useState({ fromDate: '', toDate: '' });

  const { data: ledgerOrders, isLoading, error, refetch } = useLiveOrders();
  const orders = useMemo(() => (ledgerOrders ?? []).map(order => {
    const pricing = order.customerPricing;
    if (!pricing) return order;
    return { ...order, ...pricing, items: order.items.map((item, i) => ({ ...item, price: pricing.unitPrices[i] })) };
  }), [ledgerOrders]);
  const updateStatusMutation = useUpdateOrderStatus();
  const assignChefMutation = useAssignChef();
  const { data: usersData } = useUsersQuery();

  const chefs = useMemo(() => {
    return (usersData?.users || []).filter(u => ['chef', 'kitchen'].includes(u.role));
  }, [usersData]);

  const prevCountRef = React.useRef(0);

  React.useEffect(() => {
    if (orders.length > prevCountRef.current && prevCountRef.current !== 0) {
      try {
        // Minimal bloop sound using an inline base64 data URI to avoid external assets
        const audio = new Audio('data:audio/mp3;base64,//NExAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq');
        audio.play().catch(() => { }); // catch autoplay blocks silently
      } catch (e) { }

      const originalTitle = document.title;
      document.title = `(!) New Order - ${orders.length} Active`;
      setTimeout(() => { document.title = originalTitle; }, 3000);
    }
    prevCountRef.current = orders.length;
  }, [orders.length]);

  const filteredOrders = useMemo(() => {
    let result = orders;
    
    // Filter by status
    if (filter !== 'All') {
      result = result.filter((o: Order) => o.orderStatus === filter);
    }

    // Filter by date range
    if (dateFilters.fromDate || dateFilters.toDate) {
      result = result.filter((o: Order) => {
        const orderDate = new Date(o.createdAt).getTime();
        const fromTime = dateFilters.fromDate ? new Date(dateFilters.fromDate).getTime() : 0;
        const toTime = dateFilters.toDate ? new Date(dateFilters.toDate).setHours(23, 59, 59, 999) : Infinity;
        
        return orderDate >= fromTime && orderDate <= toTime;
      });
    }

    return result;
  }, [filter, orders, dateFilters]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateStatusMutation.mutateAsync({ id: orderId, status: newStatus });
    } catch (err) {
      // Error handled by mutation toast
    }
  };

  const openOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Orders Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Manage and track customer orders in real-time
          </p>
        </div>

        <button 
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-all font-semibold"
        >
          <Filter className="w-4 h-4 mr-2" /> Filters
        </button>
      </div>

      {/* Date Filters Panel */}
      {showFilters && (
        <GlassCard className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">From Date</label>
              <input
                type="date"
                value={dateFilters.fromDate}
                onChange={(e) => setDateFilters({ ...dateFilters, fromDate: e.target.value })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">To Date</label>
              <input
                type="date"
                value={dateFilters.toDate}
                onChange={(e) => setDateFilters({ ...dateFilters, toDate: e.target.value })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          {(dateFilters.fromDate || dateFilters.toDate) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {dateFilters.fromDate && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-blue-300 text-sm">
                  From: {dateFilters.fromDate}
                  <button onClick={() => setDateFilters({ ...dateFilters, fromDate: '' })} className="ml-1 font-bold">×</button>
                </div>
              )}
              {dateFilters.toDate && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-300 text-sm">
                  To: {dateFilters.toDate}
                  <button onClick={() => setDateFilters({ ...dateFilters, toDate: '' })} className="ml-1 font-bold">×</button>
                </div>
              )}
            </div>
          )}
        </GlassCard>
      )}

      <div className="flex gap-2 bg-white/5 p-1 rounded-xl border border-white/10 overflow-x-auto max-w-full no-scrollbar print:hidden">
        {['All', 'CREATED', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${filter === status
              ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error?.message || 'Failed to load orders. Click to retry.'}</p>
          <button onClick={() => refetch()} className="ml-auto text-xs font-bold underline">Retry</button>
        </div>
      )}

      <GlassCard className="overflow-hidden border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-wider border-b border-white/10">
                <th className="p-4">View</th>
                <th className="p-4">Order ID</th>
                <th className="p-4 hidden sm:table-cell">Customer</th>
                <th className="p-4 hidden md:table-cell text-center">Date & Time</th>
                <th className="p-4 text-center">Items</th>
                <th className="p-4 hidden sm:table-cell text-right">Amount</th>
                <th className="p-4 print:hidden">Status / Action</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-white/5">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order: Order) => (

                  <tr key={order._id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4 text-center">
                      <button
                        onClick={() => openOrderDetails(order)}
                        className="p-2 text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-all"
                        title="View Details"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                    <td className="p-4 font-mono text-indigo-400 font-semibold">{order.orderCode}</td>
                    <td className="p-4 hidden sm:table-cell">
                      <div className="flex flex-col">
                        <span className="text-white font-medium">{order.user?.name || 'Guest User'}</span>
                        <span className="text-[10px] text-gray-500">{order.user?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-400 hidden md:table-cell text-center">
                      {new Date(order.createdAt).toLocaleDateString()}
                      <span className="block text-[10px] opacity-60">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2 py-1 rounded bg-indigo-500/10 text-indigo-300 text-[10px] font-bold">
                        {order.items.length} ITM
                      </span>
                    </td>
                    <td className="p-4 font-bold text-white hidden sm:table-cell text-right">
                      <span className="text-gray-500 text-[10px] mr-1">{order.currency || 'Currency unrecorded'}</span>
                      {order.totalAmount.toFixed(2)}
                    </td>

                    <td className="p-4 print:hidden">
                      <CanAccess requiredRole={['admin', 'manager']} fallback={<StatusBadge status={order.orderStatus} />}>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={order.orderStatus} />
                          {updateStatusMutation.isPending && updateStatusMutation.variables?.id === order._id ? (
                            <Loader className="w-4 h-4 animate-spin text-indigo-500 m-auto" />
                          ) : (
                            <div className="flex flex-wrap gap-2 ml-4">
                              {order.orderStatus === 'CREATED' && (
                                <>
                                  <button onClick={() => handleStatusChange(order._id, 'CONFIRMED')} className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-green-500/20 transition-all">Accept</button>
                                  <button onClick={() => handleStatusChange(order._id, 'CANCELLED')} className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 px-3 py-1 rounded text-xs font-semibold transition-all">Cancel</button>
                                </>
                              )}
                              {order.orderStatus === 'CONFIRMED' && (
                                <div className="flex flex-col gap-2">
                                  <div className="flex gap-2">
                                    <select
                                      className="bg-white border border-white/10 rounded px-2 py-1 text-xs text-black"
                                      onChange={(e) => assignChefMutation.mutate({ orderId: order._id, chefId: e.target.value })}
                                      value={order.chefAssignment?.chefId ? (typeof order.chefAssignment.chefId === 'string' ? order.chefAssignment.chefId : order.chefAssignment.chefId._id) : ''}
                                    >
                                      <option value="">Assign Chef...</option>
                                      {chefs.map(chef => {
                                        const isOnDuty = chef.onDuty !== false; // default true if undefined
                                        const isFull = (chef.activeOrdersCount || 0) >= (chef.maxCapacity || 2);
                                        const isUnavailable = !isOnDuty || isFull;
                                        return (
                                          <option
                                            key={chef._id}
                                            value={chef._id}
                                            disabled={isUnavailable}
                                          >
                                            {isOnDuty ? '🟢' : '🔴'} {chef.name} — {chef.activeOrdersCount || 0}/{chef.maxCapacity || 2}
                                            {!isOnDuty ? ' (Off Duty)' : isFull ? ' (Full)' : ' (Available)'}
                                          </option>
                                        );
                                      })}
                                    </select>
                                    <button
                                      onClick={() => assignChefMutation.mutate({ orderId: order._id })}
                                      className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1 rounded text-xs font-bold hover:bg-indigo-500/30 transition-all"
                                    >
                                      Auto
                                    </button>
                                  </div>
                                  {order.chefAssignment?.chefId && (
                                    <button onClick={() => handleStatusChange(order._id, 'PREPARING')} className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all">Start Preparing</button>
                                  )}
                                </div>
                              )}
                              {order.orderStatus === 'PREPARING' && (
                                <button onClick={() => handleStatusChange(order._id, 'READY')} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all">Mark as Ready</button>
                              )}
                              {order.orderStatus === 'READY' && (
                                <>
                                  {order.orderType === 'online' && (
                                    <button onClick={() => handleStatusChange(order._id, 'OUT_FOR_DELIVERY')} className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-purple-500/20 transition-all">Out for Delivery</button>
                                  )}
                                  {order.orderType === 'takeaway' && (
                                    <button onClick={() => handleStatusChange(order._id, 'PICKED_UP')} className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-orange-500/20 transition-all">Mark as Picked Up</button>
                                  )}
                                  {order.orderType === 'dinein' && (
                                    <button onClick={() => handleStatusChange(order._id, 'SERVED')} className="bg-teal-500 hover:bg-teal-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-teal-500/20 transition-all">Mark as Served</button>
                                  )}
                                </>
                              )}
                              {order.orderStatus === 'SERVED' && order.orderType === 'dinein' && (
                                <button onClick={() => handleStatusChange(order._id, 'COMPLETED')} className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-all">Complete Order</button>
                              )}
                              {order.orderStatus === 'PICKED_UP' && order.orderType === 'takeaway' && (
                                <button onClick={() => handleStatusChange(order._id, 'COMPLETED')} className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-all">Complete Order</button>
                              )}
                              {order.orderStatus === 'OUT_FOR_DELIVERY' && order.orderType === 'online' && (
                                <button onClick={() => handleStatusChange(order._id, 'DELIVERED')} className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-green-500/20 transition-all">Mark as Delivered</button>
                              )}
                              {order.orderStatus === 'DELIVERED' && order.orderType === 'online' && (
                                <button onClick={() => handleStatusChange(order._id, 'COMPLETED')} className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1 rounded text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-all">Complete Order</button>
                              )}
                            </div>
                          )}
                        </div>
                      </CanAccess>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-20 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-20">
                      <ShoppingBag className="w-16 h-16" />
                      <p className="text-xl font-bold">No orders found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
      {/* Order Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Order Details: ${selectedOrder?.orderCode}`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-6 text-white pb-4">
            {/* Customer & Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                  <User className="w-4 h-4" /> Customer Information
                </h3>
                <div className="space-y-1">
                  <p className="font-semibold text-lg">{selectedOrder.user?.name || 'Guest'}</p>
                  <p className="text-sm text-gray-400 flex items-center gap-2"><Mail className="w-3 h-3" /> {selectedOrder.user?.email || 'N/A'}</p>
                  <p className="text-sm text-gray-400 flex items-center gap-2"><Phone className="w-3 h-3" /> {selectedOrder.user?.phone || 'No phone provided'}</p>
                </div>
              </div>

              <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> Delivery Address
                </h3>
                <div className="space-y-1">
                  <p className="text-sm leading-relaxed">
                    {selectedOrder.deliveryAddress?.street}<br />
                    {selectedOrder.deliveryAddress?.city && `${selectedOrder.deliveryAddress.city}, `}
                    {selectedOrder.deliveryAddress?.state} {selectedOrder.deliveryAddress?.zipCode}
                  </p>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" /> Order Items
              </h3>
              <div className="border border-white/10 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/5 text-gray-400 text-[10px] uppercase font-bold">
                    <tr>
                      <th className="p-3">Item</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Price</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx} className="group transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            {item.image && (
                              <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-white/5" />
                            )}
                            <div className="flex flex-col">
                              <span className="font-medium">{item.name}</span>
                              {item.spiceLevel && item.spiceLevel !== 'Normal' && (
                                <span className="text-[10px] text-orange-400 font-bold uppercase">🔥 {item.spiceLevel}</span>
                              )}
                              {item.addons && item.addons.length > 0 && (
                                <span className="text-[10px] text-indigo-400">{item.addons.join(', ')}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-3 text-center text-gray-400">x{item.quantity}</td>
                        <td className="p-3 text-right text-gray-400">{selectedOrder.currency} {item.price.toFixed(2)}</td>
                        <td className="p-3 text-right font-bold text-white">{selectedOrder.currency} {(item.quantity * item.price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total Breakdown */}
            <div className="flex justify-end p-4 bg-white/5 rounded-xl border border-white/5">
              <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between text-sm text-gray-400">
                  <span>Subtotal</span>
                  <span>{selectedOrder.currency} {selectedOrder.subTotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-400">
                  <span>Delivery Fee</span>
                  <span>{selectedOrder.currency} {selectedOrder.deliveryFee?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-400 border-b border-white/10 pb-2">
                  <span>Tax {selectedOrder.taxRate !== undefined && `(${selectedOrder.taxRate}%)`}</span>
                  <span>{selectedOrder.currency} {selectedOrder.tax?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-indigo-400 pt-1">
                  <span>Total</span>
                  <span>{selectedOrder.currency || 'Currency unrecorded'} {selectedOrder.totalAmount?.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <Info className="w-5 h-5 text-indigo-400 flex-shrink-0" />
              <p className="text-xs text-indigo-300/80 leading-relaxed">
                Special Instructions: {selectedOrder.specialInstructions || 'None'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
