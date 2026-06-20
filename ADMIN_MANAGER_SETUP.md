# Admin Guide - Manager Setup & Configuration

## 👨‍💼 Creating Your First Manager

### Step 1: Navigate to Staff Management
1. Login as admin
2. Go to: Admin Dashboard → Staff Management
3. Click **"Add Manager"** button (blue button in top right)

### Step 2: Fill Manager Form

#### Basic Information
- **Full Name:** Legal name (required)
  - Example: "Ali Ahmed Khan"
- **Email:** Work email (required)
  - Example: "ali.khan@restaurant.com"
  - Used for login & notifications
- **Phone:** Mobile number
  - Example: "+92 300 1234567"

#### Manager Scope (Required)
Choose ONE:

**Option A: Branch Manager** (Recommended for branch control)
- Can only manage ONE branch
- Cannot see other branches
- Perfect for branch-level operations
- Select specific branch below

**Option B: Restaurant Manager** (For restaurant-wide oversight)
- Can see ALL branches
- Can select any branch when working
- Use for restaurant operations manager
- No branch selection needed

#### Manager Permissions
Check the permissions this manager should have:

**Staff Permissions:**
- ✅ `staff.create` - Can create new staff members
- ✅ `staff.view` - Can view staff list and details
- ✅ `staff.manage` - Can edit and delete staff
- ✅ `staff.view.payroll` - Can see salary information
- ✅ `staff.view.identity` - Can see identity docs (CNIC, DOB)

**Shift Permissions:**
- ✅ `shift.create` - Can create work shifts
- ✅ `shift.view` - Can view shift schedules
- ✅ `shift.assign` - Can assign staff to shifts

**Recommended Combinations:**

| Role | Permissions |
|------|-------------|
| **Branch Manager** | staff.create, staff.view, staff.manage, staff.view.payroll, shift.create, shift.view, shift.assign |
| **Area Manager** | staff.view, staff.view.payroll, shift.view |
| **HR Manager** | staff.create, staff.view, staff.manage, staff.view.identity, staff.view.payroll |
| **Operations Manager** | shift.create, shift.view, shift.assign, staff.view |

#### Assign to Branch (Branch Manager Only)
If "Branch Manager" selected:
- Dropdown appears with available branches
- Select ONE branch only
- Manager locked to this branch
- Can be changed by admin later

### Step 3: Submit
1. Click **"CREATE MANAGER"** button
2. Modal shows temporary password
3. Copy password (shown only once!)
4. Click **"COPY TO CLIPBOARD"** or manually note it

### Step 4: Provide Credentials
Send manager via secure channel:
```
Email: manager@restaurant.com
Temporary Password: aB1cD2eF3g
Link: https://admin.restaurant.com/login

⚠️ They MUST change password on first login
```

---

## 🔧 Managing Existing Managers

### View All Managers
**Path:** Staff Management → Staff List (shows both staff and managers)

Managers appear with:
- Purple **"Manager"** badge
- Manager scope indicator (Branch/Restaurant)
- Green active status dot

### Edit Manager

**Current Limitation:** Cannot edit existing manager directly

**Solution:**
1. Delete old manager account
2. Create new manager account with updated details
3. Note: This removes audit history for that manager

### Delete Manager

**Path:** Staff List → Hover over manager card → Click delete button

**Warning:**
- Removes manager access
- Audit logs preserved
- Cannot be undone
- Verify before confirming

### Reset Manager Password

**If manager forgot password:**

1. Manager clicks "Forgot Password" on login
2. Email sent to manager's email
3. Manager follows link to reset
4. Manager creates new password

**If email not working:**

1. Delete manager account
2. Create new manager with same email
3. Provide new temporary password
4. Manager can set password after login

---

## 📊 Manager Hierarchy Example

```
Restaurant (1)
├── Admin User (All access)
│
├── Regional Manager (Branch: All)
│   ├── Area Manager 1 (Branch: North)
│   │   └── Branch Manager (Branch: North - Downtown)
│   │   └── Branch Manager (Branch: North - Airport)
│   │
│   └── Area Manager 2 (Branch: South)
│       └── Branch Manager (Branch: South - Harbor)
│       └── Branch Manager (Branch: South - Mall)
│
└── HR Manager (Restaurant scope)
    └── Can manage all staff across branches
```

---

## 🔐 Permission Model

### How Permissions Work

**Admin:** 
- All permissions automatically granted
- Cannot be modified

**Manager:**
- Only permissions admin explicitly grants
- Cannot grant themselves new permissions
- Permissions enforced on every API call

**Staff:**
- No permissions (cannot access manager functions)

### Permission Hierarchy

```
┌─────────────────────────────────┐
│      Request for Action         │
│  (e.g., Create Staff)           │
└────────────────┬────────────────┘
                 │
       ┌─────────▼──────────┐
       │ Is user admin?     │
       └─────────┬──────────┘
                 │
        ┌────────▼─────────┐
        │ Grant access     │
        │ (bypass checks)  │
        └──────────────────┘
        
        OR
        
       ┌─────────▼──────────────┐
       │ Is user manager?       │
       └─────────┬──────────────┘
                 │
    ┌────────────▼────────────┐
    │ Check manager.           │
    │ permissions array        │
    └────────────┬─────────────┘
                 │
    ┌────────────▼──────────┐
    │ Permission found?     │
    └────────────┬──────────┘
                 │
        ┌────────▼────────┐
        │ Yes: Grant      │
        │ No: Deny 403    │
        └─────────────────┘
```

---

## 👥 Multi-Level Management

