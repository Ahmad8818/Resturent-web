# Staff Management Flow - Complete Guide

## 📋 Overview

The staff management system now supports creating staff through the admin UI with automatic field generation and flexible schema validation. The flow ensures proper branch isolation for multi-tenant operations.

## 🔄 Complete Flow Breakdown

### 1. Admin UI Form (Frontend)
**File:** `admin/src/pages/StaffManagementView.tsx`

**Form Fields Sent to Backend:**
```json
{
  "name": "string (required)",
  "email": "string (required, email format)",
  "phone": "string (optional)",
  "position": "string (waiter|chef|kitchen|delivery|cashier|manager|cleaner|security)",
  "salary": "number (optional)",
  "joiningDate": "ISO date string (optional, defaults to today)",
  "employmentType": "full_time|part_time|contract|probation",
  "address": "string (optional)",
  "emergencyContact": {
    "name": "string",
    "relationship": "string",
    "phone": "string"
  },
  "branchId": "ObjectId (sent via x-branch-id header automatically)"
}
```

**Form Handler:** `handleCreateStaff()`
- Collects form data using FormData API
- Parses nested emergencyContact fields
- Converts salary to number
- Includes branchId from context (selectedBranchId)
- Sends via `useCreateStaff()` mutation

**API Interceptor:** `admin/src/config/api.ts`
- Automatically adds `x-branch-id` header from form field or context
- Automatically adds `x-restaurant-id` header from user data
- Header values sent with every POST/PATCH/DELETE request

---

### 2. Backend API Routes
**File:** `server/src/modules/staff/staff.routes.ts`

**Endpoints:**
- `POST /staff` - Create staff (requires auth + staff.create permission)
- `GET /staff` - List staff (requires auth + staff.view permission)
- `GET /staff/:id` - Get single staff (requires auth + staff.view permission)
- `PATCH /staff/:id` - Update staff (requires auth + staff.update permission)

**Middleware Chain:**
```
Request → AuthMiddleware → CheckPermission → ValidateReq → Controller
```

---

### 3. Validation Schema
**File:** `server/src/modules/staff/staff.schema.ts`

**Schema Flexibility:**
- `userId`: Optional (auto-lookup from email, or skip if creating staff-only profile)
- `staffType`: Optional (mapped from `position` if not provided)
- `employeeCode`: Optional (auto-generated from name if not provided)
- `name`, `email`, `phone`: Optional but recommended
- `joiningDate`: Accepts string or date, auto-parsed with z.coerce.date()
- `salary`, `address`, `emergencyContact`: All optional

**Auto-Generation Logic:**
```typescript
if (!employeeCode) {
  employeeCode = generateEmployeeCode(name); // e.g., "AHM1234"
}
if (!staffType && position) {
  staffType = position.toLowerCase(); // position → staffType mapping
}
if (!joiningDate) {
  joiningDate = new Date(); // defaults to today
}
```

---

### 4. Controller Handler
**File:** `server/src/modules/staff/staff.controller.ts`

**createStaff Handler:**
```typescript
export const createStaff = async (req: Request, res: Response) => {
  const createdBy = req.user!._id;
  const restaurantId = req.scope!.restaurantId; // From x-restaurant-id header
  const branchId = req.scope!.branchId;          // From x-branch-id header
  
  // Validates branch context is present
  if (!branchId) {
    throw new AppError('Branch context required', 400);
  }

  // Combines request body with scope information
  const staffData = {
    ...req.body,
    restaurantId,
    branchId
  };

  // Calls service to create profile
  const staff = await staffService.createStaffProfile(staffData, createdBy);

  // Creates audit log entry
  await AuditLogModel.create({
    action: 'STAFF_CREATED',
    performedBy: req.user!._id,
    branch: branchId,
    resourceType: 'STAFF',
    resourceId: staff._id
  });

  return { status: 201, data: staff };
};
```

---

### 5. Service Layer
**File:** `server/src/modules/staff/staff.service.ts`

**createStaffProfile Method:**
```typescript
public async createStaffProfile(data: Partial<IStaffProfile>, createdBy: string) {
  // 1. Auto-generate employeeCode
  const employeeCode = data.employeeCode || generateEmployeeCode(data.name || 'STAFF');

  // 2. Map position to staffType if needed
  const staffType = data.staffType || (data.position?.toLowerCase() as any || 'other');

  // 3. Default joiningDate to today
  const joiningDate = data.joiningDate || new Date();

  // 4. Validate uniqueness within restaurant
  const codeExists = await StaffProfileModel.findOne({
    employeeCode,
    restaurantId: data.restaurantId
  });
  if (codeExists) throw new AppError('Employee code already exists', 400);

  // 5. Create staff profile
  const staffData = { ...data, employeeCode, staffType, joiningDate, createdBy };
  const profile = await StaffProfileModel.create(staffData);

  // 6. If userId provided, link to User document
  if (data.userId) {
    await UserModel.findByIdAndUpdate(data.userId, { 
      staffProfileId: profile._id,
      ...(data.roleId && { roleRef: data.roleId }),
      ...(data.status === 'suspended' && { status: 'Suspended' })
    });
  }

  return profile;
}
```

