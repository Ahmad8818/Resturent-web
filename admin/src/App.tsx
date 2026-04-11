
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppContext } from './store/AppContext';
import { AuthProvider } from './context/AuthContext';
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
import { CustomersView } from './pages/CustomersView';
import { ReviewsView } from './pages/ReviewsView';
import { KitchenView } from './pages/KitchenView';
import { WaiterView } from './pages/WaiterView';
import { DeliveryView } from './pages/DeliveryView';
import { StaffManagementView } from './pages/StaffManagementView';
import { GenericConstructionView } from './pages/PlaceholderViews';
import SignupPage from './pages/SignupPage';
import AccountPage from './pages/AccountPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import { Grid, CalendarDays, Users, Star, Settings } from 'lucide-react';
import LoginPage from './pages/LoginPage';
import { Toaster } from 'react-hot-toast';

// Dashboard Layout Component
const DashboardLayout = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on route change in mobile
  useEffect(() => {
    setSidebarOpen(false);
  }, [currentView]);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView />;
      case 'orders': return <OrdersView />;
      case 'products': return <ProductsView />;
      case 'analytics': return <AnalyticsView />;
      case 'chefs': return <ChefsView />;
      case 'categories': return <CategoriesView />;
      case 'bookings': return <BookingsView />;
      case 'booking-management': return <BookingManagementView />;
      case 'branches': return <BranchesView />;
      case 'customers': return <CustomersView />;
      case 'reviews': return <ReviewsView />;
      case 'kitchen': return <KitchenView />;
      case 'waiter': return <WaiterView />;
      case 'delivery': return <DeliveryView />;
      case 'staff': return <StaffManagementView />;
      case 'settings': return <GenericConstructionView title="Settings" icon={Settings} description="Configure restaurant hours, payment gateways, tax rates, and administrative roles." />;
      default: return <DashboardView />;
    }
  };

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
              {renderView()}
            </div>
          </main>
        </div>
      </div>

      {/* Global Styles injected for custom scrollbar to maintain clean single file */}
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
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <AccountPage />
                </ProtectedRoute>
              }
            />

            {/* Catch all - redirect to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </Router>
    </>
  );
}
