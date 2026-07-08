// import React, { useState, useEffect } from 'react';
// import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
// import { AppContext } from './store/AppContext';
// import { AuthProvider, useAuth } from './context/AuthContext';
// import { ProtectedRoute } from './routes/ProtectedRoute';
// import { ViewState } from './types';
// import { Sidebar } from './layouts/Sidebar';
// import { TopNav } from './layouts/TopNav';
// import { DashboardView } from './pages/DashboardView';
// import { OrdersView } from './pages/OrdersView';
// import { ProductsView } from './pages/ProductsView';
// import { AnalyticsView } from './pages/AnalyticsView';
// import { ChefsView } from './pages/ChefsView';
// import { CategoriesView } from './pages/CategoriesView';
// import { BookingsView } from './pages/BookingsView';
// import { BookingManagementView } from './pages/BookingManagementView';
// import { BranchesView } from './pages/BranchesView';
// import { RestaurantManagementView } from './pages/RestaurantManagementView';
// import { CustomersView } from './pages/CustomersView';
// import { ReviewsView } from './pages/ReviewsView';
// import { KitchenView } from './pages/KitchenView';
// import { WaiterView } from './pages/WaiterView';
// import { DeliveryView } from './pages/DeliveryView';
// import { StaffManagementView } from './pages/StaffManagementView';
// import { ShiftManagementView } from './pages/ShiftManagementView';
// import { AttendanceView } from './pages/AttendanceView';
// import { LeaveManagementView } from './pages/LeaveManagementView';
// import { PayrollView } from './pages/PayrollView';
// import { ManagerPortal } from './pages/ManagerPortal';
// import { GenericConstructionView } from './pages/PlaceholderViews';
// import { InventoryView } from './pages/InventoryView';
// import { RecipesView } from './pages/RecipesView';
// import { StockLogsView } from './pages/StockLogsView';
// import { ReservationsView } from './pages/ReservationsView';
// import { CouponsView } from './pages/CouponsView';
// import { LoyaltyView } from './pages/LoyaltyView';
// import { RefundsView } from './pages/RefundsView';
// import { ReportsView } from './pages/ReportsView';
// import SignupPage from './pages/SignupPage';
// import AccountPage from './pages/AccountPage';
// import VerifyEmailPage from './pages/VerifyEmailPage';
// import ForgotPasswordPage from './pages/ForgotPasswordPage';
// import ResetPasswordPage from './pages/ResetPasswordPage';
// import UnauthorizedPage from './pages/UnauthorizedPage';
// import { Settings } from 'lucide-react';
// import LoginPage from './pages/LoginPage';
// import { Toaster } from 'react-hot-toast';
// import { TablesView } from './pages/TablesView';

// // Smart Redirector for the index page based on role
// const RoleBasedRedirect = () => {
//   const { user, isAuthenticated } = useAuth();
//   if (!isAuthenticated || !user) return <Navigate to="/login" replace />;

//   switch (user.role) {
//     case 'manager':
//       return <Navigate to="/admin/manager-portal" replace />;
//     case 'admin':
//       return <Navigate to="/admin/dashboard" replace />;
//     case 'kitchen':
//       return <Navigate to="/admin/kitchen" replace />;
//     case 'waiter':
//       return <Navigate to="/admin/waiter" replace />;
//     case 'delivery':
//       return <Navigate to="/admin/delivery" replace />;
//     default:
//       return <Navigate to="/login" replace />;
//   }
// };

// // Dashboard Layout Component
// const DashboardLayout = () => {
//   const location = useLocation();
//   // Extract the view from the URL path, e.g., /admin/kitchen -> kitchen
//   const pathView = location.pathname.split('/').pop() as ViewState || 'dashboard';

//   const [currentView, setCurrentView] = useState<ViewState>(pathView);
//   const [isSidebarOpen, setSidebarOpen] = useState(false);

//   // Sync state with URL to not break legacy components reading currentView
//   useEffect(() => {
//     setCurrentView(pathView);
//     setSidebarOpen(false);
//   }, [pathView]);

//   return (
//     <AppContext.Provider value={{ currentView, setCurrentView, isSidebarOpen, setSidebarOpen, theme: 'dark' }}>
//       <div className="min-h-screen bg-[#0B0F19] text-slate-200 font-sans selection:bg-indigo-500/30 overflow-hidden flex">
//         {/* Abstract Background Elements for SaaS Premium feel */}
//         <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
//         <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

//         <Sidebar />

