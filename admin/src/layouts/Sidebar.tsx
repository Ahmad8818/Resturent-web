// import React, { useContext } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import {
//   LayoutDashboard, ShoppingBag, Utensils, Grid, CalendarDays, MapPin,
//   ChefHat, Users, Star, TrendingUp, Settings,
//   LogOut, X, Truck, UserPlus, ClipboardList,
//   Warehouse, BookOpen, History, Hourglass, Ticket, Gift, Undo2, ClipboardType, FileText,
//   Clock, UserCheck, CalendarOff, Wallet, BarChart3
// } from 'lucide-react';
// import { AppContext } from '../store/AppContext';
// import { useAuth } from '../context/AuthContext';
// import { GradientText } from '../components/ui/Cards';

// export const Sidebar = () => {
//   const { isSidebarOpen, setSidebarOpen } = useContext(AppContext);
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();

//   // Derive active view from the URL pathname
//   const activeView = location.pathname.split('/').pop() || 'dashboard';

//   const menuByRole: Record<string, any[]> = {
//     admin: [
//       { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
//       { id: 'orders', label: 'Orders', icon: ShoppingBag },
//       { id: 'kitchen', label: 'Kitchen Panel', icon: ChefHat },
//       { id: 'waiter', label: 'Waiter View', icon: ClipboardList },
//       { id: 'delivery', label: 'Delivery Panel', icon: Truck },
//       { id: 'products', label: 'Products', icon: Utensils },
//       { id: 'categories', label: 'Categories', icon: Grid },
//       { id: 'bookings', label: 'Bookings', icon: CalendarDays },
//       { id: 'inventory', label: 'Inventory', icon: Warehouse },
//       { id: 'recipes', label: 'Recipes', icon: BookOpen },
//       { id: 'stock-logs', label: 'Stock Ledger', icon: History },
//       { id: 'reservations', label: 'Stock Reservations', icon: Hourglass },
//       { id: 'restaurants', label: 'Restaurants', icon: MapPin },
//       { id: 'branches', label: 'Branches', icon: MapPin },
//       { id: 'tables', label: 'Tables', icon: Grid},
//       { id: 'staff', label: 'Staff Management', icon: UserPlus },
//       { id: 'shifts', label: 'Shift Management', icon: Clock },
//       { id: 'attendance', label: 'Attendance', icon: UserCheck },
//       { id: 'leaves', label: 'Leave Requests', icon: CalendarOff },
//       { id: 'payroll', label: 'Payroll', icon: Wallet },
//       { id: 'customers', label: 'Customers', icon: Users },
//       { id: 'analytics', label: 'Analytics', icon: TrendingUp },
//       // {id: 'coupons', label: 'Coupons', icon: Ticket },
//       // { id: 'loyalty', label: 'Loyalty Program', icon: Gift },
//       // { id: 'refunds', label: 'Refunds', icon: Undo2 },
//       { id: 'reports', label: 'Reports', icon: FileText },
//     ],
//     manager: [
//       { id: 'manager-portal', label: 'Manager Portal', icon: BarChart3, badge: 'new' },
//       { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
//       { id: 'orders', label: 'Orders', icon: ShoppingBag },
//       { id: 'kitchen', label: 'Kitchen Panel', icon: ChefHat },
//       { id: 'waiter', label: 'Waiter View', icon: ClipboardList },
//       { id: 'delivery', label: 'Delivery Panel', icon: Truck },
//       { id: 'products', label: 'Products', icon: Utensils },
//       { id: 'categories', label: 'Categories', icon: Grid },
//       { id: 'bookings', label: 'Bookings', icon: CalendarDays },
//       { id: 'inventory', label: 'Inventory', icon: Warehouse },
//       { id: 'recipes', label: 'Recipes', icon: BookOpen },
//       { id: 'stock-logs', label: 'Stock Ledger', icon: History },
//       { id: 'reservations', label: 'Stock Reservations', icon: Hourglass },
//       { id: 'staff', label: 'Staff Management', icon: UserPlus },
//       { id: 'shifts', label: 'Shift Management', icon: Clock },
//       { id: 'attendance', label: 'Attendance', icon: UserCheck },
//       { id: 'leaves', label: 'Leave Requests', icon: CalendarOff },
//       { id: 'tables', label: 'Tables', icon: Grid},
//       { id: 'payroll', label: 'Payroll', icon: Wallet },

