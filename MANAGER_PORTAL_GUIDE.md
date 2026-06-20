# Manager Portal - Complete Implementation Guide

## System Overview

The Manager Portal is a comprehensive role-based system that enables branch and restaurant managers to oversee staff operations, attendance, shifts, leave requests, and payroll.

### Architecture

```
┌─────────────────────────────────────┐
│  Manager Portal (React Frontend)    │
├─────────────────────────────────────┤
│ • Dashboard (Stats & Quick Actions) │
│ • Staff Management                  │
│ • Attendance Tracking               │
│ • Shift Scheduling                  │
│ • Leave Approvals                   │
│ • Payroll Administration            │
└──────────────┬──────────────────────┘
               │
       ┌───────▼────────┐
       │ Auth Context   │
       │ - user.role    │
       │ - managerScope │
       │ - permissions  │
       │ - branchId     │
       └────────────────┘
               │
       ┌───────▼──────────────────────┐
       │ Backend API Endpoints         │
       │ /staff (with branchId filter) │
       │ /attendance                   │
       │ /shifts                       │
       │ /leaves                       │
       │ /payroll                      │
       └──────────────────────────────┘
```

## Manager Scope

### Two Types of Managers

1. **Branch Manager**
   - Scope: Single branch only
   - `managerScope: 'branch'`
   - Can only see/manage staff in their assigned branch
   - Server enforces: `filter.branchId = manager.branchId`
   - Cannot override branchId in API calls

2. **Restaurant Manager**
   - Scope: All branches in restaurant
   - `managerScope: 'restaurant'`
   - Can see/manage staff across all branches
   - Can select branch via header
   - Server filters by: `restaurantId` only

## Manager Permissions

Each manager has an array of permissions that control what operations they can perform:

### Staff Permissions
- `staff.create` - Create new staff profiles
- `staff.view` - View staff list and details
- `staff.manage` - Edit/delete staff profiles
- `staff.view.payroll` - See salary information
- `staff.view.identity` - See identity data (CNIC, DOB)

### Shift Permissions
- `shift.create` - Create new shifts
- `shift.view` - View shift schedules
- `shift.assign` - Assign staff to shifts

### System-Level Enforcement
- Permission checks via `checkPermission()` middleware
- Response filtering via `filterStaffResponse()` utilities
- Automatic branch scoping via `enforceBranchScope()` utility

## Frontend Integration

### Authentication Flow

```typescript
// User logs in as manager
1. POST /api/auth/login { email, password }
2. Returns: { user: { role: 'manager', branchId, managerScope, permissions }, token }
3. Frontend stores in AuthContext
4. UI redirects to /admin/manager-portal
```

### Manager Portal Route

```typescript
// Route: /admin/manager-portal
// Accessible by: managers and admins
// Redirects: managers automatically to portal on login
<Route path="manager-portal" element={<ManagerPortal />} />
```

### Page Structure

Each page is a independent component that:
1. Gets `selectedBranchId` from BranchContext
2. Fetches data filtered by branch
3. Enforces permissions from AuthContext
4. Sends API requests with branchId

## Page Details

### Page 1: Staff Management
**Purpose:** Create and manage staff profiles for the manager's branch

**API Calls:**
```typescript
POST /staff
{
  name, email, phone, password,
  position, salary, joiningDate, employmentType,
  branchId,  // Auto-set from auth context
  restaurantId  // Auto-set from auth context
}

GET /staff?branchId=xxx
- Returns: Staff + Managers filtered by branch
- Response fields: name, email, phone, position, salary (if permission)
```

**UI Components:**
- Staff list with search/filter
- Create staff modal
- Edit staff form
- Staff cards showing: name, email, phone, position, status
- Manager badges for manager-type staff

### Page 2: Attendance (Daily Logging)
**Purpose:** Track daily attendance with check-in/check-out times

**API Calls:**
```typescript
GET /attendance?date=2024-01-15&branchId=xxx
- Returns: Attendance records for date and branch

POST /attendance
{
  date,
  branchId,
  records: [
    { staffId, status: 'Present|Absent|Late|Half-Day', checkInTime, checkOutTime }
  ]
}

POST /attendance/manual
{
  staffId, date, checkInTime, checkOutTime,
  status, notes, branchId
}
```