//         <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 lg:ml-64">
//           <TopNav />

//           <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar">
//             <div className="max-w-7xl mx-auto">
//               <Outlet />
//             </div>
//           </main>
//         </div>
//       </div>

//       {/* Global Styles injected for custom scrollbar to maintain clean single file */}
//       <style dangerouslySetInnerHTML={{
//         __html: `
//         .custom-scrollbar::-webkit-scrollbar {
//           width: 6px;
//           height: 6px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-track {
//           background: transparent;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb {
//           background: #334155;
//           border-radius: 10px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb:hover {
//           background: #475569;
//         }
//       `}} />
//     </AppContext.Provider>
//   );
// };

// import { BranchProvider } from './context/BranchContext';

// export default function App() {
//   return (
//     <>
//       <Toaster />
//       <Router>
//         <AuthProvider>
//           <BranchProvider>
//             <Routes>
//               {/* Public Auth Routes */}
//               <Route path="/login" element={<LoginPage />} />
//               <Route path="/signup" element={<SignupPage />} />
//               <Route path="/verify-email" element={<VerifyEmailPage />} />
//               <Route path="/forgot-password" element={<ForgotPasswordPage />} />
//               <Route path="/reset-password" element={<ResetPasswordPage />} />
//               <Route path="/unauthorized" element={<UnauthorizedPage />} />

//               {/* Smart Root Redirect */}
//               <Route path="/" element={<RoleBasedRedirect />} />

//               <Route path="/admin" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
//                 {/* Manager Portal (Consolidated view) */}
//                 <Route path="manager-portal" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ManagerPortal /></ProtectedRoute>} />

//                 {/* Admins & Managers */}
//                 <Route path="dashboard" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><DashboardView /></ProtectedRoute>} />
//                 <Route path="products" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ProductsView /></ProtectedRoute>} />
//                 <Route path="categories" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><CategoriesView /></ProtectedRoute>} />
//                 <Route path="bookings" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><BookingsView /></ProtectedRoute>} />
//                 <Route path="booking-management" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><BookingManagementView /></ProtectedRoute>} />
//                 <Route path="staff" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><StaffManagementView /></ProtectedRoute>} />
//                 <Route path="shifts" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ShiftManagementView /></ProtectedRoute>} />
//                 <Route path="attendance" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><AttendanceView /></ProtectedRoute>} />
//                 <Route path="leaves" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><LeaveManagementView /></ProtectedRoute>} />
//                 <Route path="payroll" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><PayrollView /></ProtectedRoute>} />
//                 <Route path="inventory" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><InventoryView /></ProtectedRoute>} />
//                 <Route path="recipes" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><RecipesView /></ProtectedRoute>} />
//                 <Route path="stock-logs" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><StockLogsView /></ProtectedRoute>} />
//                 <Route path="reservations" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ReservationsView /></ProtectedRoute>} />
//                 <Route path="coupons" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><CouponsView /></ProtectedRoute>} />
//                 <Route path="loyalty" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><LoyaltyView /></ProtectedRoute>} />
//                 <Route path="refunds" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><RefundsView /></ProtectedRoute>} />
//                 <Route path="reports" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ReportsView /></ProtectedRoute>} />

//                 {/* Admin Only */}
//                 <Route path="restaurants" element={<ProtectedRoute allowedRoles={['admin']}><RestaurantManagementView /></ProtectedRoute>} />
//                 <Route path="branches" element={<ProtectedRoute allowedRoles={['admin']}><BranchesView /></ProtectedRoute>} />
//                 <Route path="tables" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><TablesView /> </ProtectedRoute>} />
//                 <Route path="customers" element={<ProtectedRoute allowedRoles={['admin']}><CustomersView /></ProtectedRoute>} />
//                 <Route path="reviews" element={<ProtectedRoute allowedRoles={['admin']}><ReviewsView /></ProtectedRoute>} />
//                 <Route path="chefs" element={<ProtectedRoute allowedRoles={['admin']}><ChefsView /></ProtectedRoute>} />
//                 <Route path="analytics" element={<ProtectedRoute allowedRoles={['admin']}><AnalyticsView /></ProtectedRoute>} />
//                 <Route path="settings" element={<ProtectedRoute allowedRoles={['admin']}><GenericConstructionView title="Settings" icon={Settings} description="Configure restaurant hours, payment gateways, tax rates, and administrative roles." /></ProtectedRoute>} />