//     ],
//     kitchen: [
//       // { id: 'orders', label: 'Orders', icon: ShoppingBag },
//       { id: 'kitchen', label: 'Kitchen Panel', icon: ChefHat },
//     ],
//     waiter: [
//       // { id: 'orders', label: 'Orders', icon: ShoppingBag },
//       { id: 'waiter', label: 'Waiter View', icon: ClipboardList },
//     ],
//     delivery: [
//       { id: 'delivery', label: 'Delivery Panel', icon: Truck },
//     ]
//   };

//   const navItems = menuByRole[user?.role || 'user'] || [];

//   const handleNavClick = (id: string) => {
//     navigate(`/admin/${id}`);
//     setSidebarOpen(false);
//   };

//   const handleLogout = async () => {
//     await logout();
//     navigate('/login');
//   };

//   return (
//     <>
//       {/* Mobile Overlay */}
//       {isSidebarOpen && (
//         <div
//           className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
//           onClick={() => setSidebarOpen(false)}
//         />
//       )}

//       <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B0F19]/95 backdrop-blur-2xl border-r border-white/5 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
//         {/* Logo Area */}
//         <div className="h-20 flex items-center px-6 border-b border-white/5">
//           <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mr-3 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
//             <Utensils className="w-5 h-5 text-white" />
//           </div>
//           <span className="text-xl font-bold tracking-tight text-white">Din<GradientText>Ora</GradientText></span>
//           <button className="ml-auto lg:hidden text-gray-400" onClick={() => setSidebarOpen(false)}>
//             <X className="w-5 h-5" />
//           </button>
//         </div>

//         {/* Nav Links */}
//         <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
//           <p className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Management</p>
//           {navItems.map((item) => {
//             const Icon = item.icon;
//             const isActive = activeView === item.id;
//             return (
//               <button
//                 key={item.id}
//                 onClick={() => handleNavClick(item.id)}
//                 className={`w-full flex items-center px-3 py-3 rounded-xl transition-all duration-200 group relative ${isActive
//                     ? 'bg-white/10 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
//                     : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
//                   }`}
//               >
//                 <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-indigo-400' : 'group-hover:text-indigo-400'}`} />
//                 <span className="font-medium">{item.label}</span>
//                 {item.badge && (
//                   <span className="ml-auto px-2 py-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-bold uppercase rounded-full">
//                     {item.badge}
//                   </span>
//                 )}
//                 {isActive && !item.badge && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" />}
//               </button>
//             );
//           })}
//         </div>

//         {/* Bottom Actions */}
//         <div className="p-4 border-t border-white/5 space-y-2">
//           {user?.role === 'admin' && (
//             <button
//               onClick={() => handleNavClick('settings')}
//               className={`w-full flex items-center px-3 py-3 rounded-xl transition-all ${activeView === 'settings' ? 'bg-white/10 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
//             >
//               <Settings className="w-5 h-5 mr-3" />
//               <span className="font-medium">Settings</span>
//             </button>
//           )}
//           <button
//             onClick={handleLogout}
//             className="w-full flex items-center px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
//           >
//             <LogOut className="w-5 h-5 mr-3" />
//             <span className="font-medium">Logout</span>
//           </button>
//         </div>
//       </aside>
//     </>
//   );
// };


import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, Utensils, Grid, CalendarDays, MapPin,
  ChefHat, Users, Star, TrendingUp, Settings,
  LogOut, X, Truck, UserPlus, ClipboardList,
  Warehouse, BookOpen, History, Hourglass, Ticket, Gift, Undo2, ClipboardType, FileText,
  Clock, UserCheck, CalendarOff, Wallet, BarChart3, Tag
} from 'lucide-react';
import { AppContext } from '../store/AppContext';
import { useAuth } from '../context/AuthContext';
import { GradientText } from '../components/ui/Cards';

