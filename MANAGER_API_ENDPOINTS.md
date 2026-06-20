# Manager System - Complete API Endpoint Documentation

## Base URL
```
http://localhost:3001/api/v1
```

## Authentication
All endpoints require a valid JWT token in the `Authorization` header:
```
Authorization: Bearer <your-jwt-token>
```

---

## MANAGER ENDPOINTS (`/managers`)

### 1. List All Managers
**GET** `/managers`

**Permissions Required:** `staff.view`

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 20, max: 100)
```

**Response:**
```json
{
  "success": true,
  "message": "Managers retrieved successfully",
  "data": {
    "managers": [
      {
        "_id": "65abc123def456",
        "name": "John Manager",
        "email": "john@restaurant.com",
        "phone": "+92 300 1234567",
        "status": "Active",
        "role": "manager",
        "managerScope": "branch",
        "branchId": "65abc789def012",
        "permissions": ["staff.create", "staff.view", "staff.manage"],
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    }
  }
}
```

---

### 2. Get Single Manager
**GET** `/managers/:id`

**Permissions Required:** `staff.view`

**Path Parameters:**
```
id: ObjectId (manager ID)
```

**Response:**
```json
{
  "success": true,
  "message": "Manager retrieved successfully",
  "data": {
    "_id": "65abc123def456",
    "name": "John Manager",
    "email": "john@restaurant.com",
    "phone": "+92 300 1234567",
    "status": "Active",
    "role": "manager",
    "managerScope": "branch",
    "branchId": "65abc789def012",
    "permissions": ["staff.create", "staff.view", "staff.manage", "staff.view.payroll"],
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-20T14:30:00Z"
  }
}
```

---

### 3. Update Manager Profile
**PATCH** `/managers/:id`

**Permissions Required:** Manager can update own profile, admins can update any

**Request Body:**
```json
{
  "name": "John Smith",
  "email": "john.smith@restaurant.com",
  "phone": "+92 300 9876543",
  "status": "Active"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Manager updated successfully",
  "data": {
    "_id": "65abc123def456",
    "name": "John Smith",
    "email": "john.smith@restaurant.com",
    "phone": "+92 300 9876543",
    "status": "Active",
    "role": "manager"
  }
}
```

---

### 4. Update Manager Permissions
**PATCH** `/managers/:id/permissions`

**Permissions Required:** `staff.manage` (Admin only)

**Request Body:**
```json
{
  "permissions": [
    "staff.create",
    "staff.view",
    "staff.manage",
    "staff.view.payroll",
    "staff.view.identity",
    "shift.create",
    "shift.view",
    "shift.assign",
    "attendance.view",
    "leave.approve",
    "payroll.view",
    "payroll.manage"
  ],
  "reason": "Promoted to senior manager - full access required"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Manager permissions updated successfully",
  "data": {
    "_id": "65abc123def456",
    "name": "John Manager",
    "permissions": ["staff.create", "staff.view", "staff.manage", "staff.view.payroll", ...]
  }
}
```

---

### 5. Deactivate Manager
**PATCH** `/managers/:id/deactivate`

**Permissions Required:** `staff.manage` (Admin only)

**Response:**
```json
{
  "success": true,
  "message": "Manager deactivated successfully",
  "data": {
    "_id": "65abc123def456",
    "name": "John Manager",
    "status": "Inactive"
  }
}
```

---

### 6. Delete Manager
**DELETE** `/managers/:id`

**Permissions Required:** `staff.manage` (Admin only)

**Warning:** This is a hard delete. The manager account will be permanently removed.

**Response:**
```json
{
  "success": true,
  "message": "Manager deleted successfully",
  "data": {
    "_id": "65abc123def456",
    "name": "John Manager",
    "message": "Manager account has been permanently deleted"
  }
}
```

---

### 7. Get Manager Statistics
**GET** `/managers/stats/dashboard`

**Permissions Required:** None (returns data for current user's scope)

**Response:**
```json
{
  "success": true,
  "message": "Manager stats retrieved successfully",
  "data": {
    "totalStaff": 24,
    "activeStaff": 22,
    "pendingLeaves": 3,
    "pendingAdvances": 5,
    "scope": "branch"
  }
}
```

---

## STAFF ENDPOINTS (Manager-Related) (`/staff`)

### 1. Create Staff / Manager
**POST** `/staff`

**Permissions Required:** `staff.create`

**For Regular Staff:**
```json
{
  "name": "Ahmed Hassan",
  "email": "ahmed@restaurant.com",
  "phone": "+92 300 1111111",
  "position": "waiter",
  "salary": 30000,
  "joiningDate": "2024-01-15",
  "employmentType": "full_time",
  "branchId": "65abc789def012",
  "emergencyContact": {
    "name": "Fatima Hassan",
    "relationship": "Sister",
    "phone": "+92 300 2222222"
  }
}
```

**For Creating a Manager (Admin Only):**
```json
{
  "name": "Sarah Khan",
  "email": "sarah@restaurant.com",
  "phone": "+92 300 3333333",
  "position": "manager",
  "branchId": "65abc789def012",
  "restaurantId": "65abc111def222",
  "managerScope": "branch",
  "permissions": [
    "staff.create",
    "staff.view",
    "staff.manage",
    "shift.create",
    "shift.view",
    "shift.assign",
    "leave.approve"
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Manager created successfully",
  "data": {
    "_id": "65abc456def789",
    "name": "Sarah Khan",
    "email": "sarah@restaurant.com",
    "role": "manager",
    "managerScope": "branch",
    "branchId": "65abc789def012",
    "temporaryPassword": "aB3x9mK2lQ5w"
  }
}
```

**IMPORTANT:** Share the `temporaryPassword` with the manager. They should change it on first login.

---

### 2. Get Staff List (Includes Managers)
**GET** `/staff`

**Permissions Required:** `staff.view`

**Query Parameters:**
```
branchId: string (optional, auto-set for branch-scoped managers)
status: string (optional: active, inactive, on_leave, terminated)
staffType: string (optional: waiter, chef, kitchen, delivery, manager)
page: number (default: 1)
limit: number (default: 20)
```

**Response:**
```json
{
  "success": true,
  "message": "Staff retrieved successfully",
  "data": {
    "staff": [
      {
        "_id": "65abc123def456",
        "name": "Ahmed Hassan",
        "email": "ahmed@restaurant.com",
        "phone": "+92 300 1111111",
        "position": "waiter",
        "staffType": "waiter",
        "status": "active",
        "branchId": "65abc789def012",
        "salary": 30000,
        "isManager": false
      },
      {
        "_id": "65abc456def789",
        "name": "Sarah Khan",
        "email": "sarah@restaurant.com",
        "phone": "+92 300 3333333",
        "position": "manager",
        "role": "manager",
        "managerScope": "branch",
        "branchId": "65abc789def012",
        "status": "Active",
        "isManager": true
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "pages": 3
    }
  }
}
```

---

### 3. Get Single Staff Member
**GET** `/staff/:id`

**Permissions Required:** `staff.view`

**Response:** (Includes sensitive fields only if permission granted)
```json
{
  "success": true,
  "message": "Staff retrieved successfully",
  "data": {
    "_id": "65abc123def456",
    "name": "Ahmed Hassan",
    "email": "ahmed@restaurant.com",
    "phone": "+92 300 1111111",
    "position": "waiter",
    "status": "active",
    "branchId": "65abc789def012",
    "salary": 30000,
    "cnic": "42101-1234567-8",
    "dateOfBirth": "1995-05-20",
    "joiningDate": "2024-01-15",
    "emergencyContact": {
      "name": "Fatima Hassan",
      "relationship": "Sister",
      "phone": "+92 300 2222222"
    }
  }
}
```

**Note:** Fields `salary`, `cnic`, `dateOfBirth` are hidden unless user has appropriate permissions.

---

### 4. Update Staff Member
**PATCH** `/staff/:id`

**Permissions Required:** `staff.manage`

**Request Body:**
```json
{
  "name": "Ahmed Hassan Khan",
  "status": "on_leave",
  "salary": 32000
}
```

**Response:**
```json
{
  "success": true,
  "message": "Staff updated successfully",
  "data": {
    "_id": "65abc123def456",
    "name": "Ahmed Hassan Khan",
    "status": "on_leave",
    "salary": 32000
  }
}
```

---

## ATTENDANCE ENDPOINTS (`/attendance`)

### 1. Get Attendance Records
**GET** `/attendance`

**Permissions Required:** `attendance.view` or `staff.view`

**Query Parameters:**
```
date: string (YYYY-MM-DD, optional)
branchId: string (optional)
staffId: string (optional)
status: string (optional: present, absent, late, half_day)
page: number (default: 1)
limit: number (default: 20)
```

**Response:**
```json
{
  "success": true,
  "message": "Attendance records retrieved",
  "data": {
    "records": [
      {
        "_id": "65abc100def001",
        "staffId": "65abc123def456",
        "date": "2024-01-15",
        "status": "present",
        "checkIn": "2024-01-15T09:00:00Z",
        "checkOut": "2024-01-15T17:30:00Z",
        "branchId": "65abc789def012"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150
    }
  }
}
```

---

### 2. Create Attendance Record (Manual Entry)
**POST** `/attendance`

**Permissions Required:** `staff.manage` or manager role

**Request Body:**
```json
{
  "staffId": "65abc123def456",
  "date": "2024-01-15",
  "status": "present",
  "checkInTime": "09:00",
  "checkOutTime": "17:30",
  "branchId": "65abc789def012",
  "notes": "Attended full day"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Attendance recorded successfully",
  "data": {
    "_id": "65abc100def001",
    "staffId": "65abc123def456",
    "date": "2024-01-15",
    "status": "present",
    "checkIn": "2024-01-15T09:00:00Z",
    "checkOut": "2024-01-15T17:30:00Z"
  }
}
```

---

## SHIFT ENDPOINTS (`/shifts`)

### 1. Create Shift
**POST** `/shifts`

**Permissions Required:** `shift.create`

**Request Body:**
```json
{
  "shiftName": "Morning Shift",
  "startTime": "09:00",
  "endTime": "17:00",
  "breakMinutes": 30,
  "workingDays": [1, 2, 3, 4, 5],
  "maxStaff": 10,
  "branchId": "65abc789def012"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Shift created successfully",
  "data": {
    "_id": "65abc200def002",
    "shiftName": "Morning Shift",
    "startTime": "09:00",
    "endTime": "17:00",
    "branchId": "65abc789def012"
  }
}
```

---

### 2. Assign Staff to Shift
**POST** `/shifts/assign`

**Permissions Required:** `shift.assign`

**Request Body:**
```json
{
  "shiftId": "65abc200def002",
  "staffProfileIds": [
    "65abc123def456",
    "65abc124def457",
    "65abc125def458"
  ],
  "effectiveFrom": "2024-01-15",
  "branchId": "65abc789def012"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Staff assigned to shift successfully",
  "data": {
    "shiftId": "65abc200def002",
    "assignedStaff": 3,
    "effectiveFrom": "2024-01-15"
  }
}
```

---

### 3. Get Shifts
**GET** `/shifts`

**Permissions Required:** `shift.view`

**Query Parameters:**
```
branchId: string (optional)
date: string (optional)
page: number (default: 1)
limit: number (default: 20)
```

**Response:**
```json
{
  "success": true,
  "message": "Shifts retrieved successfully",
  "data": {
    "shifts": [
      {
        "_id": "65abc200def002",
        "shiftName": "Morning Shift",
        "startTime": "09:00",
        "endTime": "17:00",
        "workingDays": [1, 2, 3, 4, 5],
        "branchId": "65abc789def012",
        "assignedStaff": 8
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5
    }
  }
}
```

---

## LEAVE ENDPOINTS (`/leaves`)

### 1. Get Leave Requests
**GET** `/leaves`

**Permissions Required:** `staff.view` or `leave.approve`

**Query Parameters:**
```
status: string (optional: pending, approved, rejected)
branchId: string (optional)
staffId: string (optional)
page: number (default: 1)
limit: number (default: 20)
```

**Response:**
```json
{
  "success": true,
  "message": "Leave requests retrieved",
  "data": {
    "leaves": [
      {
        "_id": "65abc300def003",
        "staffId": "65abc123def456",
        "staffName": "Ahmed Hassan",
        "leaveType": "sick",
        "fromDate": "2024-01-20",
        "toDate": "2024-01-22",
        "reason": "Medical appointment",
        "status": "pending",
        "branchId": "65abc789def012",
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15
    }
  }
}
```

---

### 2. Approve/Reject Leave Request
**PATCH** `/leaves/:id`

**Permissions Required:** `leave.approve`

**Request Body:**
```json
{
  "status": "approved",
  "reviewNote": "Approved for medical reasons"
}
```

**Or to reject:**
```json
{
  "status": "rejected",
  "reviewNote": "Staff required during this period"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Leave request updated successfully",
  "data": {
    "_id": "65abc300def003",
    "status": "approved",
    "reviewNote": "Approved for medical reasons",
    "reviewedBy": "65abc456def789",
    "reviewedAt": "2024-01-15T14:00:00Z"
  }
}
```

---

## PAYROLL ENDPOINTS (`/payroll`)

### 1. Request Salary Advance
**POST** `/payroll/advance`

**Permissions Required:** Manager role or admin

**Request Body:**
```json
{
  "staffId": "65abc123def456",
  "amount": 10000,
  "reason": "Personal medical expenses",
  "branchId": "65abc789def012"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Advance request created successfully",
  "data": {
    "_id": "65abc400def004",
    "staffId": "65abc123def456",
    "amount": 10000,
    "status": "pending",
    "reason": "Personal medical expenses",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 2. Add Deduction/Fine
**POST** `/payroll/transaction`

**Permissions Required:** `payroll.manage`

**Request Body:**
```json
{
  "staffId": "65abc123def456",
  "transactionType": "deduction",
  "amount": 5000,
  "reason": "Uniform damage",
  "date": "2024-01-15",
  "branchId": "65abc789def012"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaction recorded successfully",
  "data": {
    "_id": "65abc500def005",
    "staffId": "65abc123def456",
    "type": "deduction",
    "amount": 5000,
    "reason": "Uniform damage",
    "date": "2024-01-15"
  }
}
```

---

### 3. Get Monthly Payroll Report
**GET** `/payroll/monthly`

**Permissions Required:** `payroll.view`

**Query Parameters:**
```
month: number (1-12, default: current month)
year: number (default: current year)
branchId: string (optional)
```

**Response:**
```json
{
  "success": true,
  "message": "Monthly payroll retrieved",
  "data": {
    "month": 1,
    "year": 2024,
    "branchId": "65abc789def012",
    "records": [
      {
        "staffId": "65abc123def456",
        "name": "Ahmed Hassan",
        "position": "waiter",
        "baseSalary": 30000,
        "allowances": 2000,
        "advances": -10000,
        "deductions": -5000,
        "leavesDeducted": -3000,
        "netSalary": 14000
      }
    ],
    "totals": {
      "baseSalary": 600000,
      "advances": -50000,
      "deductions": -25000,
      "netPayroll": 525000
    }
  }
}
```

---

## Error Responses

### 403 Forbidden - Insufficient Permissions
```json
{
  "success": false,
  "statusCode": 403,
  "message": "Missing permission: staff.create"
}
```

### 403 Forbidden - Branch Scope Violation
```json
{
  "success": false,
  "statusCode": 403,
  "message": "Branch-scoped manager attempted to access different branch"
}
```

### 404 Not Found
```json
{
  "success": false,
  "statusCode": 404,
  "message": "Manager not found or access denied"
}
```

### 400 Bad Request
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Invalid request body",
  "errors": {
    "email": "Valid email required",
    "branchId": "Invalid MongoDB ID format"
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "statusCode": 401,
  "message": "No authorization token provided"
}
```

---

## Permission Keys Reference

```
'staff.create'          - Create new staff profiles
'staff.view'            - View staff list and details
'staff.manage'          - Edit/delete staff profiles
'staff.view.payroll'    - View salary information
'staff.view.identity'   - View identity data (CNIC, DOB)
'shift.create'          - Create shifts
'shift.view'            - View shift schedules
'shift.assign'          - Assign staff to shifts
'attendance.view'       - View attendance records
'leave.approve'         - Approve/reject leave requests
'payroll.view'          - View payroll reports
'payroll.manage'        - Manage advances and deductions
```

---

## Testing Checklist

- [ ] Create manager via `/staff` endpoint
- [ ] List managers via `/managers`
- [ ] Update manager permissions via `/managers/:id/permissions`
- [ ] Create staff as manager
- [ ] Get staff list (shows both staff and managers)
- [ ] Record attendance
- [ ] Create and assign shifts
- [ ] Approve leave requests
- [ ] Log payroll transactions
- [ ] Get monthly payroll report
- [ ] Verify branch-scoped manager cannot see other branches
- [ ] Verify permissions are enforced correctly
- [ ] Verify sensitive fields are hidden without permission

