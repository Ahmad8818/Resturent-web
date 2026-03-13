# Admin Panel Documentation

## Overview

This comprehensive admin panel provides complete management capabilities for your MERN restaurant application. All pages are fully integrated with backend APIs and include production-ready features.

## Features

### 1. **Chef Management** (`ChefsView.tsx`)

Manage your restaurant's culinary team with a beautiful, card-based interface.

**Features:**
- ✅ View all chefs with profile images
- ✅ Add new chefs with complete information
- ✅ Edit existing chef profiles
- ✅ Delete chefs
- ✅ Search and filter by name, role, or specialty
- ✅ Display experience, specialty, and status badges
- ✅ Social media links integration (Instagram, LinkedIn, Twitter)
- ✅ Bio and signature dishes management

**API Integration:**
```
GET    /api/chefs              - Fetch all chefs
GET    /api/chefs/:id          - Get single chef
POST   /api/chefs              - Create chef (with file upload)
PATCH  /api/chefs/:id          - Update chef (with file upload)
DELETE /api/chefs/:id          - Delete chef
```

**Form Fields:**
- Chef Name (required)
- Role/Position (required) - e.g., Executive Chef, Head Pastry Chef
- Specialty - e.g., French Cuisine, Italian Pasta
- Experience (Years) - 0-60 years
- Bio - Up to 2000 characters
- Quote - Inspirational quote up to 300 characters
- Chef Photo - Image file upload
- Social Links - Instagram, LinkedIn, Twitter handles
- Active Status - Toggle chef availability

---

### 2. **Category Management** (`CategoriesView.tsx`)

Organize your menu items into categories with an intuitive grid layout.

**Features:**
- ✅ View all categories with thumbnails
- ✅ Create new menu categories
- ✅ Edit category details
- ✅ Delete categories
- ✅ Search categories by name
- ✅ Category status management (Active/Inactive)
- ✅ Image upload for each category

**API Integration:**
```
GET    /api/categories              - Fetch all categories
GET    /api/categories/:id          - Get single category
POST   /api/categories              - Create category (with file upload)
PATCH  /api/categories/:id          - Update category (with file upload)
DELETE /api/categories/:id          - Delete category
```

**Form Fields:**
- Category Name (required, max 50 characters)
- Category Image - Image file upload
- Active Status - Toggle category visibility

---

### 3. **Table Booking Management** (`BookingsView.tsx`)

Comprehensive reservation management system for table bookings.

