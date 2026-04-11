# Routing Integration Guide

## 📍 Overview
This guide shows exactly how to integrate the new BookTablePageEnhanced and BookingsViewEnhanced components into your app routing.

---

## 🎯 Client-Side Routing Integration

### Current State
File: `client/src/App.tsx`

The client currently has:
```typescript
<Route path="/book-table" element={<BookTablePage />} />
```

### Step 1: Update Import Statement

**Before:**
```typescript
import { BookTablePage } from '@/pages/BookTablePage';
```

**After:**
```typescript
import { BookTablePage } from '@/pages/BookTablePage';
import { BookTablePageEnhanced } from '@/pages/BookTablePageEnhanced';
```

### Step 2: Replace Route

**Before:**
```typescript
<Route path="/book-table" element={<BookTablePage />} />
```

**After:**
```typescript
{/* Enhanced booking system with 4-step wizard */}
<Route path="/book-table" element={<BookTablePageEnhanced />} />
```

### Step 3: (Optional) Keep Old Page as Fallback

If you want to keep the old page as a fallback during transition:

```typescript
<Route path="/book-table" element={<BookTablePageEnhanced />} />
<Route path="/book-table-legacy" element={<BookTablePage />} />
```

### Complete Updated File Section

```typescript
// File: client/src/App.tsx

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
// ... other imports

import { BookTablePage } from '@/pages/BookTablePage';
import { BookTablePageEnhanced } from '@/pages/BookTablePageEnhanced';  // NEW
import { ProductDetailPage } from '@/pages/ProductDetailPage';
// ... other imports

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

function Home() {
  return (
    <>
      <Hero />
      <Offers />
      <DealsMenu />
      <FeaturedMenu />
      <Menu />
      <About />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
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
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/chefs" element={<ChefsPage />} />
                    <Route path="/chefs/:id" element={<ChefDetailPage />} />
                    <Route path="/profile" element={<UserProfile />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/track/:id" element={<OrderTracking />} />
                    {/* Enhanced booking system with 4-step wizard */}
                    <Route path="/book-table" element={<BookTablePageEnhanced />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/account" element={<AccountPage />} />
                    <Route path="/order-status" element={<OrderStatusPage />} />
                  </Routes>
                </RootLayout>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
```

---

## 🛠️ Admin-Side Routing Integration

### Current State
File: `admin/src/App.tsx`

The admin currently has:
```typescript
import { BookingsView } from './pages/BookingsView';
import { BookingManagementView } from './pages/BookingManagementView';

// In renderView():
case 'bookings': return <BookingsView />;
case 'booking-management': return <BookingManagementView />;
```

### Step 1: Update Import Statement

**Add New Import:**
```typescript
import { BookingsViewEnhanced } from './pages/BookingsViewEnhanced';
```

Keep the old imports for now (for fallback if needed).

### Step 2: Update renderView() Function

**Before:**
```typescript
case 'bookings': return <BookingsView />;
case 'booking-management': return <BookingManagementView />;
```

**After:**
```typescript
case 'bookings': return <BookingsViewEnhanced />;
// Keep booking-management for admin-only view if needed
case 'booking-management': return <BookingManagementView />;
```

### Step 3: Verify Sidebar Navigation

Check `admin/src/layouts/Sidebar.tsx` to ensure the "Bookings" menu item calls `setCurrentView('bookings')`.

It should look like:
```typescript
onClick={() => setCurrentView('bookings')}
```

This will automatically route to `BookingsViewEnhanced` through the renderView() switch statement.

### Complete Updated File Section

```typescript
// File: admin/src/App.tsx - renderView function

const renderView = () => {
  switch (currentView) {
    case 'dashboard': return <DashboardView />;
    case 'orders': return <OrdersView />;
    case 'products': return <ProductsView />;
    case 'analytics': return <AnalyticsView />;
    case 'chefs': return <ChefsView />;
    case 'categories': return <CategoriesView />;
    case 'bookings': return <BookingsViewEnhanced />;  // UPDATED
    case 'booking-management': return <BookingManagementView />;
    case 'customers': return <CustomersView />;
    case 'reviews': return <ReviewsView />;
    case 'settings': return <GenericConstructionView title="Settings" icon={Settings} description="Configure restaurant hours, payment gateways, tax rates, and administrative roles." />;
    default: return <DashboardView />;
  }
};
```

And at the top of the file:
```typescript
// File: admin/src/App.tsx - imports section

import { BookingsView } from './pages/BookingsView';
import { BookingManagementView } from './pages/BookingManagementView';
import { BookingsViewEnhanced } from './pages/BookingsViewEnhanced';  // NEW
```

---

## ✅ Integration Verification Checklist

### Client Integration

- [ ] Import `BookTablePageEnhanced` added to `client/src/App.tsx`
- [ ] Route updated: `/book-table` points to `BookTablePageEnhanced`
- [ ] App compiles without errors
- [ ] Navigate to `/book-table` in browser
- [ ] First step (Branch selector) loads correctly
- [ ] Can proceed through all 4 steps
- [ ] Booking submission works
- [ ] Success screen displays
- [ ] User can view bookings via success screen link

### Admin Integration

