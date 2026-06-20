# Manager Portal - API Reference

## Authentication

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "manager@restaurant.com",
  "password": "password123"
}

Response: 201
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "user-id",
      "name": "John Manager",
      "email": "manager@restaurant.com",
      "role": "manager",
      "restaurantId": "rest-id",
      "branchId": "branch-id",
      "managerScope": "branch",
      "permissions": ["staff.create", "staff.view", ...]
    },
    "token": "jwt-token-here",
    "expiresIn": "7d"
  }
}
```

## Staff Management

### Create Staff
```http
POST /api/staff
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Ahmed Ali",
  "email": "ahmed@example.com",
  "phone": "+92 300 1234567",
  "position": "waiter",
  "salary": 30000,
  "joiningDate": "2024-01-15",
  "employmentType": "full_time",
  "branchId": "branch-id",
  "emergencyContact": {
    "name": "Sara Ali",
    "relationship": "Sister",
    "phone": "+92 300 7654321"
  }
}

Response: 201
{
  "success": true,
  "message": "Staff created successfully",
  "data": {
    "_id": "staff-id",
    "name": "Ahmed Ali",
    "email": "ahmed@example.com",
    "position": "waiter",
    "salary": 30000,
    "branchId": "branch-id",
    "status": "active"
  }
}
```

### Create Manager (Admin Only)
```http
POST /api/staff
Authorization: Bearer {admin-token}
Content-Type: application/json

{
  "name": "Ali Manager",
  "email": "ali.manager@restaurant.com",
  "phone": "+92 300 1111111",
  "position": "manager",
  "restaurantId": "rest-id",
  "branchId": "branch-id",
  "managerScope": "branch",
  "permissions": [
    "staff.create",
    "staff.view",
    "staff.manage",
    "staff.view.payroll",
    "staff.view.identity",
    "shift.create",
    "shift.view",
    "shift.assign"
  ]
}

Response: 201
{
  "success": true,
  "message": "Manager created successfully",
  "data": {
    "_id": "manager-id",
    "name": "Ali Manager",
    "email": "ali.manager@restaurant.com",
    "role": "manager",
    "managerScope": "branch",
    "branchId": "branch-id",
    "temporaryPassword": "aB1cD2eF3g"
  }
}
```

### Get Staff List
```http
GET /api/staff?branchId=branch-id&page=1&limit=20
Authorization: Bearer {token}

Response: 200
{
  "success": true,
  "message": "Staff retrieved successfully",
  "data": {
    "staff": [
      {
        "_id": "staff-id",
        "name": "Ahmed Ali",
        "email": "ahmed@example.com",
        "phone": "+92 300 1234567",
        "position": "waiter",
        "salary": 30000,
        "branchId": "branch-id",
        "status": "active",
        "isManager": false
      },
      {
        "_id": "manager-id",
        "name": "Ali Manager",
        "email": "ali.manager@restaurant.com",
        "phone": "+92 300 1111111",
        "role": "manager",
        "managerScope": "branch",
        "branchId": "branch-id",
        "status": "active",
        "isManager": true
      }
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "limit": 20,
      "pages": 2
    }
  }
}
```

### Get Staff by ID
```http
GET /api/staff/:staffId
Authorization: Bearer {token}

Response: 200
{
  "success": true,
  "message": "Staff retrieved successfully",
  "data": {
    "_id": "staff-id",
    "name": "Ahmed Ali",
    "email": "ahmed@example.com",
    "phone": "+92 300 1234567",
    "position": "waiter",
    "salary": 30000,
    "branchId": "branch-id",
    "status": "active"
  }
}
```

### Update Staff
```http
PATCH /api/staff/:staffId
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "on_leave",
  "phone": "+92 300 9999999"
}

Response: 200
{
  "success": true,
  "message": "Staff updated successfully",
  "data": { /* updated staff object */ }
}
```

## Attendance

### Get Attendance Records
```http
GET /api/attendance?date=2024-01-15&branchId=branch-id
Authorization: Bearer {token}

Response: 200
{
  "success": true,
  "data": [
    {
      "_id": "attendance-id",
      "staffId": "staff-id",
      "date": "2024-01-15",
      "checkIn": "2024-01-15T09:00:00Z",
      "checkOut": "2024-01-15T17:30:00Z",
      "status": "present",
      "branchId": "branch-id"
    }
  ]
}
```

### Mark Attendance (Manual)
```http
POST /api/attendance/manual
Authorization: Bearer {token}
Content-Type: application/json

{
  "staffId": "staff-id",
  "date": "2024-01-15",
  "checkIn": "09:00",
  "checkOut": "17:30",
  "status": "present",
  "notes": "Regular shift",
  "branchId": "branch-id"
}

Response: 201
{
  "success": true,
  "message": "Attendance recorded",
  "data": { /* attendance record */ }
}
```

### Bulk Attendance Update
```http
POST /api/attendance/bulk
Authorization: Bearer {token}
Content-Type: application/json

{
  "date": "2024-01-15",
  "branchId": "branch-id",
  "records": [
    {
      "staffId": "staff-id-1",
      "status": "present",
      "checkInTime": "09:00",
      "checkOutTime": "17:30"
    },
    {
      "staffId": "staff-id-2",
      "status": "absent"
    }
  ]
}