**Features:**
- ✅ View all customer table reservations
- ✅ Real-time booking statistics (total, pending, confirmed, today's guests)
- ✅ Update booking status (Pending → Confirmed → Completed/Cancelled)
- ✅ Delete bookings
- ✅ Search by customer name, email, or phone
- ✅ Filter by booking status and table type
- ✅ Pagination for large datasets
- ✅ Detailed booking modal with all reservation information
- ✅ Special requests display

**Table Types:**
- Couple - For 2 people
- Friends - For 3-4 people
- Family - For 5+ people
- Business - For professional meetings

**Booking Status:**
- **Pending** - New booking, awaiting confirmation
- **Confirmed** - Admin confirmed the reservation
- **Completed** - Customer visited and reservation fulfilled
- **Cancelled** - Reservation was cancelled

**API Integration:**
```
GET    /api/bookings                       - Get all bookings (admin)
GET    /api/bookings/my-bookings           - Get user's bookings
POST   /api/bookings                       - Create new booking
PATCH  /api/bookings/:id/status            - Update booking status
DELETE /api/bookings/:id                   - Delete booking
```

**Key Information Displayed:**
- Customer name, email, phone
- Reservation date and time
- Number of guests
- Table type
- Special requests
- Current status
- Creation and update timestamps

---

### 4. **Customer Management** (`CustomersView.tsx`)

Comprehensive customer database with advanced filtering and statistics.

**Features:**
- ✅ View all registered customers (filtered from users)
- ✅ Customer statistics (total, active, suspended, average orders)
- ✅ Search by name, email, or user ID
- ✅ Filter by account status (Active, Inactive, Suspended)
- ✅ Pagination for large customer lists
- ✅ Update customer status
- ✅ View detailed customer profiles
- ✅ Order history tracking
- ✅ Address information display

**Customer Status:**
- **Active** - Regular customer
- **Inactive** - Has not ordered recently
- **Suspended** - Account restricted

**API Integration:**
```
GET    /api/users                          - Fetch all customers
GET    /api/users/:id                      - Get customer details
GET    /api/users/:id/orders               - Get customer order history
PATCH  /api/users/:id/status               - Update customer status
GET    /api/users/search?q=query           - Search customers
```

**Customer Information:**
- User ID
- Full name
- Email address
- Phone number (if provided)
- Total orders count
- Account status
- Join date
- Last login date
- Address (street, city, state, zip)
- Average orders per customer metric

---

### 5. **Reviews Management** (`ReviewsView.tsx`)

Advanced review moderation and monitoring system.

**Features:**
- ✅ View all customer reviews
- ✅ Review statistics (total, average rating, positive/negative)
- ✅ Visual star ratings (5-point scale)
- ✅ Filter reviews by rating (1-5 stars)
- ✅ Search reviews by reviewer, menu item, or review text
- ✅ Delete inappropriate or spam reviews
- ✅ Pagination for efficient browsing
- ✅ Review color coding (positive ≥4 stars, negative ≤2 stars)
- ✅ Detailed review modal with full context
- ✅ Customer avatar display
- ✅ Menu item image display

**Rating System:**
- ⭐ 1 Star - Very poor experience (color: red)
- ⭐ 2 Stars - Poor experience (color: red)
- ⭐ 3 Stars - Average experience (color: blue)
- ⭐ 4 Stars - Good experience (color: green)
- ⭐ 5 Stars - Excellent experience (color: green)

**API Integration:**
```
GET    /api/reviews                        - Get all reviews (admin)
GET    /api/reviews/menu/:menuId           - Get reviews for menu item
POST   /api/reviews                        - Create review (protected)
PATCH  /api/reviews/:id                    - Update review (protected)
DELETE /api/reviews/:id                    - Delete review (admin or owner)
```

**Review Information:**
- Reviewer name and avatar
- Menu item name and image
- Rating (1-5 stars)
- Review text (up to 1000 characters)
- Publication date
- Edit/update history

---

## Technical Architecture

### Component Structure

```
admin/src/
├── components/
│   ├── Modal.tsx              - Reusable modal component
│   ├── Table.tsx              - Data table with sorting
│   ├── FormField.tsx          - Form input components
│   ├── Alert.tsx              - Alert/notification components
│   ├── Filters.tsx            - Search and filter components
│   ├── Pagination.tsx         - Pagination component
│   └── ui/
│       ├── GlassCard.tsx      - Glassmorphism card
│       ├── Cards.tsx          - Status badges
│       └── StatusDropdown.tsx - Status selector
│
├── services/
│   ├── chefService.ts         - Chef API integration
│   ├── categoryService.ts     - Category API integration
│   ├── bookingService.ts      - Booking API integration
│   ├── customerService.ts     - Customer API integration
│   └── reviewService.ts       - Review API integration
│
├── pages/
│   ├── ChefsView.tsx
│   ├── CategoriesView.tsx
│   ├── BookingsView.tsx
│   ├── CustomersView.tsx
│   ├── ReviewsView.tsx
│   └── PlaceholderViews.tsx
│
└── config/
    └── api.ts                 - Axios instance configuration
```

### Design System

**Color Palette:**
- Background: `#0B0F19` (Dark navy)
- Card Background: `#1A1F2C` with 80% opacity
- Primary Gradient: Indigo → Purple
- Text: Gray scales for hierarchy
- Status Colors: Green (active), Red (error), Yellow (warning), Blue (info)

**Components:**
- **GlassCard**: Glassmorphism cards with backdrop blur
- **Modal**: Centered modal with smooth animations
- **Table**: Sortable, filterable data tables
- **Pagination**: Page navigation with smart button display
- **Form Fields**: Consistent form styling
- **Alerts**: Toast-like notifications

---

## API Configuration

The admin panel uses the base API endpoint configured in `config/api.ts`:

```typescript
const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || 'http://localhost:3000',
    withCredentials: true
})
```

**Environment Variables:**
```
VITE_BASE_URL=http://localhost:3000
```

---

## Usage Guide

### Adding New Chefs

1. Click **"Add Chef"** button
2. Fill in chef details:
   - Name and Role (required)
   - Specialty and Experience
   - Bio and Quote
   - Upload chef photo
   - Add social media links (optional)
3. Click **"Create Chef"**
4. Chef appears immediately in grid

### Managing Categories

1. Click **"Add Category"**
2. Enter category name (max 50 characters)
3. Upload category image (optional)
4. Set status (Active/Inactive)
5. Click **"Create Category"**
6. Edit inline by clicking card or delete

### Handling Bookings

1. View all reservations in table format
2. Click booking to see full details
3. Update status:
   - **Pending** → **Confirmed** (once approved)
   - **Confirmed** → **Completed** (after service)
   - Any status → **Cancelled** (if needed)
4. Delete booking if error/duplicate
5. Filter by status or table type for quick access

### Managing Customers

1. Search customers by name/email/ID
2. Filter by account status
3. Click "View Details" to see:
   - Full profile information
   - Order history count
   - Account status
4. Update status if needed:
   - **Active**: Normal operations
   - **Inactive**: Won't show in promotions
   - **Suspended**: Account restricted

### Moderating Reviews

1. Use filters to find specific reviews:
   - By rating (1-5 stars)
   - By reviewer or menu item
   - By review text content
2. Identify problematic reviews:
   - Spam or inappropriate content
   - Negative reviews requiring response
3. Delete reviews as needed (irreversible)
4. Monitor metrics:
   - Average rating
   - Positive vs negative ratio

---

## Error Handling

All pages include error handling with user-friendly alert messages:

- **Network Errors**: Alert shows specific error message from backend
- **Validation Errors**: Field-specific error messages
- **Success Messages**: Confirmation of successful actions
- **Loading States**: Spinner during API calls

---

## Performance Optimizations

1. **Pagination**: Large datasets paginated (10-15 items per page)
2. **Search/Filter**: Real-time filtering on client-side
3. **Lazy Loading**: Images lazy-loaded in cards
4. **Memoization**: Components optimized to prevent unnecessary re-renders
5. **Debounced Search**: Search input debounced for better UX

---

## Security Considerations

⚠️ **Important Notes:**

1. **Authentication**: All admin endpoints require authentication
2. **Authorization**: Only admin users can access these pages
3. **File Upload**: Implement file type validation on backend
4. **Input Validation**: Forms validate input before submission
5. **CSRF Protection**: Enabled via HTTP-only cookies

---

## Future Enhancements

Potential features to add:

- [ ] Bulk operations (delete multiple items)
- [ ] Export to CSV/PDF
- [ ] Review response/reply system
- [ ] Chef photo gallery
- [ ] Table floor plan visualization
- [ ] Booking calendar view
- [ ] Customer loyalty points tracking
- [ ] Review sentiment analysis
- [ ] Advanced analytics dashboard
- [ ] Email notifications for bookings

---

## Troubleshooting

### Pages Not Loading

**Check:**
1. Backend server is running on correct port
2. API endpoints are implemented
3. Authentication token is valid
4. Environment variables are set

### Images Not Loading

**Solution:**
1. Ensure images are uploaded correctly to backend
2. Check image URLs are accessible
3. Verify CORS settings on backend

### API Errors

**Common Issues:**
- 401 Unauthorized: Token expired, login again
- 403 Forbidden: User is not admin
- 404 Not Found: Endpoint doesn't exist
- 500 Server Error: Backend error, check server logs

---

## Support

For issues or questions about the admin panel:

1. Check backend API implementation
2. Review error messages in browser console
3. Verify all required fields are filled
4. Ensure backend server is running

---

**Last Updated:** March 2026

**Version:** 1.0.0 - Production Ready
