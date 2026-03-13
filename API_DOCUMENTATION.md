# API Documentation - Restaurant Web Application

## Overview
This document provides an overview of the standardized API response format and the input validation implemented using Zod across the restaurant application's backend.

## Standardized Response Format
All API endpoints follow a consistent response structure:

### Success Response
```json
{
  "success": true,
  "message": "Description of the successful operation",
  "data": { ... } // Result data (can be an object, array, or null)
}
```

### Error Response
```json
{
  "success": false,
  "message": "Detailed error message",
  "data": null // Additional error details in development mode
}
```

## Input Validation
Request bodies, parameters, and query strings are validated using Zod schemas. If the input is invalid, the API will return a `400 Bad Request` with details about the validation failure.

### Common Validation Examples

#### Pagination and Filtering
`GET /api/menu?page=1&limit=10&sort=-price`
- `page`: Must be a positive integer (default: 1)
- `limit`: Must be between 1 and 100 (default: 10)
- `sort`: Optional string for sorting

#### Table Booking
`POST /api/bookings`
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "guests": 4,
  "date": "2024-03-15",
  "time": "19:00",
  "tableType": "window"
}
```

## Middleware Structure
1. **`protect`**: Ensures the user is authenticated (JWT).
2. **`restrictTo('admin')`**: Restricts access to specific roles.
3. **`validate(schema, source)`**: Validates input against a Zod schema.
4. **`errorHandler`**: Centralized error handling for all routes.

## Endpoints Summary
- **Auth**: `/api/auth` (Register, Login, Profile, etc.)
- **Categories**: `/api/categories` (CRUD)
- **Menu**: `/api/menu` (CRUD, Featured Items)
- **Reviews**: `/api/reviews` (CRUD)
- **Orders**: `/api/orders` (Create, My Orders, Admin Fetch, Polling Status, Stats)
- **Bookings**: `/api/bookings` (Create, My Bookings, Admin Fetch, Status Update)
- **Chefs**: `/api/chefs` (CRUD)
