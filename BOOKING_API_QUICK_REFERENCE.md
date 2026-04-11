# Booking System - Quick API Reference

## 🎯 Check Availability & Time Slots (No Auth Needed)

### Get Available Tables for Specific Time
```bash
curl "http://localhost:5000/api/bookings/available?date=2026-04-15&time=19:30&guests=4&branchId=<BRANCH_ID>&duration=120"
```

**Response:**
```json
{
  "availableTables": [
    { "tableNumber": 5, "capacity": 4, "type": "friends" },
    { "tableNumber": 6, "capacity": 6, "type": "family" }
  ],
  "availableSlots": ["18:00", "18:30", "19:00", "19:30", "20:00"],
  "canBook": true
}
```

---

### Get All Available Time Slots for a Date
```bash
curl "http://localhost:5000/api/bookings/time-slots?date=2026-04-15&guests=4&branchId=<BRANCH_ID>"
```

**Response:**
```json
{
  "slots": ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"],
  "hasAvailableSlots": true
}
```

---

## 📝 Create Booking (No Auth Needed)

### Post Booking Request
```bash
curl -X POST "http://localhost:5000/api/bookings" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "date": "2026-04-15",
    "time": "19:30",
    "guests": 4,
    "branchId": "<BRANCH_ID>",
    "duration": 120,
    "specialRequest": "Window seat please"
  }'
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Table reservation created! We will confirm shortly.",
  "data": {
    "_id": "607f...",
    "branchId": "<BRANCH_ID>",
    "table": "607f...",
    "name": "John Doe",
    "date": "2026-04-15T00:00:00.000Z",
    "time": "19:30",
    "guests": 4,
    "status": "pending"
  }
}
```

---

## 🔒 Protected Endpoints (Auth Required)

### Get Your Bookings
```bash
curl "http://localhost:5000/api/bookings/my-bookings" \
  -H "Authorization: Bearer <TOKEN>"
```

---

### Get Booking Details
```bash
curl "http://localhost:5000/api/bookings/<BOOKING_ID>" \
  -H "Authorization: Bearer <TOKEN>"
```

---

### Edit Booking (Reschedule)
```bash
curl -X PATCH "http://localhost:5000/api/bookings/<BOOKING_ID>" \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-04-16",
    "time": "20:00",
    "guests": 4,
    "specialRequest": "Outdoor table if possible"
  }'
```

**Response:** `200 OK`

---

## 🏢 Branch Management (Admin Only)

### Create Branch
```bash
curl -X POST "http://localhost:5000/api/branches" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Downtown Branch",
    "location": {
      "latitude": 40.7128,
      "longitude": -74.0060,
      "address": "123 Main St",
      "city": "New York"
    },
    "contact": {
      "phone": "+12125551234",
      "email": "downtown@restaurant.com"
    },
    "totalCapacity": 100,
    "operatingHours": [
      {
        "dayOfWeek": 0,
        "openTime": "12:00",
        "closeTime": "23:00"
      },
      {
        "dayOfWeek": 1,
        "openTime": "11:00",
        "closeTime": "23:00"
      }
    ]
  }'
```

---

### Get All Branches (No Auth)
```bash
curl "http://localhost:5000/api/branches"
```

---

### Get Branch Tables (No Auth)
```bash
curl "http://localhost:5000/api/branches/<BRANCH_ID>/tables"
```

---

## ⚡ Quick Workflow

### Step 1: Get Branch ID
```bash
curl "http://localhost:5000/api/branches" | jq '.data[0]._id'
```

### Step 2: Check Availability
```bash
curl "http://localhost:5000/api/bookings/available?date=2026-04-15&guests=4&branchId=<BRANCH_ID>"
```

### Step 3: Get Time Slots
```bash
curl "http://localhost:5000/api/bookings/time-slots?date=2026-04-15&guests=4&branchId=<BRANCH_ID>"
```

### Step 4: Create Booking
```bash
curl -X POST "http://localhost:5000/api/bookings" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John",
    "email": "john@test.com",
    "phone": "+1234567890",
    "date": "2026-04-15",
    "time": "19:30",
    "guests": 4,
    "branchId": "<BRANCH_ID>"
  }'
```

### Step 5: Confirm Booking with Email/SMS
- Confirmation email sent to provided email
- SMS sent to provided phone number
- Includes booking code and cancellation link

---

## 📊 Error Responses

### 400 Bad Request - No Availability
```json
{
  "success": false,
  "message": "No tables available for the selected date, time, and number of guests"
}
```

### 400 Bad Request - Invalid Date Format
```json
{
  "success": false,
  "message": "Invalid date format (YYYY-MM-DD)"
}
```

### 400 Bad Request - Time Format
```json
{
  "success": false,
  "message": "Invalid time format (HH:mm)"
}
```

