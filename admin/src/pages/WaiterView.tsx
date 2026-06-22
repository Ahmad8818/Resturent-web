import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { TABLE_QUERY_KEY } from '../hooks/table';
import {
  Users, ShoppingBag, Plus, Minus, X, CheckCircle2,
  Utensils, Hash, Layers, ArrowRight, Loader2, Phone, User, Trash2,
  Clock, CheckCircle, List
} from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { useMenuQuery } from '../hooks/menu';
import { useTablesWithStatus } from '../hooks/table';
import { useLiveOrders, useServeOrder } from '../hooks/order';
import { IMenuItem, ITable, OrderItem, ICategory, Order } from '../types';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../config/api';
import { useUpdateBookingStatus } from '../hooks/booking';
import { useBranch } from '../context/BranchContext';

export const WaiterView = () => {
 const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const [activeTab, setActiveTab] = useState<'tables' | 'orders'>('tables');
  const [selectedTable, setSelectedTable] = useState<ITable | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' });
  const [showCustomerForm, setShowCustomerForm] = useState(false);

  const updateBookingStatusMutation = useUpdateBookingStatus();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: tables = [], isLoading: isTablesLoading } = useTablesWithStatus(
    today,
    selectedBranchId || undefined,
  );

  const { data: menuItems = [], isLoading: isMenuLoading } = useMenuQuery();
  const { data: orders = [], isLoading: isOrdersLoading } = useLiveOrders();
  const { mutate: serveOrder, isPending: isServing } = useServeOrder();


  // Filter for READY dine-in orders only as per user request
  const dineinOrders = orders.filter(o => o.orderType === 'dinein' && o.orderStatus === 'READY');
  const readyOrdersCount = dineinOrders.length;

  // Extract unique categories from menu items
  const categories = Array.from(
    new Map(
      menuItems
        .filter(item => item.category)
        .map(item => {
          const cat = item.category;
          const catId = typeof cat === 'string' ? cat : cat._id;
          const catName = typeof cat === 'string' ? cat : cat.name;
          return [catId, { _id: catId, name: catName }] as const;
        })
    ).values()
  ) as unknown as ICategory[];

  // Filter menu items by selected category
  const filteredMenuItems = selectedCategory
    ? menuItems.filter(item => {
      const catId = typeof item.category === 'string' ? item.category : item.category._id;
      return catId === selectedCategory;
    })
    : menuItems;

  // Safely resolve menuItem (which may be a string ID or a populated IMenuItem object)
  const getItemId = (menuItem: string | IMenuItem): string =>
    typeof menuItem === 'string' ? menuItem : menuItem._id;

  const addToCart = (item: IMenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => getItemId(i.menuItem) === item._id);
      if (existing) {
        return prev.map(i => getItemId(i.menuItem) === item._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, {
        menuItem: item._id,
        name: item.name,
        image: item.image?.url || '',
        quantity: 1,
        price: item.price
      }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => getItemId(i.menuItem) !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (getItemId(i.menuItem) === itemId) {
        const newQty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const calculateTotal = () => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handlePlaceOrder = async () => {
    if (!selectedTable) return toast.error('Please select a table');
    if (cart.length === 0) return toast.error('Cart is empty');

    try {
      setIsSubmitting(true);
      const payload = {
        branchId: user?.branchId,
        items: cart.map(i => ({
          menuItemId: i.menuItem,
          quantity: i.quantity
        })),
        orderType: 'dinein',
        tableNumber: selectedTable.tableNumber.toString(),
        paymentMethod: 'COD',
        paymentStatus: 'pending',
        customerName: customerInfo.name || `Table ${selectedTable.tableNumber}`,
        phone: customerInfo.phone || undefined,
      };

      const response = await api.post('/orders', payload);

      if (response.data.success) {

  queryClient.invalidateQueries({
    queryKey: TABLE_QUERY_KEY,
  });

  toast.success('Order placed successfully!');

  setCart([]);
  setSelectedTable(null);
  setCustomerInfo({ name: '', phone: '' });
  setSelectedCategory(null);
  setActiveTab('orders');
}
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isTablesLoading || isMenuLoading || isOrdersLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      </div>
    );
  }
const handleSeatCustomer = (bookingId: string, table: ITable) => {
  updateBookingStatusMutation.mutate(
    { id: bookingId, status: 'seated' },
    {
      onSuccess: () => {
        setSelectedTable(table);
        setActiveTab('tables');
      },
    },
  );
};

const isReservationActive = (reservation: any) => {
  if (!reservation?.time) return false;

  const now = new Date();

  const [hours, minutes] = reservation.time
    .split(':')
    .map(Number);

  const bookingTime = new Date();
  bookingTime.setHours(hours, minutes, 0, 0);

  // show reservation 15 mins before booking time
  const showTime = new Date(
    bookingTime.getTime() - 15 * 60 * 1000
  );

  return now >= showTime;
};
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header & Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Waiter Dashboard</h1>
          <p className="text-gray-400 font-medium mt-1">Manage tables and serve ready orders</p>
        </div>

        <div className="flex p-1.5 bg-white/5 rounded-2xl border border-white/10">
          <button
            onClick={() => setActiveTab('tables')}
            className={`flex items-center px-6 py-2.5 rounded-xl font-black text-sm transition-all ${activeTab === 'tables' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-gray-400 hover:text-white'}`}
          >
            <Utensils className="w-4 h-4 mr-2" />
            CREATE ORDER
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center px-6 py-2.5 rounded-xl font-black text-sm transition-all relative ${activeTab === 'orders' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-gray-400 hover:text-white'}`}
          >
            <List className="w-4 h-4 mr-2" />
            ORDER TRACKING
            {readyOrdersCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full animate-pulse">
                {readyOrdersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'tables' ? (
        /* --- Order Creation Flow --- */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
         
            {!selectedTable ? (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
    {tables.map(table => {
      const status = (table.status || 'available') as 'available' | 'reserved' | 'occupied' | 'no_show';
      const reservation = table.bookings?.[0];
      const isAvailable = status === 'available';

      const cardClasses =
        status === 'available'
          ? 'bg-white/5 border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/5'
          : status === 'reserved'
            ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-400/50'
            : status === 'occupied'
              ? 'bg-rose-500/10 border-rose-500/30'
              : 'bg-slate-500/10 border-slate-500/30';

      const glowClasses =
        status === 'available'
          ? 'bg-indigo-500'
          : status === 'reserved'
            ? 'bg-amber-500'
            : status === 'occupied'
              ? 'bg-rose-500'
              : 'bg-slate-500';

      const badgeClasses =
        status === 'available'
          ? 'bg-white/10 text-gray-400'
          : status === 'reserved'
            ? 'bg-amber-500/20 text-amber-300'
            : status === 'occupied'
              ? 'bg-rose-500/20 text-rose-300'
              : 'bg-slate-500/20 text-slate-300';

      return (
        <div
          key={table._id}
          onClick={() => {
            if (isAvailable) {
              setSelectedTable(table);
              return;
            }

        

            if (
  status === 'reserved' &&
  isReservationActive(reservation)
) {
  toast.error(
    'Reserved customer has arrived. Use Check In.'
  );
  return;
}

// reservation exists but not active yet
if (
  status === 'reserved' &&
  !isReservationActive(reservation)
) {
  setSelectedTable(table);
  return;
}

            if (status === 'occupied') {
              toast.error('This table is already occupied.');
              return;
            }

            toast.error('This table is not available.');
          }}
          className={`relative p-6 rounded-2xl border transition-all group overflow-hidden cursor-pointer ${cardClasses}`}
        >
          <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full blur-2xl opacity-10 ${glowClasses}`} />
          <Utensils className={`w-8 h-8 mb-3 transition-colors ${isAvailable ? 'text-gray-400 group-hover:text-indigo-400' : 'text-white'}`} />
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Table</p>
          <p className="text-3xl font-black text-white">{table.tableNumber}</p>

          <div className="mt-4">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${badgeClasses}`}>
              {status}
            </span>
          </div>

          {/* {reservation && status !== 'available' && ( */}
          {reservation && status !== 'available' && isReservationActive(reservation) && (
            <div className="mt-4 p-3 rounded-xl bg-black/20 border border-white/10 text-left">
              <p className="text-[10px] uppercase tracking-widest text-gray-400">Reservation</p>
              <p className="text-sm font-bold text-white">{reservation.name}</p>
              <p className="text-xs text-gray-400">
                {reservation.time} • {reservation.guests} guests
              </p>
            </div>
          )}

          {/* {status === 'reserved' && reservation?.bookingId && ( */}
          {status === 'reserved' && reservation?.bookingId && isReservationActive(reservation) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSeatCustomer(reservation.bookingId!, table);
              }}
              disabled={updateBookingStatusMutation.isPending}
              className="mt-4 w-full py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase tracking-widest hover:bg-amber-400 transition-all disabled:opacity-50"
            >
              Check In & Use Table
            </button>
          )}

          {status === 'occupied' && table.currentOrder && (
            <div className="mt-4 p-3 rounded-xl bg-black/20 border border-white/10">
              <p className="text-[10px] uppercase tracking-widest text-gray-400">Current Order</p>
              <p className="text-sm font-bold text-white">#{table.currentOrder.orderCode}</p>
              <p className="text-xs text-gray-400">{table.currentOrder.orderStatus}</p>
            </div>
          )}
        </div>
      );
    })}
  </div>
) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 bg-indigo-600/10 p-4 rounded-2xl border border-indigo-500/20">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black text-xl">
                      {selectedTable.tableNumber}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white tracking-tight">Menu Selection</h2>
                      <p className="text-xs text-indigo-300 font-medium">Add items to Table {selectedTable.tableNumber}</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedTable(null)} className="p-2 bg-white/5 hover:bg-white/10 text-rose-400 rounded-xl transition-all">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 custom-scrollbar">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${selectedCategory === null ? 'bg-indigo-500 text-white' : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'}`}
                  >
                    All Items
                  </button>
                  {categories.map(category => (
                    <button
                      key={category._id}
                      onClick={() => setSelectedCategory(category._id)}
                      className={`px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${selectedCategory === category._id ? 'bg-indigo-500 text-white' : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'}`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {filteredMenuItems.map(item => (
                    <button
                      key={item._id}
                      onClick={() => addToCart(item)}
                      className="flex flex-col text-left rounded-2xl bg-white/5 border border-white/5 overflow-hidden hover:border-indigo-500/50 transition-all group"
                    >
                      <div className="h-24 overflow-hidden relative">
                        <img src={item.image?.url} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                        <span className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-xs font-black text-white">₨{item.price}</span>
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-bold text-white line-clamp-1">{item.name}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5 uppercase font-bold tracking-tighter">
                          {typeof item.category === 'string' ? item.category : item.category.name}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <GlassCard className="p-6 sticky top-8 flex flex-col h-[calc(100vh-180px)]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-indigo-400" />
                  Cart
                </h2>
                <span className="px-2 py-1 bg-white/5 rounded-lg text-[10px] font-black text-gray-400 uppercase">{cart.length} ITEMS</span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2 -mr-2">
                {cart.map(item => (
                  <div key={getItemId(item.menuItem)} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 group">
                    <div className="flex-1 min-w-0 pr-3">
                      <p className="text-sm font-bold text-white truncate">{item.name}</p>
                      <p className="text-xs text-indigo-400 font-black">₨{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQuantity(getItemId(item.menuItem), -1)} className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400"><Minus className="w-3 h-3" /></button>
                      <span className="text-sm font-black text-white w-4 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(getItemId(item.menuItem), 1)} className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400"><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                ))}
                {cart.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-20 opacity-20 text-center">
                    <ShoppingBag className="w-12 h-12 mb-4" />
                    <p className="text-xs font-bold uppercase tracking-widest">Select items to begin</p>
                  </div>
                )}
              </div>

              <div className="pt-6 mt-4 border-t border-white/10 space-y-4">
                <button
                  onClick={() => setShowCustomerForm(true)}
                  className="w-full p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all flex items-center justify-between"
                >
                  <span className="text-xs font-bold text-gray-400 uppercase">Customer</span>
                  <span className="text-sm font-bold text-indigo-400 truncate ml-2">{customerInfo.name || 'Click to add'}</span>
                </button>

                <div className="flex justify-between items-end px-1">
                  <span className="text-gray-400 font-bold uppercase text-xs tracking-widest">Grand Total</span>
                  <span className="text-2xl font-black text-white">₨{calculateTotal().toFixed(2)}</span>
                </div>

                <button
                  disabled={isSubmitting || cart.length === 0 || !selectedTable}
                  onClick={handlePlaceOrder}
                  className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 disabled:opacity-30 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/20 active:scale-[0.98] transition-all"
                >
                  {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'PLACE ORDER'}
                </button>
              </div>
            </GlassCard>
          </div>
        </div>
      ) : (
        /* --- Order Tracking & Serving Flow --- */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dineinOrders.length === 0 ? (
            <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white/5 rounded-3xl border border-dashed border-white/10 opacity-40">
              <Clock className="w-16 h-16 mb-4 text-indigo-400" />
              <p className="text-xl font-bold text-white">No Active Dine-in Orders</p>
              <p className="text-sm text-gray-400">Switch to Create Order to start serving tables</p>
            </div>
          ) : (
            dineinOrders.map(order => (
              <GlassCard key={order._id} className={`p-6 flex flex-col border-t-4 ${order.orderStatus === 'READY' ? 'border-t-emerald-500 animate-pulse' : 'border-t-indigo-500'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-black text-sm">
                        {order.tableNumber}
                      </span>
                      <h3 className="font-black text-white">Order #{order.orderCode}</h3>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1 uppercase font-black tracking-widest">
                      {order.customerName}
                    </p>
                  </div>
                  <StatusBadge status={order.orderStatus} />
                </div>

                <div className="flex-1 space-y-2 mb-6">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs font-bold">
                      <span className="text-gray-400">{item.quantity}x {item.name}</span>
                      <span className="text-indigo-400">₨{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 py-4 border-y border-white/5 mb-4">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
                    <span className="text-gray-500">Created By</span>
                    <span className="text-white">
                      {typeof order.waiterFlow?.createdBy === 'object' ? order.waiterFlow.createdBy.name : 'System'}
                    </span>
                  </div>
                  {order.waiterFlow?.servedBy && (
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
                      <span className="text-emerald-500">Served By</span>
                      <span className="text-emerald-400">
                        {typeof order.waiterFlow.servedBy === 'object' ? order.waiterFlow.servedBy.name : 'Unknown'}
                      </span>
                    </div>
                  )}
                  {order.waiterFlow?.servedAt && (
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
                      <span className="text-gray-500">Served Time</span>
                      <span className="text-white">
                        {new Date(order.waiterFlow.servedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  )}
                </div>

                {order.orderStatus === 'READY' ? (
                  <button
                    onClick={() => serveOrder(order._id)}
                    disabled={isServing}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
                  >
                    {isServing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    SERVE ORDER
                  </button>
                ) : (
                  <div className="w-full py-3 bg-white/5 border border-white/10 text-gray-500 rounded-xl font-black text-sm flex items-center justify-center gap-2">
                    <Clock className="w-4 h-4" />
                    {order.orderStatus === 'SERVED' ? 'ALREADY SERVED' : 'IN KITCHEN'}
                  </div>
                )}
              </GlassCard>
            ))
          )}
        </div>
      )}

      {/* Customer Info Modal (Re-used) */}
      {showCustomerForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-[#0B0F19] border border-white/10 rounded-3xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-300">
            <h3 className="text-2xl font-black text-white mb-6">Customer Details</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Name"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-indigo-500 transition-all"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-indigo-500 transition-all"
              />
              <button onClick={() => setShowCustomerForm(false)} className="w-full py-4 bg-indigo-500 text-white rounded-xl font-black text-lg">
                SAVE DETAILS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};



// import React, { useState } from 'react';
// import { useQueryClient } from '@tanstack/react-query';
// import { TABLE_QUERY_KEY, useTablesWithStatus } from '../hooks/table';
// import {
//   ShoppingBag,
//   Plus,
//   Minus,
//   Loader2,
//   Trash2,
//   Clock,
//   CheckCircle,
//   List,
//   Utensils,
// } from 'lucide-react';
// import { GlassCard, StatusBadge } from '../components/ui/Cards';
// import { useMenuQuery } from '../hooks/menu';
// import { useLiveOrders, useServeOrder } from '../hooks/order';
// import { IMenuItem, ITable, OrderItem, ICategory } from '../types';
// import { useAuth } from '../context/AuthContext';
// import toast from 'react-hot-toast';
// import api from '../config/api';
// import { useUpdateBookingStatus } from '../hooks/booking';

// export const WaiterView = () => {
//   const { user } = useAuth();
//   const [activeTab, setActiveTab] = useState<'tables' | 'orders'>('tables');
//   const [selectedTable, setSelectedTable] = useState<ITable | null>(null);
//   const [cart, setCart] = useState<OrderItem[]>([]);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
//   const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' });
//   const [showCustomerForm, setShowCustomerForm] = useState(false);

//   const updateBookingStatusMutation = useUpdateBookingStatus();
//   const queryClient = useQueryClient();
//   const today = new Date().toISOString().split('T')[0];

//   // Let the hook resolve scope:
//   // admin -> selected branch
//   // manager/waiter -> authenticated user's branch
//   const { data: tables = [], isLoading: isTablesLoading } = useTablesWithStatus(today);

//   const { data: menuItems = [], isLoading: isMenuLoading } = useMenuQuery();
//   const { data: orders = [], isLoading: isOrdersLoading } = useLiveOrders();
//   const { mutate: serveOrder, isPending: isServing } = useServeOrder();

//   const dineinOrders = orders.filter(
//     (o) => o.orderType === 'dinein' && o.orderStatus === 'READY',
//   );
//   const readyOrdersCount = dineinOrders.length;

//   const categories = Array.from(
//     new Map(
//       menuItems
//         .filter((item) => item.category)
//         .map((item) => {
//           const cat = item.category;
//           const catId = typeof cat === 'string' ? cat : cat._id;
//           const catName = typeof cat === 'string' ? cat : cat.name;
//           return [catId, { _id: catId, name: catName }] as const;
//         }),
//     ).values(),
//   ) as unknown as ICategory[];

//   const filteredMenuItems = selectedCategory
//     ? menuItems.filter((item) => {
//         const catId = typeof item.category === 'string' ? item.category : item.category._id;
//         return catId === selectedCategory;
//       })
//     : menuItems;

//   const getItemId = (menuItem: string | IMenuItem): string =>
//     typeof menuItem === 'string' ? menuItem : menuItem._id;

//   const addToCart = (item: IMenuItem) => {
//     setCart((prev) => {
//       const existing = prev.find((i) => getItemId(i.menuItem) === item._id);
//       if (existing) {
//         return prev.map((i) =>
//           getItemId(i.menuItem) === item._id
//             ? { ...i, quantity: i.quantity + 1 }
//             : i,
//         );
//       }
//       return [
//         ...prev,
//         {
//           menuItem: item._id,
//           name: item.name,
//           image: item.image?.url || '',
//           quantity: 1,
//           price: item.price,
//         },
//       ];
//     });
//   };

//   const updateQuantity = (itemId: string, delta: number) => {
//     setCart((prev) =>
//       prev.map((i) => {
//         if (getItemId(i.menuItem) === itemId) {
//           const newQty = Math.max(1, i.quantity + delta);
//           return { ...i, quantity: newQty };
//         }
//         return i;
//       }),
//     );
//   };

//   const calculateTotal = () =>
//     cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

//   const handlePlaceOrder = async () => {
//     if (!selectedTable) return toast.error('Please select a table');
//     if (cart.length === 0) return toast.error('Cart is empty');

//     try {
//       setIsSubmitting(true);
//       const payload = {
//         branchId: user?.branchId,
//         items: cart.map((i) => ({
//           menuItemId: i.menuItem,
//           quantity: i.quantity,
//         })),
//         orderType: 'dinein',
//         tableNumber: selectedTable.tableNumber.toString(),
//         paymentMethod: 'COD',
//         paymentStatus: 'pending',
//         customerName: customerInfo.name || `Table ${selectedTable.tableNumber}`,
//         phone: customerInfo.phone || undefined,
//       };

//       const response = await api.post('/orders', payload);

//       if (response.data.success) {
//         queryClient.invalidateQueries({
//           queryKey: TABLE_QUERY_KEY,
//         });

//         toast.success('Order placed successfully!');
//         setCart([]);
//         setSelectedTable(null);
//         setCustomerInfo({ name: '', phone: '' });
//         setSelectedCategory(null);
//         setActiveTab('orders');
//       }
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to place order');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (isTablesLoading || isMenuLoading || isOrdersLoading) {
//     return (
//       <div className="flex items-center justify-center h-96">
//         <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
//       </div>
//     );
//   }

//   const handleSeatCustomer = (bookingId: string, table: ITable) => {
//     updateBookingStatusMutation.mutate(
//       { id: bookingId, status: 'seated' },
//       {
//         onSuccess: () => {
//           setSelectedTable(table);
//           setActiveTab('tables');
//         },
//       },
//     );
//   };

//   const isReservationActive = (reservation: any) => {
//     if (!reservation?.time) return false;

//     const now = new Date();
//     const [hours, minutes] = reservation.time.split(':').map(Number);

//     const bookingTime = new Date();
//     bookingTime.setHours(hours, minutes, 0, 0);

//     const showTime = new Date(bookingTime.getTime() - 15 * 60 * 1000);

//     return now >= showTime;
//   };

//   return (
//     <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Waiter Dashboard</h1>
//           <p className="text-gray-400 font-medium mt-1">Manage tables and serve ready orders</p>
//         </div>

//         <div className="flex p-1.5 bg-white/5 rounded-2xl border border-white/10">
//           <button
//             onClick={() => setActiveTab('tables')}
//             className={`flex items-center px-6 py-2.5 rounded-xl font-black text-sm transition-all ${
//               activeTab === 'tables'
//                 ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
//                 : 'text-gray-400 hover:text-white'
//             }`}
//           >
//             <Utensils className="w-4 h-4 mr-2" />
//             CREATE ORDER
//           </button>
//           <button
//             onClick={() => setActiveTab('orders')}
//             className={`flex items-center px-6 py-2.5 rounded-xl font-black text-sm transition-all relative ${
//               activeTab === 'orders'
//                 ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
//                 : 'text-gray-400 hover:text-white'
//             }`}
//           >
//             <List className="w-4 h-4 mr-2" />
//             ORDER TRACKING
//             {readyOrdersCount > 0 && (
//               <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full animate-pulse">
//                 {readyOrdersCount}
//               </span>
//             )}
//           </button>
//         </div>
//       </div>

//       {activeTab === 'tables' ? (
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
//           <div className="lg:col-span-8 space-y-6">
//             {!selectedTable ? (
//               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
//                 {tables.map((table) => {
//                   const status = (table.status || 'available') as
//                     | 'available'
//                     | 'reserved'
//                     | 'occupied'
//                     | 'no_show';
//                   const reservation = table.bookings?.[0];
//                   const isAvailable = status === 'available';

//                   const cardClasses =
//                     status === 'available'
//                       ? 'bg-white/5 border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/5'
//                       : status === 'reserved'
//                         ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-400/50'
//                         : status === 'occupied'
//                           ? 'bg-rose-500/10 border-rose-500/30'
//                           : 'bg-slate-500/10 border-slate-500/30';

//                   const glowClasses =
//                     status === 'available'
//                       ? 'bg-indigo-500'
//                       : status === 'reserved'
//                         ? 'bg-amber-500'
//                         : status === 'occupied'
//                           ? 'bg-rose-500'
//                           : 'bg-slate-500';

//                   const badgeClasses =
//                     status === 'available'
//                       ? 'bg-white/10 text-gray-400'
//                       : status === 'reserved'
//                         ? 'bg-amber-500/20 text-amber-300'
//                         : status === 'occupied'
//                           ? 'bg-rose-500/20 text-rose-300'
//                           : 'bg-slate-500/20 text-slate-300';

//                   return (
//                     <div
//                       key={table._id}
//                       onClick={() => {
//                         if (isAvailable) {
//                           setSelectedTable(table);
//                           return;
//                         }

//                         if (status === 'reserved' && isReservationActive(reservation)) {
//                           toast.error('Reserved customer has arrived. Use Check In.');
//                           return;
//                         }

//                         if (status === 'reserved' && !isReservationActive(reservation)) {
//                           setSelectedTable(table);
//                           return;
//                         }

//                         if (status === 'occupied') {
//                           toast.error('This table is already occupied.');
//                           return;
//                         }

//                         toast.error('This table is not available.');
//                       }}
//                       className={`relative p-6 rounded-2xl border transition-all group overflow-hidden cursor-pointer ${cardClasses}`}
//                     >
//                       <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full blur-2xl opacity-10 ${glowClasses}`} />
//                       <Utensils className={`w-8 h-8 mb-3 transition-colors ${isAvailable ? 'text-gray-400 group-hover:text-indigo-400' : 'text-white'}`} />
//                       <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Table</p>
//                       <p className="text-3xl font-black text-white">{table.tableNumber}</p>

//                       <div className="mt-4">
//                         <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${badgeClasses}`}>
//                           {status}
//                         </span>
//                       </div>

//                       {reservation && status !== 'available' && isReservationActive(reservation) && (
//                         <div className="mt-4 p-3 rounded-xl bg-black/20 border border-white/10 text-left">
//                           <p className="text-[10px] uppercase tracking-widest text-gray-400">Reservation</p>
//                           <p className="text-sm font-bold text-white">{reservation.name}</p>
//                           <p className="text-xs text-gray-400">
//                             {reservation.time} • {reservation.guests} guests
//                           </p>
//                         </div>
//                       )}

//                       {status === 'reserved' && reservation?.bookingId && isReservationActive(reservation) && (
//                         <button
//                           type="button"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             handleSeatCustomer(reservation.bookingId!, table);
//                           }}
//                           disabled={updateBookingStatusMutation.isPending}
//                           className="mt-4 w-full py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase tracking-widest hover:bg-amber-400 transition-all disabled:opacity-50"
//                         >
//                           Check In & Use Table
//                         </button>
//                       )}

//                       {status === 'occupied' && table.currentOrder && (
//                         <div className="mt-4 p-3 rounded-xl bg-black/20 border border-white/10">
//                           <p className="text-[10px] uppercase tracking-widest text-gray-400">Current Order</p>
//                           <p className="text-sm font-bold text-white">#{table.currentOrder.orderCode}</p>
//                           <p className="text-xs text-gray-400">{table.currentOrder.orderStatus}</p>
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>
//             ) : (
//               <div className="space-y-6">
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center gap-4 bg-indigo-600/10 p-4 rounded-2xl border border-indigo-500/20">
//                     <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black text-xl">
//                       {selectedTable.tableNumber}
//                     </div>
//                     <div>
//                       <h2 className="text-lg font-bold text-white tracking-tight">Menu Selection</h2>
//                       <p className="text-xs text-indigo-300 font-medium">Add items to Table {selectedTable.tableNumber}</p>
//                     </div>
//                   </div>
//                   <button
//                     onClick={() => setSelectedTable(null)}
//                     className="p-2 bg-white/5 hover:bg-white/10 text-rose-400 rounded-xl transition-all"
//                   >
//                     <Trash2 className="w-5 h-5" />
//                   </button>
//                 </div>

//                 <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 custom-scrollbar">
//                   <button
//                     onClick={() => setSelectedCategory(null)}
//                     className={`px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
//                       selectedCategory === null
//                         ? 'bg-indigo-500 text-white'
//                         : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'
//                     }`}
//                   >
//                     All Items
//                   </button>
//                   {categories.map((category) => (
//                     <button
//                       key={category._id}
//                       onClick={() => setSelectedCategory(category._id)}
//                       className={`px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
//                         selectedCategory === category._id
//                           ? 'bg-indigo-500 text-white'
//                           : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'
//                       }`}
//                     >
//                       {category.name}
//                     </button>
//                   ))}
//                 </div>

//                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
//                   {filteredMenuItems.map((item) => (
//                     <button
//                       key={item._id}
//                       onClick={() => addToCart(item)}
//                       className="flex flex-col text-left rounded-2xl bg-white/5 border border-white/5 overflow-hidden hover:border-indigo-500/50 transition-all group"
//                     >
//                       <div className="h-24 overflow-hidden relative">
//                         <img
//                           src={item.image?.url}
//                           alt={item.name}
//                           className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
//                         />
//                         <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
//                         <span className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-xs font-black text-white">
//                           ₨{item.price}
//                         </span>
//                       </div>
//                       <div className="p-3">
//                         <p className="text-sm font-bold text-white line-clamp-1">{item.name}</p>
//                         <p className="text-[10px] text-gray-500 mt-0.5 uppercase font-bold tracking-tighter">
//                           {typeof item.category === 'string' ? item.category : item.category.name}
//                         </p>
//                       </div>
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>

//           <div className="lg:col-span-4">
//             <GlassCard className="p-6 sticky top-8 flex flex-col h-[calc(100vh-180px)]">
//               <div className="flex items-center justify-between mb-6">
//                 <h2 className="text-xl font-bold text-white flex items-center gap-2">
//                   <ShoppingBag className="w-5 h-5 text-indigo-400" />
//                   Cart
//                 </h2>
//                 <span className="px-2 py-1 bg-white/5 rounded-lg text-[10px] font-black text-gray-400 uppercase">
//                   {cart.length} ITEMS
//                 </span>
//               </div>

//               <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2 -mr-2">
//                 {cart.map((item) => (
//                   <div
//                     key={getItemId(item.menuItem)}
//                     className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 group"
//                   >
//                     <div className="flex-1 min-w-0 pr-3">
//                       <p className="text-sm font-bold text-white truncate">{item.name}</p>
//                       <p className="text-xs text-indigo-400 font-black">
//                         ₨{(item.price * item.quantity).toFixed(2)}
//                       </p>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <button
//                         onClick={() => updateQuantity(getItemId(item.menuItem), -1)}
//                         className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400"
//                       >
//                         <Minus className="w-3 h-3" />
//                       </button>
//                       <span className="text-sm font-black text-white w-4 text-center">{item.quantity}</span>
//                       <button
//                         onClick={() => updateQuantity(getItemId(item.menuItem), 1)}
//                         className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400"
//                       >
//                         <Plus className="w-3 h-3" />
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//                 {cart.length === 0 && (
//                   <div className="flex flex-col items-center justify-center py-20 opacity-20 text-center">
//                     <ShoppingBag className="w-12 h-12 mb-4" />
//                     <p className="text-xs font-bold uppercase tracking-widest">Select items to begin</p>
//                   </div>
//                 )}
//               </div>

//               <div className="pt-6 mt-4 border-t border-white/10 space-y-4">
//                 <button
//                   onClick={() => setShowCustomerForm(true)}
//                   className="w-full p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all flex items-center justify-between"
//                 >
//                   <span className="text-xs font-bold text-gray-400 uppercase">Customer</span>
//                   <span className="text-sm font-bold text-indigo-400 truncate ml-2">
//                     {customerInfo.name || 'Click to add'}
//                   </span>
//                 </button>

//                 <div className="flex justify-between items-end px-1">
//                   <span className="text-gray-400 font-bold uppercase text-xs tracking-widest">
//                     Grand Total
//                   </span>
//                   <span className="text-2xl font-black text-white">₨{calculateTotal().toFixed(2)}</span>
//                 </div>

//                 <button
//                   disabled={isSubmitting || cart.length === 0 || !selectedTable}
//                   onClick={handlePlaceOrder}
//                   className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 disabled:opacity-30 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/20 active:scale-[0.98] transition-all"
//                 >
//                   {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'PLACE ORDER'}
//                 </button>
//               </div>
//             </GlassCard>
//           </div>
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {dineinOrders.length === 0 ? (
//             <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white/5 rounded-3xl border border-dashed border-white/10 opacity-40">
//               <Clock className="w-16 h-16 mb-4 text-indigo-400" />
//               <p className="text-xl font-bold text-white">No Active Dine-in Orders</p>
//               <p className="text-sm text-gray-400">Switch to Create Order to start serving tables</p>
//             </div>
//           ) : (
//             dineinOrders.map((order) => (
//               <GlassCard
//                 key={order._id}
//                 className={`p-6 flex flex-col border-t-4 ${
//                   order.orderStatus === 'READY'
//                     ? 'border-t-emerald-500 animate-pulse'
//                     : 'border-t-indigo-500'
//                 }`}
//               >
//                 <div className="flex justify-between items-start mb-4">
//                   <div>
//                     <div className="flex items-center gap-2">
//                       <span className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-black text-sm">
//                         {order.tableNumber}
//                       </span>
//                       <h3 className="font-black text-white">Order #{order.orderCode}</h3>
//                     </div>
//                     <p className="text-[10px] text-gray-500 mt-1 uppercase font-black tracking-widest">
//                       {order.customerName}
//                     </p>
//                   </div>
//                   <StatusBadge status={order.orderStatus} />
//                 </div>

//                 <div className="flex-1 space-y-2 mb-6">
//                   {order.items.map((item, idx) => (
//                     <div key={idx} className="flex justify-between text-xs font-bold">
//                       <span className="text-gray-400">
//                         {item.quantity}x {item.name}
//                       </span>
//                       <span className="text-indigo-400">
//                         ₨{(item.price * item.quantity).toFixed(2)}
//                       </span>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="space-y-3 py-4 border-y border-white/5 mb-4">
//                   <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
//                     <span className="text-gray-500">Created By</span>
//                     <span className="text-white">
//                       {typeof order.waiterFlow?.createdBy === 'object'
//                         ? order.waiterFlow.createdBy.name
//                         : 'System'}
//                     </span>
//                   </div>
//                   {order.waiterFlow?.servedBy && (
//                     <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
//                       <span className="text-emerald-500">Served By</span>
//                       <span className="text-emerald-400">
//                         {typeof order.waiterFlow.servedBy === 'object'
//                           ? order.waiterFlow.servedBy.name
//                           : 'Unknown'}
//                       </span>
//                     </div>
//                   )}
//                   {order.waiterFlow?.servedAt && (
//                     <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
//                       <span className="text-gray-500">Served Time</span>
//                       <span className="text-white">
//                         {new Date(order.waiterFlow.servedAt).toLocaleTimeString([], {
//                           hour: '2-digit',
//                           minute: '2-digit',
//                         })}
//                       </span>
//                     </div>
//                   )}
//                 </div>

//                 {order.orderStatus === 'READY' ? (
//                   <button
//                     onClick={() => serveOrder(order._id)}
//                     disabled={isServing}
//                     className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
//                   >
//                     {isServing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
//                     SERVE ORDER
//                   </button>
//                 ) : (
//                   <div className="w-full py-3 bg-white/5 border border-white/10 text-gray-500 rounded-xl font-black text-sm flex items-center justify-center gap-2">
//                     <Clock className="w-4 h-4" />
//                     {order.orderStatus === 'SERVED' ? 'ALREADY SERVED' : 'IN KITCHEN'}
//                   </div>
//                 )}
//               </GlassCard>
//             ))
//           )}
//         </div>
//       )}

//       {showCustomerForm && (
//         <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
//           <div className="bg-[#0B0F19] border border-white/10 rounded-3xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-300">
//             <h3 className="text-2xl font-black text-white mb-6">Customer Details</h3>
//             <div className="space-y-4">
//               <input
//                 type="text"
//                 placeholder="Name"
//                 value={customerInfo.name}
//                 onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
//                 className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-indigo-500 transition-all"
//               />
//               <input
//                 type="tel"
//                 placeholder="Phone"
//                 value={customerInfo.phone}
//                 onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
//                 className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-indigo-500 transition-all"
//               />
//               <button
//                 onClick={() => setShowCustomerForm(false)}
//                 className="w-full py-4 bg-indigo-500 text-white rounded-xl font-black text-lg"
//               >
//                 SAVE DETAILS
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };