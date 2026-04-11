import React, { useState } from 'react';
import { 
  Users, ShoppingBag, Plus, Minus, X, CheckCircle2, 
  Utensils, Hash, Layers, ArrowRight, Loader2
} from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { useMenuQuery } from '../hooks/menu';
import { useTablesWithStatus } from '../hooks/table';
import { IMenuItem, ITable, OrderItem } from '../types';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../config/api';

export const WaiterView = () => {
  const { user } = useAuth();
  const [selectedTable, setSelectedTable] = useState<ITable | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const today = new Date().toISOString().split('T')[0];
  const { data: tables = [], isLoading: isTablesLoading } = useTablesWithStatus(today);
  const { data: menuItems = [], isLoading: isMenuLoading } = useMenuQuery();

  const addToCart = (item: IMenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem === item._id);
      if (existing) {
        return prev.map(i => i.menuItem === item._id ? { ...i, quantity: i.quantity + 1 } : i);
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
    setCart(prev => prev.filter(i => i.menuItem !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.menuItem === itemId) {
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
        paymentMethod: 'COD', // For dine-in, usually paid later or cash
        paymentStatus: 'pending',
        customerName: `Table ${selectedTable.tableNumber}`,
      };

      const response = await api.post('/orders', payload);
      
      if (response.data.success) {
        toast.success('Order placed successfully!');
        setCart([]);
        setSelectedTable(null);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isTablesLoading || isMenuLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Waiter Order Station</h1>
          <p className="text-gray-400 font-medium mt-1">Manage tables and create precise dine-in orders</p>
        </div>
        
        {selectedTable && (
          <button 
            onClick={() => setSelectedTable(null)}
            className="flex items-center px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-all font-bold"
          >
            <X className="w-4 h-4 mr-2" /> Cancel Session
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Section: Tables or Menu */}
        <div className="lg:col-span-8 space-y-6">
          {!selectedTable ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {tables.map(table => (
                <button
                  key={table._id}
                  onClick={() => setSelectedTable(table)}
                  className={`relative p-6 rounded-2xl border transition-all group overflow-hidden ${
                    table.status === 'available' 
                    ? 'bg-white/5 border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/5' 
                    : 'bg-indigo-500/10 border-indigo-500/30'
                  }`}
                >
                  <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full blur-2xl opacity-10 ${table.status === 'available' ? 'bg-indigo-500' : 'bg-emerald-500'}`} />
                  <Utensils className={`w-8 h-8 mb-3 transition-colors ${table.status === 'available' ? 'text-gray-400 group-hover:text-indigo-400' : 'text-indigo-400'}`} />
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Table</p>
                  <p className="text-3xl font-black text-white">{table.tableNumber}</p>
                  <div className="mt-4">
                     <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${table.status === 'available' ? 'bg-white/10 text-gray-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                       {table.status || 'available'}
                     </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-4 bg-indigo-600/10 p-4 rounded-2xl border border-indigo-500/20">
                <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black text-xl">
                  {selectedTable.tableNumber}
                </div>
                <div>
                   <h2 className="text-lg font-bold text-white tracking-tight">Menu Selection</h2>
                   <p className="text-xs text-indigo-300 font-medium">Add items to Table {selectedTable.tableNumber}'s session</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {menuItems.map(item => (
                  <button
                    key={item._id}
                    onClick={() => addToCart(item)}
                    className="flex flex-col text-left rounded-2xl bg-white/5 border border-white/5 overflow-hidden hover:border-indigo-500/50 transition-all group"
                  >
                    <div className="h-24 overflow-hidden relative">
                      <img src={item.image?.url} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
                      <span className="absolute bottom-2 right-2 text-sm font-black text-white">${item.price}</span>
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

        {/* Right Section: Order Summary */}
        <div className="lg:col-span-4">
          <GlassCard className="p-6 sticky top-8 flex flex-col h-[calc(100vh-140px)]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-indigo-400" />
                Current Order
              </h2>
              {cart.length > 0 && (
                <button onClick={() => setCart([])} className="text-xs font-bold text-rose-400 uppercase tracking-widest hover:text-rose-300 transition-colors">
                  Clear
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2 -mr-2">
              {cart.map(item => (
                <div key={typeof item.menuItem === 'string' ? item.menuItem : item.menuItem._id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 group">
                  <div className="flex-1 min-w-0 pr-3">
                    <p className="text-sm font-bold text-white truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">${item.price} per unit</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => updateQuantity(typeof item.menuItem === 'string' ? item.menuItem : item.menuItem._id, -1)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-sm font-black text-white w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(typeof item.menuItem === 'string' ? item.menuItem : item.menuItem._id, 1)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}

              {cart.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 opacity-20">
                  <ShoppingBag className="w-12 h-12 mb-4" />
                  <p className="text-sm font-bold uppercase tracking-widest">Cart is empty</p>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-white/5 space-y-4">
              <div className="flex justify-between items-center px-1">
                <span className="text-gray-400 font-bold uppercase text-xs tracking-widest">Total Amount</span>
                <span className="text-2xl font-black text-white">${calculateTotal().toFixed(2)}</span>
              </div>
              
              <button
                disabled={isSubmitting || cart.length === 0 || !selectedTable}
                onClick={handlePlaceOrder}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 disabled:from-gray-700 disabled:to-gray-800 disabled:text-gray-500 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-500/10 active:scale-95 group"
              >
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    PLACE ORDER <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