**UI Components:**
- Date picker (default: today)
- Staff list by branch (auto-filtered)
- Status dropdown: Present, Absent, Late, Half-Day
- Check-in/Check-out time pickers
- Bulk save button
- Manual entry modal

### Page 3: Shift Management
**Purpose:** Create shifts and assign staff members

**API Calls:**
```typescript
POST /shifts
{
  branchId,
  shiftName,
  startTime: "09:00",
  endTime: "17:00",
  daysOfWeek: [1, 2, 3, 4, 5]  // Mon-Fri
}

POST /shifts/assign
{
  branchId,
  shiftId,
  staffProfileIds: [id1, id2, id3],
  effectiveFrom: "2024-01-15"
}

GET /shifts?branchId=xxx
- Returns: Shifts for branch
```

**UI Components:**
- Weekly/daily grid view
- Shift creation form (name, start time, end time)
- Multi-select staff assignment
- Drag-and-drop assignment (optional)
- Edit/delete shift buttons

### Page 4: Leave Requests
**Purpose:** Approve or reject leave requests from staff

**API Calls:**
```typescript
GET /leaves?branchId=xxx&status=pending
- Returns: Leave requests for manager's branch

PATCH /leaves/:id
{
  status: 'approved' | 'rejected',
  reviewNote: "Approved for medical reasons"
}
```

**UI Components:**
- Pending requests list
- Staff name, leave dates, reason
- Approve button (green)
- Reject button (red)
- Notes field for manager comments
- Status badges

### Page 5: Payroll Dashboard
**Purpose:** Handle salary advances and view monthly payroll

**API Calls:**
```typescript
// Advance/Deduction Logging
POST /payroll/transaction
{
  branchId,
  staffId,
  transactionType: 'advance' | 'deduction',
  amount,
  reason,
  date
}

// Monthly Payroll Report
GET /payroll/monthly?month=1&year=2024&branchId=xxx
- Returns: {
    month, year,
    records: [
      {
        staffId, name, position,
        baseSalary, allowances, deductions,
        leavesDeducted, advances,
        netSalary
      }
    ]
  }
```

**UI Components:**
- Transaction form (Staff select, Type dropdown, Amount, Reason)
- Monthly payroll table:
  - Staff Name | Position | Base Salary | Advances | Deductions | Leaves | Net Salary
- Month/Year selector
- Export payroll button (optional)
- Totals row (sum of columns)

## Admin: Creating a Manager

### Flow

1. **Admin navigates to:** Admin Dashboard → Staff Management
2. **Admin clicks:** "Add Manager" button
3. **Form fields:**
   - Full Name (required)
   - Email (required)
   - Phone
   - Position: Select "Manager"
   - Manager Scope: Radio (Restaurant / Branch)
   - Branch: Dropdown (if Branch scope selected)
   - Permissions: Multi-select checkboxes
4. **Submit:** Creates User record with role='manager'
5. **Returns:** Temporary password to share with manager

### Manager Registration Payload

```typescript
POST /staff
{
  name: "John Manager",
  email: "john@restaurant.com",
  phone: "+92 300 1234567",
  position: "manager",
  restaurantId: "auth.restaurantId",
  branchId: "selected-branch-id",
  managerScope: "branch",  // or "restaurant"
  permissions: [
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
```

## Backend Implementation Details

### Key Files

1. **server/src/models/User.ts**
   - Fields: `managerScope`, `permissions`, `branchId`, `role`

2. **server/src/utils/security.ts** - `enforceBranchScope()`
   - Enforces branch-scoped managers to not see other branches
   - Returns: `{ restaurantId, branchId }`

3. **server/src/utils/responseFilter.ts**
   - `filterStaffResponse()` - Single record
   - `filterStaffResponseArray()` - Multiple records
   - Hides: salary, CNIC, DOB based on permissions

4. **server/src/modules/staff/staff.controller.ts**
   - `createStaff()` - Detects position='manager', creates User instead
   - `getStaff()` - Combines StaffProfiles and User.managers
   - `getStaffById()` - Applies permission filtering