---

### 6. Database Models

**Staff Profile Model** (`server/src/modules/staff/staff.model.ts`):
```typescript
interface IStaffProfile {
  _id: ObjectId;
  userId?: ObjectId;                    // Optional reference to User
  restaurantId: ObjectId;               // Required - tenant isolation
  branchId: ObjectId;                   // Required - branch isolation
  staffType: enum;                      // 'waiter'|'chef'|'kitchen'|etc
  position?: string;                    // Display name for position
  employeeCode: string;                 // Unique per restaurant
  joiningDate: Date;
  status: 'active'|'on_leave'|...;
  salary?: number;
  address?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  documents: IStaffDocument[];          // CNIC, licenses, certificates
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
```

**Indexes** (for query performance):
- `{ restaurantId: 1, branchId: 1 }`
- `{ restaurantId: 1, branchId: 1, employeeCode: 1 }`
- `{ restaurantId: 1, status: 1 }`

---

## 🧪 Testing Workflow

### Manual Testing Steps

1. **Login to Admin UI**
   - Navigate to Staff Management
   - Admin should see "Manager Management"
   - Manager should see "Staff Management"

2. **Create Staff**
   - Fill form: name, email, phone, position, salary (optional), joining date (optional)
   - Add emergency contact (optional)
   - Click "Create Staff"
   - Should see success toast
   - Staff should appear in list immediately

3. **Verify Branch Isolation**
   - Create staff in Branch A
   - Switch to Branch B (via dropdown)
   - Staff list should update - only Branch B staff visible
   - Switch back to Branch A - original staff visible again

4. **Verify Data**
   - Check MongoDB: `db.staffprofiles.find({})`
   - Confirm `restaurantId` and `branchId` match scope
   - Confirm `employeeCode` auto-generated
   - Confirm `staffType` mapped from position

### Automated Test Script

Run test script:
```bash
cd server
npx ts-node scratch/test_staff_creation.ts
```

Expected output:
```
✅ Created: Ahmed Ali (waiter)
   - employeeCode: WAI1234 (auto-generated)
   - staffType: waiter (mapped from position)

✅ Created: Fatima Khan (chef)
   - emergencyContact: Muhammad Khan (Brother) +92...
   - salary: 50000
```

---

## 📊 Data Seeding

Populate test data with multiple branches and staff:

```bash
cd server
node seed_staff_data.js
```

Creates:
- 1 Test Restaurant
- 3 Branches (A, B, C)
- 5 Staff per branch (25 total)
- Unique employee codes per branch
- Ready for branch isolation testing

---

## 🔐 Multi-Tenant Isolation

**Key Components:**

1. **Header-Based Tenant Context:**
   - `x-restaurant-id`: Restaurant scope (global)
   - `x-branch-id`: Branch scope (optional, filters results)

2. **Role-Based Access:**
   - Admin: Can see all branches (no branchId filter)
   - Manager: Locked to their branch (always filtered)
   - Staff: Locked to their branch (always filtered)

3. **Query Filtering:**
   ```typescript
   // All staff queries include restaurantId
   const filter = { restaurantId: req.scope.restaurantId };
   
   // Manager/Staff queries also include branchId
   if (req.scope.branchId && req.scope.branchId !== 'all') {
     filter.branchId = req.scope.branchId;
   }
   ```

---

## 🚨 Error Handling

**Validation Errors:**
```json
{
  "message": "Validation error",
  "errors": {
    "email": "Valid email required"
  }
}
```

**Business Logic Errors:**
```json
{
  "message": "Employee code already exists"
}
```

**Auth Errors:**
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

---

## 📝 Summary

| Component | Status | Notes |
|-----------|--------|-------|
| Schema (flexible validation) | ✅ Complete | All fields optional except restaurantId/branchId |
| Service (auto-generation) | ✅ Complete | Generates employeeCode from name |
| Controller (branch isolation) | ✅ Complete | Uses x-branch-id/x-restaurant-id headers |
| Admin UI (form updates) | ✅ Complete | Sends position instead of staffType |
| API Interceptor | ✅ Complete | Auto-injects branch/restaurant headers |
| Testing | ✅ Ready | Test scripts and seeding available |
| Documentation | ✅ Complete | This guide covers full flow |

---

## 🔗 Key Files Reference

- **Frontend Form:** `admin/src/pages/StaffManagementView.tsx`
- **Frontend Service:** `admin/src/services/staffService.ts`
- **Frontend Hooks:** `admin/src/hooks/staff/index.ts`
- **Backend Routes:** `server/src/modules/staff/staff.routes.ts`
- **Backend Schema:** `server/src/modules/staff/staff.schema.ts`
- **Backend Controller:** `server/src/modules/staff/staff.controller.ts`
- **Backend Service:** `server/src/modules/staff/staff.service.ts`
- **Backend Model:** `server/src/modules/staff/staff.model.ts`
- **Test Scripts:** `server/scratch/test_staff_creation.ts` & `server/seed_staff_data.js`