### 400 Bad Request - Outside Operating Hours
```json
{
  "success": false,
  "message": "Booking time must be between 11:00 and 23:00"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Booking not found"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "You do not have permission to view this booking"
}
```

---

## 🔧 Query Parameters Reference

### `/api/bookings/available` Query Params
| Param | Required | Format | Example |
|-------|----------|--------|---------|
| date | ✅ Yes | YYYY-MM-DD | 2026-04-15 |
| branchId | ✅ Yes | MongoDB ObjectId | 607f191e810c19729de860e1 |
| guests | ✅ Yes | Number 1-20 | 4 |
| time | ❌ No | HH:mm (24-hr) | 19:30 |
| duration | ❌ No | Minutes (30-480) | 120 |

### `/api/bookings/time-slots` Query Params
| Param | Required | Format | Example |
|-------|----------|--------|---------|
| date | ✅ Yes | YYYY-MM-DD | 2026-04-15 |
| branchId | ✅ Yes | MongoDB ObjectId | 607f191e810c19729de860e1 |
| guests | ✅ Yes | Number 1-20 | 4 |
| duration | ❌ No | Minutes (30-480) | 120 |

---

## 🎯 Request Body Fields

### Create Booking
```json
{
  "name": "string (2-100 chars, required)",
  "email": "string (valid email, required)",
  "phone": "string (10-15 digits, required)",
  "date": "string (YYYY-MM-DD, required)",
  "time": "string (HH:mm, required)",
  "guests": "number (1-20, required)",
  "branchId": "string (MongoDB ObjectId, required)",
  "tableType": "string (couple|friends|family|business, optional)",
  "tableId": "string (MongoDB ObjectId, optional)",
  "duration": "number (30-480 mins, optional, default: 60)",
  "specialRequest": "string (max 500 chars, optional)"
}
```

### Edit Booking
```json
{
  "date": "string (YYYY-MM-DD, optional)",
  "time": "string (HH:mm, optional)",
  "guests": "number (1-20, optional)",
  "duration": "number (30-480 mins, optional)",
  "specialRequest": "string (max 500 chars, optional)"
}
```

### Create Branch
```json
{
  "name": "string (unique, 1-100 chars, required)",
  "description": "string (optional)",
  "location": {
    "latitude": "number (required)",
    "longitude": "number (required)",
    "address": "string (required)",
    "city": "string (required)",
    "zipCode": "string (optional)"
  },
  "contact": {
    "phone": "string (10-15 digits, required)",
    "email": "string (optional)"
  },
  "totalCapacity": "number (required)",
  "maxBookingDuration": "number (default: 120, optional)",
  "minBookingDuration": "number (default: 60, optional)",
  "bufferTime": "number (default: 15, optional)",
  "operatingHours": [
    {
      "dayOfWeek": "number (0-6, required)",
      "openTime": "string (HH:mm, required)",
      "closeTime": "string (HH:mm, required)"
    }
  ]
}
```

---

## 🚀 Testing Tools

### Using cURL
```bash
# Install cURL if needed, then use examples above
curl "http://localhost:5000/api/branches"
```

### Using Postman
1. Import these endpoints
2. Set variables: {{BASE_URL}}, {{BRANCH_ID}}, {{BOOKING_ID}}, {{TOKEN}}
3. Run collection with environment

### Using Thunder Client (VS Code)
1. Open Thunder Client extension
2. Create new request
3. Paste URL and select HTTP method
4. Use JSON payload for POST/PATCH

### Using JavaScript
```javascript
// Check availability
const availability = await fetch(
  '/api/bookings/available?date=2026-04-15&guests=4&branchId=...'
).then(r => r.json());

// Create booking
const booking = await fetch('/api/bookings', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: "John",
    email: "john@example.com",
    phone: "+1234567890",
    date: "2026-04-15",
    time: "19:30",
    guests: 4,
    branchId: "..."
  })
}).then(r => r.json());
```

---

## 📞 Common Issues & Solutions

**Issue**: "No tables available"
- **Solution**: Try different date/time using `/api/bookings/time-slots`

**Issue**: "Invalid date format"
- **Solution**: Use YYYY-MM-DD format (e.g., 2026-04-15)

**Issue**: "Booking time outside operating hours"
- **Solution**: Check branch operating hours in `/api/branches/:id`

**Issue**: "Table not found"
- **Solution**: Make sure branchId is correct from `/api/branches`

**Issue**: "Permission denied"
- **Solution**: Make sure you're using correct auth token

---

## 📚 Full Documentation

See `BOOKING_API_DOCUMENTATION.md` for complete details including:
- Detailed time blocking logic explanation
- Database model schemas
- Frontend integration guide
- KFC/Al-Baik UX flow diagram
- Production deployment notes