5. **server/src/middleware/permission.middleware.ts** - `checkPermission()`
   - Validates user has required permission
   - Bypasses for admin

### Endpoint Guards

All manager endpoints use:

```typescript
router.use(authMiddleware);  // Require authentication
router.use(checkPermission('resource.action'));  // Require permission
```

## Testing Checklist

### Login & Access
- [ ] Admin can login and see dashboard
- [ ] Manager (branch) can login and see manager portal
- [ ] Manager (restaurant) can login and see manager portal
- [ ] Unauthenticated user redirected to login

### Staff Management
- [ ] Admin can create manager with permissions
- [ ] Manager sees staff only from their branch (if branch-scoped)
- [ ] Manager can create staff (if permission granted)
- [ ] Salary hidden without permission
- [ ] Identity data hidden without permission

### Attendance
- [ ] Manager can mark attendance for their branch staff
- [ ] Staff list auto-filtered by branch
- [ ] Check-in/Check-out times recorded
- [ ] Manual entry available

### Shifts
- [ ] Manager can create shifts for their branch
- [ ] Can assign staff to shifts
- [ ] Shifts show up in calendar/grid view

### Leaves
- [ ] Manager sees leave requests only from their branch
- [ ] Can approve/reject requests
- [ ] Notes saved with approval

### Payroll
- [ ] Manager can log advances/deductions
- [ ] Can view monthly payroll for branch
- [ ] Calculation includes all transactions

## Error Handling

### Common Errors

1. **403 Forbidden - Insufficient Permissions**
   ```
   Missing permission: staff.create
   ```

2. **403 Forbidden - Branch Scope Violation**
   ```
   Branch-scoped manager attempted to access different branch
   ```

3. **400 Bad Request - Missing Required Fields**
   ```
   Branch context is required to create staff
   ```

4. **401 Unauthorized - Invalid Manager**
   ```
   Invalid or expired authentication token
   ```

## Security Considerations

### Enforced at Server Level

1. **Branch Enforcement** - `enforceBranchScope()` middleware
   - Branch-scoped managers CANNOT override their branch
   - Ignores header-based branchId selection for branch managers

2. **Permission Checks** - `checkPermission()` middleware
   - Every endpoint validates permissions
   - Admin bypasses permission checks

3. **Response Filtering** - `filterStaffResponse()` utility
   - Sensitive fields removed from responses
   - Applied to all staff-related endpoints

4. **Audit Logging** - AuditLogModel
   - All manager actions logged
   - Tracks: action, performedBy, resourceType, details

### Never Trust Frontend

- branchId always verified on server
- permissions never sent to frontend
- scope always checked from User model

## Deployment Notes

### Environment Variables
```
FRONTEND_URL=https://restaurant.com
ADMIN_URL=https://admin.restaurant.com
```

### Database Indexes
```javascript
// Recommended indexes
db.users.createIndex({ role: 1, restaurantId: 1, branchId: 1 });
db.staffprofiles.createIndex({ restaurantId: 1, branchId: 1 });
db.attendance.createIndex({ branchId: 1, date: 1 });
db.shifts.createIndex({ branchId: 1 });
db.leaves.createIndex({ branchId: 1, status: 1 });
```

### Performance Optimization
- Pagination: default 20, max 100 per request
- Use indexes for branch/staff queries
- Cache frequently accessed data (shifts, staff)
- Implement rate limiting for bulk operations

## Future Enhancements

1. **Real-time Updates** - WebSocket notifications for leave requests
2. **Mobile App** - Manager app for quick approvals
3. **Advance Loan System** - Structured loan management
4. **Performance Reviews** - Staff ratings and feedback
5. **Shift Swaps** - Staff can request shift exchanges
6. **Bulk Operations** - Import/export staff, bulk attendance
7. **Reports** - Custom reports builder for managers

## Support & Troubleshooting

### Issue: Manager can't see branch selector
**Solution:** Check `managerScope` - branch managers see only their branch

### Issue: Staff salary not visible
**Solution:** Check if manager has `staff.view.payroll` permission

### Issue: Manager getting 403 error
**Solution:** Verify manager has required permission via admin panel

### Issue: Attendance not saving
**Solution:** Ensure `branchId` is in request payload and matches manager's branch