//                 {/* Shared with Staff */}
//                 <Route path="orders" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'kitchen', 'waiter']}><OrdersView /></ProtectedRoute>} />
//                 <Route path="kitchen" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'kitchen']}><KitchenView /></ProtectedRoute>} />
//                 <Route path="waiter" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'waiter']}><WaiterView /></ProtectedRoute>} />
//                 <Route path="delivery" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'delivery']}><DeliveryView /></ProtectedRoute>} />
//               </Route>

//               <Route
//                 path="/account"
//                 element={
//                   <ProtectedRoute>
//                     <AccountPage />
//                   </ProtectedRoute>
//                 }
//               />

//               {/* Catch all - redirect to smart redirector */}
//               <Route path="*" element={<RoleBasedRedirect />} />
//             </Routes>
//           </BranchProvider>
//         </AuthProvider>
//       </Router>
//     </>
//   );
// }


import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AppContext } from './store/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { ViewState } from './types';
import { Sidebar } from './layouts/Sidebar';
import { TopNav } from './layouts/TopNav';
import { DashboardView } from './pages/DashboardView';
import { OrdersView } from './pages/OrdersView';
import { ProductsView } from './pages/ProductsView';
import { AnalyticsView } from './pages/AnalyticsView';
import { ChefsView } from './pages/ChefsView';
import { CategoriesView } from './pages/CategoriesView';
import { BookingsView } from './pages/BookingsView';
import { BookingManagementView } from './pages/BookingManagementView';
import { BranchesView } from './pages/BranchesView';
import { RestaurantManagementView } from './pages/RestaurantManagementView';
import { CustomersView } from './pages/CustomersView';
import { ReviewsView } from './pages/ReviewsView';
import { KitchenView } from './pages/KitchenView';
import { WaiterView } from './pages/WaiterView';
import { DeliveryView } from './pages/DeliveryView';
import { StaffManagementView } from './pages/StaffManagementView';
import { ShiftManagementView } from './pages/ShiftManagementView';
import { AttendanceView } from './pages/AttendanceView';
import { LeaveManagementView } from './pages/LeaveManagementView';
import { PayrollView } from './pages/PayrollView';
import { ManagerPortal } from './pages/ManagerPortal';
import { GenericConstructionView } from './pages/PlaceholderViews';
import { InventoryView } from './pages/InventoryView';
import { RecipesView } from './pages/RecipesView';
import { StockLogsView } from './pages/StockLogsView';
import { ReservationsView } from './pages/ReservationsView';
import { CouponsView } from './pages/CouponsView';
import { LoyaltyView } from './pages/LoyaltyView';
import { RefundsView } from './pages/RefundsView';
import { ReportsView } from './pages/ReportsView';
// Deal Module pages
import DealListPage from './pages/deals/DealListPage';
import CreateDealPage from './pages/deals/CreateDealPage';
import EditDealPage from './pages/deals/EditDealPage';
import DealDetailsPage from './pages/deals/DealDetailsPage';
import DealAnalyticsPage from './pages/deals/DealAnalyticsPage';
import SignupPage from './pages/SignupPage';
import AccountPage from './pages/AccountPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import { Settings } from 'lucide-react';
import LoginPage from './pages/LoginPage';
import { Toaster } from 'react-hot-toast';
import { TablesView } from './pages/TablesView';
import { BranchProvider } from './context/BranchContext';

// Smart Redirector for the index page based on role
const RoleBasedRedirect = () => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case 'manager':
      return <Navigate to="/admin/manager-portal" replace />;
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'kitchen':
      return <Navigate to="/admin/kitchen" replace />;
    case 'waiter':
      return <Navigate to="/admin/waiter" replace />;
    case 'delivery':
      return <Navigate to="/admin/delivery" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

// Dashboard Layout Component
const DashboardLayout = () => {
  const location = useLocation();
  const pathView = location.pathname.split('/').pop() as ViewState || 'dashboard';

  const [currentView, setCurrentView] = useState<ViewState>(pathView);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setCurrentView(pathView);
    setSidebarOpen(false);
  }, [pathView]);

  return (
    <AppContext.Provider value={{ currentView, setCurrentView, isSidebarOpen, setSidebarOpen, theme: 'dark' }}>
      <div className="min-h-screen bg-[#0B0F19] text-slate-200 font-sans selection:bg-indigo-500/30 overflow-hidden flex">
        {/* Abstract Background Elements for SaaS Premium feel */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

        <Sidebar />

        <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 lg:ml-64">
          <TopNav />

          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}} />
    </AppContext.Provider>
  );
};