Response: 200
{
  "success": true,
  "message": "Attendance updated",
  "data": { "updated": 2 }
}
```

## Shifts

### Create Shift
```http
POST /api/shifts
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Morning Shift",
  "startTime": "09:00",
  "endTime": "17:00",
  "branchId": "branch-id",
  "daysOfWeek": [1, 2, 3, 4, 5],
  "shiftType": "recurring"
}

Response: 201
{
  "success": true,
  "message": "Shift created successfully",
  "data": {
    "_id": "shift-id",
    "name": "Morning Shift",
    "startTime": "09:00",
    "endTime": "17:00",
    "branchId": "branch-id"
  }
}
```

### Get Shifts
```http
GET /api/shifts?branchId=branch-id
Authorization: Bearer {token}

Response: 200
{
  "success": true,
  "data": [
    {
      "_id": "shift-id",
      "name": "Morning Shift",
      "startTime": "09:00",
      "endTime": "17:00",
      "branchId": "branch-id",
      "daysOfWeek": [1, 2, 3, 4, 5]
    }
  ]
}
```

### Assign Staff to Shift
```http
POST /api/shifts/assign
Authorization: Bearer {token}
Content-Type: application/json

{
  "shiftId": "shift-id",
  "staffProfileIds": ["staff-id-1", "staff-id-2", "staff-id-3"],
  "effectiveFrom": "2024-01-15",
  "branchId": "branch-id"
}

Response: 201
{
  "success": true,
  "message": "Staff assigned to shift",
  "data": {
    "assigned": 3,
    "shiftId": "shift-id"
  }
}
```

## Leave Requests

### Get Leave Requests
```http
GET /api/leaves?status=pending&branchId=branch-id
Authorization: Bearer {token}

Response: 200
{
  "success": true,
  "data": [
    {
      "_id": "leave-id",
      "staffId": "staff-id",
      "staffName": "Ahmed Ali",
      "type": "sick",
      "from": "2024-01-20",
      "to": "2024-01-22",
      "reason": "Fever and cough",
      "status": "pending",
      "branchId": "branch-id"
    }
  ]
}
```

### Approve/Reject Leave
```http
PATCH /api/leaves/:leaveId
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "approved",
  "reviewNote": "Approved for medical reasons",
  "branchId": "branch-id"
}

Response: 200
{
  "success": true,
  "message": "Leave request updated",
  "data": { /* updated leave object */ }
}
```

## Payroll

### Add Transaction (Advance/Deduction)
```http
POST /api/payroll/transaction
Authorization: Bearer {token}
Content-Type: application/json

{
  "staffId": "staff-id",
  "transactionType": "advance",
  "amount": 5000,
  "reason": "Medical emergency",
  "date": "2024-01-15",
  "branchId": "branch-id"
}

Response: 201
{
  "success": true,
  "message": "Transaction recorded",
  "data": {
    "_id": "transaction-id",
    "staffId": "staff-id",
    "amount": 5000,
    "type": "advance"
  }
}
```

### Get Monthly Payroll
```http
GET /api/payroll/monthly?month=1&year=2024&branchId=branch-id
Authorization: Bearer {token}

Response: 200
{
  "success": true,
  "data": {
    "month": 1,
    "year": 2024,
    "branchId": "branch-id",
    "records": [
      {
        "staffId": "staff-id",
        "name": "Ahmed Ali",
        "position": "waiter",
        "baseSalary": 30000,
        "allowances": 2000,
        "deductions": 1000,
        "advances": 5000,
        "leavesDeduction": 0,
        "netSalary": 26000
      }
    ],
    "totals": {
      "baseSalary": 300000,
      "allowances": 20000,
      "deductions": 10000,
      "advances": 50000,
      "leavesDeduction": 0,
      "netPayroll": 260000
    }
  }
}
```

## Error Responses

### Insufficient Permissions
```http
Response: 403 Forbidden

{
  "success": false,
  "message": "Missing permission: staff.create"
}
```

### Branch Scope Violation
```http
Response: 403 Forbidden

{
  "success": false,
  "message": "Branch-scoped manager cannot access other branches"
}
```

### Unauthorized
```http
Response: 401 Unauthorized

{
  "success": false,
  "message": "Invalid or expired authentication token"
}
```

### Validation Error
```http
Response: 400 Bad Request

{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

## Headers

All API requests require:
```http
Authorization: Bearer {jwt-token}
Content-Type: application/json
X-Branch-ID: {branchId}  // Optional for restaurant-scoped managers
```

## Rate Limiting

- Auth endpoints: 5 requests per minute per IP
- Other endpoints: 100 requests per minute per user
- Bulk operations: 10 requests per minute per user

## Status Codes

- **200** - Success (GET, PATCH)
- **201** - Created (POST)
- **400** - Bad Request (validation error)
- **401** - Unauthorized (authentication required)
- **403** - Forbidden (insufficient permissions or branch scope violation)
- **404** - Not Found
- **500** - Internal Server Error
