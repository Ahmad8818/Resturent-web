import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import HomePage from '@/pages/HomePage';
// HomePage renders composed sections; keep legacy imports commented
// import { DealsMenu } from '@/components/sections/DealsMenu';
// import { FeaturedMenu } from '@/components/sections/FeaturedMenu';
// import { About } from '@/components/sections/about';
// import { Booking } from '@/components/sections/booking';
import { RootLayout } from "./layouts/root-layout";
import { UserProfile } from '@/pages/UserProfile';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrderTracking } from '@/pages/OrderTracking';
import { BookTablePage } from '@/pages/BookTablePage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { AboutPage } from '@/pages/AboutPage';
// import { ChefsPage } from '@/pages/ChefsPage';
// import { ChefDetailPage } from '@/pages/ChefDetailPage';
import OrderSuccessPage from '@/pages/OrderSuccessPage';
import OrderReviewPage from '@/pages/OrderReviewPage';
import { MenuPage } from '@/pages/MenuPage';
import { AuthProvider } from '@/context/AuthContext';

import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import AccountPage from '@/pages/AccountPage';
import VerifyEmailPage from '@/pages/VerifyEmailPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import OrderStatusPage from '@/pages/OrderStatusPage';
import PaymentCancelPage from '@/pages/PaymentCancelPage';
import { BranchProvider } from '@/context/BranchContext';
import { CustomerProvider } from '@/context/CustomerContext';
import { CartProvider } from '@/context/CartContext';
import DealsPage from './pages/DealsPage';
// useCart and FloatingCart are not used here; HomePage/RootLayout handle cart display

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Prevent refetching when switching tabs
      staleTime: 5 * 60 * 1000, // 5 minutes cache before considering stale
      retry: 1, // Only retry failed requests once
    },
  },
});

// Legacy inline Home replaced by HomePage component above

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BranchProvider>
          <CustomerProvider>
            <CartProvider>
              <Router>
                <Toaster position="top-center" reverseOrder={false} />
                <Routes>

            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Main App Routes */}
            <Route
              path="/*"
              element={
                <RootLayout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/menu" element={<MenuPage />} />
                    <Route path='/deal' element={<DealsPage/>}  />
                    <Route path="/about" element={<AboutPage />} />
                    {/* <Route path="/chefs" element={<ChefsPage />} /> */}
                    {/* <Route path="/chefs/:id" element={<ChefDetailPage />} /> */}
                    <Route path="/profile" element={<UserProfile />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/track/:id" element={<OrderTracking />} />
                    <Route path="/book-table" element={<BookTablePage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/account" element={<AccountPage />} />
                    <Route path="/order-status" element={<OrderStatusPage />} />
                    <Route path="/order-success" element={<OrderSuccessPage />} />
                    <Route path="/thank-you/:id" element={<OrderReviewPage />} />
                    <Route path="/payment-cancel" element={<PaymentCancelPage />} />
                    
                  </Routes>
                </RootLayout>
              }
            />
          </Routes>
              </Router>
            </CartProvider>
          </CustomerProvider>
        </BranchProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
