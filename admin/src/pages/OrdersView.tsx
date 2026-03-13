import React, { useState, useMemo, useEffect } from 'react';
import { Edit, MoreVertical, ShoppingBag, Loader } from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { StatusDropdown } from '../components/ui/StatusDropdown';
import { CanAccess } from '../components/CanAccess';
import { orderService, Order } from '../services/orderService';
import { useAuth } from '../context/AuthContext';

export const OrdersView = () => {
  const [filter, setFilter] = useState('All');
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await orderService.fetchAllOrders();
      setOrders(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load orders. Please try again.');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredOrders = useMemo(() => {
    if (filter === 'All') return orders;
    return orders.filter(o => o.orderStatus === filter);
  }, [filter, orders]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const updatedOrder = await orderService.updateOrderStatus(orderId, newStatus);
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order._id === orderId ? updatedOrder : order
        )
      );
    } catch (err: any) {
      console.error('Failed to update status:', err);
      throw err;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Loader className="w-8 h-8 text-indigo-400 animate-spin" />
          <p className="text-gray-400">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white">Orders Management</h1>
        <div className="flex space-x-2 bg-[#1A1F2C] p-1 rounded-lg border border-white/10 overflow-x-auto">
          {['All', 'pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                filter === status ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
          {error}
        </div>
      )}

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-xs sm:text-sm border-b border-white/10">
                <th className="p-3 sm:p-4 font-medium">Order ID</th>
                <th className="p-3 sm:p-4 font-medium hidden sm:table-cell">Customer</th>
                <th className="p-3 sm:p-4 font-medium hidden md:table-cell">Date & Time</th>
                <th className="p-3 sm:p-4 font-medium">Items</th>
                <th className="p-3 sm:p-4 font-medium hidden sm:table-cell">Total</th>
                <th className="p-3 sm:p-4 font-medium">Status</th>
                <th className="p-3 sm:p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs sm:text-sm divide-y divide-white/5">
              {filteredOrders.length > 0 ? (
                filteredOrders.map(order => (
                  <tr key={order._id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 sm:p-4 font-medium text-indigo-400">{order.orderCode}</td>
                    <td className="p-3 sm:p-4 text-white hidden sm:table-cell">
                      {order.user?.name || 'Guest'}
                    </td>
                    <td className="p-3 sm:p-4 text-gray-400 hidden md:table-cell">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3 sm:p-4 text-gray-300">{order.items.length}</td>
                    <td className="p-3 sm:p-4 font-semibold text-white hidden sm:table-cell">
                      ${order.totalAmount.toFixed(2)}
                    </td>
                    <td className="p-3 sm:p-4">
                      <StatusDropdown
                        currentStatus={order.orderStatus}
                        orderId={order._id}
                        onStatusChange={(newStatus) =>
                          handleStatusChange(order._id, newStatus)
                        }
                      />
                    </td>
                    <td className="p-3 sm:p-4 text-right">
                      <CanAccess requiredRole="admin">
                        <button className="text-gray-400 hover:text-white transition-colors">
                          <MoreVertical className="w-4 h-4 inline" />
                        </button>
                      </CanAccess>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-gray-500">
                    <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-20" />
                    <p>No orders found for this filter.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};
