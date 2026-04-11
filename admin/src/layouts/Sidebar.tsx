import React, { useContext } from 'react';
import {
  LayoutDashboard, ShoppingBag, Utensils, Grid, CalendarDays, MapPin,
  ChefHat, Users, Star, TrendingUp, Settings,
  LogOut, X, Truck, UserPlus, ClipboardList
} from 'lucide-react';
import { AppContext } from '../store/AppContext';
import { useAuth } from '../context/AuthContext';
import { ViewState } from '../types';
import { GradientText } from '../components/ui/Cards';

export const Sidebar = () => {
  const { currentView, setCurrentView, isSidebarOpen, setSidebarOpen } = useContext(AppContext);
  const { user, logout } = useAuth();

  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'manager'] },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, roles: ['admin', 'manager', 'waiter', 'kitchen'] },
    { id: 'kitchen', label: 'Kitchen Panel', icon: ChefHat, roles: ['admin', 'manager', 'kitchen'] },
    { id: 'waiter', label: 'Waiter View', icon: ClipboardList, roles: ['admin', 'manager', 'waiter'] },
    { id: 'delivery', label: 'Delivery Panel', icon: Truck, roles: ['admin', 'manager', 'delivery'] },
    { id: 'products', label: 'Products', icon: Utensils, roles: ['admin', 'manager'] },
    { id: 'categories', label: 'Categories', icon: Grid, roles: ['admin', 'manager'] },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays, roles: ['admin', 'manager'] },
    { id: 'branches', label: 'Branches', icon: MapPin, roles: ['admin'] },
    { id: 'staff', label: 'Staff Management', icon: UserPlus, roles: ['admin', 'manager'] },
    { id: 'customers', label: 'Customers', icon: Users, roles: ['admin'] },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp, roles: ['admin'] },
  ];

  const navItems = allNavItems.filter(item => item.roles.includes(user?.role || ''));

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B0F19]/95 backdrop-blur-2xl border-r border-white/5 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
        {/* Logo Area */}
        <div className="h-20 flex items-center px-6 border-b border-white/5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mr-3 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Utensils className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Lumina<GradientText>Dine</GradientText></span>
          <button className="ml-auto lg:hidden text-gray-400" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
          <p className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Management</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setCurrentView(item.id as ViewState); setSidebarOpen(false); }}
                className={`w-full flex items-center px-3 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-white/10 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-indigo-400' : 'group-hover:text-indigo-400'}`} />
                <span className="font-medium">{item.label}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" />}
              </button>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <button
            onClick={() => setCurrentView('settings')}
            className={`w-full flex items-center px-3 py-3 rounded-xl transition-all ${currentView === 'settings' ? 'bg-white/10 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
          >
            <Settings className="w-5 h-5 mr-3" />
            <span className="font-medium">Settings</span>
          </button>
          <button className="w-full flex items-center px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