### Create Manager Hierarchy

**Example: Pizza Chain with 3 branches**

```
1. Create Area Manager (Restaurant Scope)
   Email: area.manager@pizza.com
   Permissions: staff.view, shift.view
   Scope: All branches (can see all)

2. Create Branch Manager 1 (Branch Scope)
   Email: manager.downtown@pizza.com
   Permissions: staff.create, staff.manage, shift.create, shift.assign
   Scope: Downtown Branch only

3. Create Branch Manager 2 (Branch Scope)
   Email: manager.uptown@pizza.com
   Permissions: staff.create, staff.manage, shift.create, shift.assign
   Scope: Uptown Branch only

4. Create HR Manager (Restaurant Scope)
   Email: hr.manager@pizza.com
   Permissions: staff.view.payroll, staff.view.identity
   Scope: All branches (HR oversight)
```

---

## 📈 Onboarding Checklist

For each new manager, complete:

- [ ] **Create manager account** in system
- [ ] **Verify email** is correct and works
- [ ] **Choose branch** (for branch managers)
- [ ] **Grant permissions** appropriate to role
- [ ] **Send credentials** via secure channel
- [ ] **Verify login** works (test if possible)
- [ ] **Send quick start guide** (MANAGER_QUICK_START.md)
- [ ] **Schedule training** (optional)
- [ ] **Document manager** in internal records
- [ ] **Set up audit logging** for tracking

---

## 🚨 Common Admin Tasks

### Task: Restrict Manager Temporarily

**Scenario:** Manager on leave, need to restrict access

**Solution:**
1. Delete manager account
2. Create new account with same email when ready
3. Provides clean slate

### Task: Grant Additional Permissions

**Scenario:** Manager needs new permission

**Solution:**
1. Delete existing manager account
2. Create new manager account with all permissions
3. Note: Old audit history lost

### Task: Change Manager's Branch

**Scenario:** Manager transferred to different branch

**Solution:**
1. Delete manager account from old branch
2. Create new manager account for new branch
3. Email same person for continuity

### Task: Audit Manager Actions

**Scenario:** Review what manager did

**Solution:**
1. Database: Check AuditLog collection
2. Filter by: performedBy = manager_id
3. See all actions performed
4. Review: action, timestamp, details

---

## 🔍 Troubleshooting Admin Issues

### Issue: Manager not created
**Solution:**
1. Check all required fields filled
2. Ensure email unique (not already used)
3. Try again or contact support

### Issue: Temporary password not showing
**Solution:**
1. Screen might not display it
2. Check browser console (F12) for password
3. Or delete and recreate manager

### Issue: Manager sees data from wrong branch
**Solution:**
1. Verify manager's assigned branch is correct
2. Check manager created as "Branch Manager" not "Restaurant Manager"
3. Verify branchId in API calls matches manager's branch

### Issue: Manager can't create staff
**Solution:**
1. Check manager has "staff.create" permission
2. Check manager logged in (not expired token)
3. Check no network issues
4. Verify staff branch matches manager's branch

### Issue: Two managers fighting over access
**Solution:**
1. Use branch assignment to separate responsibilities
2. Create branch managers instead of restaurant managers
3. Each manager gets ONE specific branch
4. Prevents overlap and conflicts

---

## 📋 Manager Access Matrix

| Permission | Can Do |
|------------|--------|
| staff.create | Create new staff members |
| staff.view | See staff list and details |
| staff.manage | Edit/delete staff profiles |
| staff.view.payroll | See salary amounts |
| staff.view.identity | See CNIC, DOB, address |
| shift.create | Create shift schedules |
| shift.view | See shift assignments |
| shift.assign | Assign staff to shifts |

---

## 💼 Best Practices for Admin

### Permission Assignment
- ✅ **Principle of Least Privilege:** Only grant needed permissions
- ✅ **Document decisions:** Track why permissions granted
- ✅ **Review monthly:** Check if permissions still valid
- ❌ Don't grant all permissions to everyone
- ❌ Don't mix responsibilities (separate HR from Operations)

### Branch Assignment
- ✅ **Clear boundaries:** Each branch manager owns ONE branch
- ✅ **Restaurant managers:** Use sparingly for oversight only
- ❌ Don't overlap branch assignments
- ❌ Don't create confusion with multiple managers per branch

### Security
- ✅ **Temp passwords:** Use temp password system for new managers
- ✅ **Verify emails:** Test email delivery works
- ✅ **Audit trails:** Check logs monthly for suspicious activity
- ✅ **Restrict access:** Delete accounts when managers leave
- ❌ Don't share passwords
- ❌ Don't keep default credentials

### Communication
- ✅ **Provide guide:** Give MANAGER_QUICK_START.md to new managers
- ✅ **Schedule training:** Help first-time users
- ✅ **Document changes:** Track who created/deleted managers
- ✅ **Support responsiveness:** Help managers quickly
- ❌ Don't assume managers know system
- ❌ Don't delay access issues

---

## 📞 Support & Resources

**For Admins:**
- [MANAGER_PORTAL_GUIDE.md](MANAGER_PORTAL_GUIDE.md) - Full technical guide
- [API_REFERENCE.md](API_REFERENCE.md) - API documentation
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Deployment help

**For Managers:**
- [MANAGER_QUICK_START.md](MANAGER_QUICK_START.md) - Quick reference
- Dashboard tutorials (in system)
- Support email: support@restaurant.com

---

*Last Updated: June 16, 2026*
*Version: 1.0*

**Admin Setup Complete! Managers are ready to use the system. 🎉**