export default function App() {
  return (
    <>
      <Toaster />
      <Router>
        <AuthProvider>
          <BranchProvider>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Smart Root Redirect */}
              <Route path="/" element={<RoleBasedRedirect />} />

              <Route path="/admin" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                {/* Manager Portal (Consolidated view) */}
                <Route path="manager-portal" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ManagerPortal /></ProtectedRoute>} />

                {/* Admins & Managers */}
                <Route path="dashboard" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><DashboardView /></ProtectedRoute>} />
                <Route path="products" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ProductsView /></ProtectedRoute>} />
                
                {/* DEALS MODULE — /admin/deals, /admin/deals/create, /admin/deals/:id, /admin/deals/:id/edit, /admin/deals/analytics */}
                <Route path="deals" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><DealListPage /></ProtectedRoute>} />
                <Route path="deals/create" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><CreateDealPage /></ProtectedRoute>} />
                <Route path="deals/analytics" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><DealAnalyticsPage /></ProtectedRoute>} />
                <Route path="deals/:id" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><DealDetailsPage /></ProtectedRoute>} />
                <Route path="deals/:id/edit" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><EditDealPage /></ProtectedRoute>} />
                
                <Route path="categories" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><CategoriesView /></ProtectedRoute>} />
                <Route path="bookings" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><BookingsView /></ProtectedRoute>} />
                <Route path="booking-management" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><BookingManagementView /></ProtectedRoute>} />
                <Route path="staff" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><StaffManagementView /></ProtectedRoute>} />
                <Route path="shifts" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ShiftManagementView /></ProtectedRoute>} />
                <Route path="attendance" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><AttendanceView /></ProtectedRoute>} />
                <Route path="leaves" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><LeaveManagementView /></ProtectedRoute>} />
                <Route path="payroll" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><PayrollView /></ProtectedRoute>} />
                <Route path="inventory" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><InventoryView /></ProtectedRoute>} />
                <Route path="recipes" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><RecipesView /></ProtectedRoute>} />
                <Route path="stock-logs" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><StockLogsView /></ProtectedRoute>} />
                <Route path="reservations" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ReservationsView /></ProtectedRoute>} />
                <Route path="coupons" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><CouponsView /></ProtectedRoute>} />
                <Route path="loyalty" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><LoyaltyView /></ProtectedRoute>} />
                <Route path="refunds" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><RefundsView /></ProtectedRoute>} />
                <Route path="reports" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><ReportsView /></ProtectedRoute>} />

                {/* Admin Only */}
                <Route path="restaurants" element={<ProtectedRoute allowedRoles={['admin']}><RestaurantManagementView /></ProtectedRoute>} />
                <Route path="branches" element={<ProtectedRoute allowedRoles={['admin']}><BranchesView /></ProtectedRoute>} />
                <Route path="tables" element={<ProtectedRoute allowedRoles={['admin', 'manager']}><TablesView /> </ProtectedRoute>} />
                <Route path="customers" element={<ProtectedRoute allowedRoles={['admin']}><CustomersView /></ProtectedRoute>} />
                <Route path="reviews" element={<ProtectedRoute allowedRoles={['admin']}><ReviewsView /></ProtectedRoute>} />
                <Route path="chefs" element={<ProtectedRoute allowedRoles={['admin']}><ChefsView /></ProtectedRoute>} />
                <Route path="analytics" element={<ProtectedRoute allowedRoles={['admin']}><AnalyticsView /></ProtectedRoute>} />
                <Route path="settings" element={<ProtectedRoute allowedRoles={['admin']}><GenericConstructionView title="Settings" icon={Settings} description="Configure restaurant hours, payment gateways, tax rates, and administrative roles." /></ProtectedRoute>} />

                {/* Shared with Staff */}
                <Route path="orders" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'kitchen', 'waiter']}><OrdersView /></ProtectedRoute>} />
                <Route path="kitchen" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'kitchen']}><KitchenView /></ProtectedRoute>} />
                <Route path="waiter" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'waiter']}><WaiterView /></ProtectedRoute>} />
                <Route path="delivery" element={<ProtectedRoute allowedRoles={['admin', 'manager', 'delivery']}><DeliveryView /></ProtectedRoute>} />
              </Route>

              <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
              <Route path="*" element={<RoleBasedRedirect />} />
            </Routes>
          </BranchProvider>
        </AuthProvider>
      </Router>
    </>
  );
}