- [ ] Import `BookingsViewEnhanced` added to `admin/src/App.tsx`
- [ ] `renderView()` case updated: `'bookings'` points to `BookingsViewEnhanced`
- [ ] App compiles without errors
- [ ] Click "Bookings" in sidebar
- [ ] Enhanced dashboard loads with stats cards
- [ ] Filters work (status, branch, date range)
- [ ] Pagination works
- [ ] Clicking booking card shows detail modal
- [ ] Status update buttons work
- [ ] Delete booking works
- [ ] CSV export works

---

## 🔄 Migration Strategy (Optional)

### Phase 1: Deploy Side-by-Side (Safe)
```typescript
// Both old and new routes available
<Route path="/book-table" element={<BookTablePageEnhanced />} />
<Route path="/book-table-old" element={<BookTablePage />} />
```

### Phase 2: Monitor & Test
- Monitor error logs for the new page
- Beta test with specific users
- Gather user feedback

### Phase 3: Full Rollout
```typescript
// Only use new page
<Route path="/book-table" element={<BookTablePageEnhanced />} />
```

### Phase 4: Cleanup (After 1-2 weeks)
- Remove old `BookTablePage.tsx` if working perfectly
- Remove old import statements
- Clean up code

---

## 🐛 Troubleshooting

### Issue: Component Not Found
**Solution:** Verify file path is correct
```bash
# Check if file exists
ls -la client/src/pages/BookTablePageEnhanced.tsx
ls -la admin/src/pages/BookingsViewEnhanced.tsx
```

### Issue: Styles Not Loading
**Solution:** Ensure Tailwind CSS is properly configured
```typescript
// Check client/tailwind.config.cjs includes:
content: [
  "./index.html",
  "./src/**/*.{js,ts,jsx,tsx}",
]
```

### Issue: Hooks Not Working
**Solution:** Verify QueryClient is provided in App.tsx
```typescript
// Should wrap entire app
<QueryClientProvider client={queryClient}>
  {/* Everything here */}
</QueryClientProvider>
```

### Issue: Auth Not Working
**Solution:** Check AuthProvider is wrapped correctly
```typescript
<AuthProvider>
  <Router>
    {/* Routes here */}
  </Router>
</AuthProvider>
```

### Issue: Toast Notifications Not Showing
**Solution:** Verify Toaster component is at root level
```typescript
<Toaster position="top-center" reverseOrder={false} />
```

---

## 📊 Testing After Integration

### Client Testing Steps
1. Open browser dev tools (F12)
2. Go to `/book-table`
3. Check Console for errors
4. Test flow:
   - [ ] Select branch
   - [ ] Pick date (future date)
   - [ ] Select time slot
   - [ ] Enter guest info
   - [ ] Review summary
   - [ ] Confirm booking
   - [ ] See success screen
5. Check Network tab for API calls
6. Verify `/api/bookings` endpoint is called

### Admin Testing Steps
1. Login as admin
2. Click "Bookings" in sidebar
3. Check Console for errors
4. Test features:
   - [ ] Stats cards show numbers
   - [ ] Filter by status works
   - [ ] Filter by branch works
   - [ ] Date range filter works
   - [ ] Clear filters works
   - [ ] Pagination works
   - [ ] Click card shows modal
   - [ ] Update status works
   - [ ] Manual refresh shows updated data
   - [ ] Export to CSV works
5. Check Network tab for API calls
6. Verify `/api/bookings` endpoint is called

---

## 🚀 Rollback Plan

If something goes wrong, you can quickly rollback:

### Immediate Rollback (Client)
```typescript
<Route path="/book-table" element={<BookTablePage />} />
```

### Immediate Rollback (Admin)
```typescript
case 'bookings': return <BookingsView />;
```

Then restart dev server and navigate to the page. The old page will load.

---

## 📋 Implementation Checklist

- [ ] **Backup current routing** (git commit)
- [ ] **Update client/src/App.tsx**
  - [ ] Add import for BookTablePageEnhanced
  - [ ] Update route to use BookTablePageEnhanced
  - [ ] Test: `npm run dev` opens without errors
- [ ] **Update admin/src/App.tsx**
  - [ ] Add import for BookingsViewEnhanced
  - [ ] Update renderView() function
  - [ ] Test: `npm run dev` opens without errors
- [ ] **Run Both Apps**
  - [ ] Client: Start dev server, navigate to /book-table
  - [ ] Admin: Start dev server, click Bookings sidebar
- [ ] **Functional Tests**
  - [ ] Complete booking flow end-to-end
  - [ ] Admin dashboard stats display correctly
  - [ ] Filters and pagination work
- [ ] **Error Handling Tests**
  - [ ] Check browser console for errors
  - [ ] Check network tab for failed requests
  - [ ] Verify error toasts display
- [ ] **Production Verification**
  - [ ] Build: `npm run build` succeeds
  - [ ] No build warnings
  - [ ] Bundle size acceptable
- [ ] **Commit & Push**
  - [ ] Stage changes: `git add .`
  - [ ] Commit: `git commit -m "Integrate booking system into routing"`
  - [ ] Push: `git push origin main`

---

## 📝 Configuration Files

No configuration files need to be changed for routing integration. The new components use:
- Existing React Query setup ✅
- Existing Auth context ✅
- Existing Toast notifications ✅
- Existing Tailwind CSS ✅
- Existing type definitions ✅

All required services and hooks are already created and ready to use.