export const Sidebar = () => {
  const { isSidebarOpen, setSidebarOpen } = useContext(AppContext);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const activeView = location.pathname.split('/').pop() || 'dashboard';

  const menuByRole: Record<string, any[]> = {
    admin: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'orders', label: 'Orders', icon: ShoppingBag },
      { id: 'kitchen', label: 'Kitchen Panel', icon: ChefHat },
      { id: 'waiter', label: 'Waiter View', icon: ClipboardList },
      { id: 'delivery', label: 'Delivery Panel', icon: Truck },
      { id: 'products', label: 'Products', icon: Utensils },
      
      // Admin Deals View Engagement
      { id: 'deals', label: 'Deals & Offers', icon: Tag },
      
      { id: 'categories', label: 'Categories', icon: Grid },
      { id: 'bookings', label: 'Bookings', icon: CalendarDays },
      { id: 'inventory', label: 'Inventory', icon: Warehouse },
      { id: 'recipes', label: 'Recipes', icon: BookOpen },
      { id: 'stock-logs', label: 'Stock Ledger', icon: History },
      { id: 'reservations', label: 'Stock Reservations', icon: Hourglass },
      { id: 'restaurants', label: 'Restaurants', icon: MapPin },
      { id: 'branches', label: 'Branches', icon: MapPin },
      { id: 'tables', label: 'Tables', icon: Grid },
      { id: 'staff', label: 'Staff Management', icon: UserPlus },
      { id: 'shifts', label: 'Shift Management', icon: Clock },
      { id: 'attendance', label: 'Attendance', icon: UserCheck },
      { id: 'leaves', label: 'Leave Requests', icon: CalendarOff },
      { id: 'payroll', label: 'Payroll', icon: Wallet },
      { id: 'customers', label: 'Customers', icon: Users },
      { id: 'analytics', label: 'Analytics', icon: TrendingUp },
      { id: 'reports', label: 'Reports', icon: FileText },
    ],
    manager: [
      { id: 'manager-portal', label: 'Manager Portal', icon: BarChart3, badge: 'new' },
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'orders', label: 'Orders', icon: ShoppingBag },
      { id: 'kitchen', label: 'Kitchen Panel', icon: ChefHat },
      { id: 'waiter', label: 'Waiter View', icon: ClipboardList },
      { id: 'delivery', label: 'Delivery Panel', icon: Truck },
      { id: 'products', label: 'Products', icon: Utensils },
      
      // Manager Deals View Engagement 
      { id: 'deals', label: 'Deals & Offers', icon: Tag },
      
      { id: 'categories', label: 'Categories', icon: Grid },
      { id: 'bookings', label: 'Bookings', icon: CalendarDays },
      { id: 'inventory', label: 'Inventory', icon: Warehouse },
      { id: 'recipes', label: 'Recipes', icon: BookOpen },
      { id: 'stock-logs', label: 'Stock Ledger', icon: History },
      { id: 'reservations', label: 'Stock Reservations', icon: Hourglass },
      { id: 'staff', label: 'Staff Management', icon: UserPlus },
      { id: 'shifts', label: 'Shift Management', icon: Clock },
      { id: 'attendance', label: 'Attendance', icon: UserCheck },
      { id: 'leaves', label: 'Leave Requests', icon: CalendarOff },
      { id: 'tables', label: 'Tables', icon: Grid },
      { id: 'payroll', label: 'Payroll', icon: Wallet },
    ],
    kitchen: [
      { id: 'kitchen', label: 'Kitchen Panel', icon: ChefHat },
    ],
    waiter: [
      { id: 'waiter', label: 'Waiter View', icon: ClipboardList },
    ],
    delivery: [
      { id: 'delivery', label: 'Delivery Panel', icon: Truck },
    ]
  };

  const navItems = menuByRole[user?.role || 'user'] || [];

  const handleNavClick = (id: string) => {
    navigate(`/admin/${id}`);
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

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
          <span className="text-xl font-bold tracking-tight text-white">Din<GradientText>Ora</GradientText></span>
          <button className="ml-auto lg:hidden text-gray-400" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
          <p className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Management</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center px-3 py-3 rounded-xl transition-all duration-200 group relative ${isActive
                    ? 'bg-white/10 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                  }`}
              >
                <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-indigo-400' : 'group-hover:text-indigo-400'}`} />
                <span className="font-medium">{item.label}</span>
                {item.badge && (
                  <span className="ml-auto px-2 py-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-bold uppercase rounded-full">
                    {item.badge}
                  </span>
                )}
                {isActive && !item.badge && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" />}
              </button>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/5 space-y-2">
          {user?.role === 'admin' && (
            <button
              onClick={() => handleNavClick('settings')}
              className={`w-full flex items-center px-3 py-3 rounded-xl transition-all ${activeView === 'settings' ? 'bg-white/10 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
            >
              <Settings className="w-5 h-5 mr-3" />
              <span className="font-medium">Settings</span>
            </button>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};