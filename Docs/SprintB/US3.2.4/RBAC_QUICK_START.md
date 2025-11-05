# US 3.2.4 - RBAC Quick Start Guide

## 🎯 What Was Implemented

Role-Based Access Control (RBAC) has been fully implemented for the Absantee system, covering:

### Backend (C# / ASP.NET Core):
- ✅ Authorization policies for Admin, Manager, and Employee roles
- ✅ Custom authorization handlers with role checking
- ✅ Claims transformation to load internal roles from database
- ✅ Unauthorized access logging middleware
- ✅ Protected API endpoints with `[Authorize]` attributes
- ✅ Proper HTTP status codes (401/403) for unauthorized requests

### Frontend (Angular):
- ✅ Route guards for authentication and role checking
- ✅ Structural directives (`*hasRole`, `*hasPermission`) for conditional UI rendering
- ✅ Enhanced Access Denied page with detailed information
- ✅ Example dashboard demonstrating RBAC usage
- ✅ Prevention of direct URL access to unauthorized pages
- ✅ Logging of unauthorized access attempts

---

## 🚀 How to Use RBAC in Your Code

### Backend - Protecting API Endpoints

#### Option 1: Use Pre-defined Policies (Recommended)
```csharp
[HttpPost]
[Authorize(Policy = "AdminOnly")]  // Only Admin can access
public async Task<IActionResult> CreateResource([FromBody] CreateDTO dto)
{
    // Your code here
}

[HttpGet]
[Authorize(Policy = "ManagerOrAdmin")]  // Manager OR Admin
public async Task<IActionResult> GetSensitiveData()
{
    // Your code here
}

[HttpGet]
[Authorize(Policy = "AllRoles")]  // Any authenticated user with a role
public async Task<IActionResult> GetPublicData()
{
    // Your code here
}
```

#### Available Policies:
- `AdminOnly` - Admin role only
- `ManagerOnly` - Manager role only
- `EmployeeOnly` - Employee role only
- `ManagerOrAdmin` - Manager OR Admin
- `EmployeeOrManager` - Employee OR Manager
- `AllRoles` - Any authenticated user with a role

#### Option 2: Use Traditional Role-based Authorization
```csharp
[Authorize(Roles = "Admin")]  // Simple role check
[Authorize(Roles = "Admin,Manager")]  // Multiple roles (OR logic)
```

#### Controller-Level Authorization
```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]  // All endpoints require authentication
public class MyController : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]  // Override for specific endpoint
    public async Task<IActionResult> PublicEndpoint()
    {
        // No authentication required
    }

    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> AdminEndpoint()
    {
        // Admin only
    }
}
```

---

### Frontend - Protecting Routes

#### Protect Routes in `app.routes.ts`:
```typescript
import { authGuard } from './auth/auth.guard';
import { roleGuard } from './auth/role.guard';

export const routes: Routes = [
  // Require authentication only
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard]
  },

  // Require authentication + specific role
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [authGuard, roleGuard(['Admin'])]
  },

  // Multiple roles allowed
  {
    path: 'management',
    component: ManagementComponent,
    canActivate: [authGuard, roleGuard(['Admin', 'Manager'])]
  }
];
```

---

### Frontend - Conditional UI Rendering

#### Use `*hasRole` Directive:
```typescript
import { HasRoleDirective } from './auth/has-role.directive';

@Component({
  // ...
  imports: [CommonModule, HasRoleDirective]
})
export class MyComponent {
  // ...
}
```

```html
<!-- Show only for Admin -->
<button *hasRole="'Admin'">Delete User</button>

<!-- Show for Admin OR Manager -->
<div *hasRole="['Admin', 'Manager']">
  <h3>Management Tools</h3>
  <button>Approve Request</button>
</div>

<!-- Show for Employee -->
<div *hasRole="'Employee'">
  <p>Employee self-service area</p>
</div>
```

#### Use `*hasPermission` Directive:
```typescript
import { HasPermissionDirective } from './auth/has-permission.directive';

@Component({
  // ...
  imports: [CommonModule, HasPermissionDirective]
})
```

```html
<button *hasPermission="'create_staff'">Create Staff</button>
<div *hasPermission="'view_reports'">Reports Section</div>
```

#### Check Roles Programmatically:
```typescript
import { AuthorizationService } from './auth/authorization.service';

export class MyComponent {
  constructor(private authzService: AuthorizationService) {}

  someMethod() {
    // Check if user has specific role
    if (this.authzService.hasRole('Admin')) {
      // Do admin stuff
    }

    // Check if user has any of multiple roles
    if (this.authzService.hasAnyRole(['Admin', 'Manager'])) {
      // Do manager/admin stuff
    }

    // Check permissions
    if (this.authzService.hasPermission('create_staff')) {
      // Can create staff
    }

    // Get current user role
    const userRole = this.authzService.getUserRole();
    console.log('Current role:', userRole?.role);
  }
}
```

---

## 📋 Testing Your Implementation

### 1. Test Backend Authorization

#### Test with Postman or curl:

**Unauthorized request (no token):**
```bash
curl -X GET http://localhost:5005/api/staff
# Expected: 401 Unauthorized
```

**Insufficient role (Employee trying to create staff):**
```bash
curl -X POST http://localhost:5005/api/staff \
  -H "Authorization: Bearer YOUR_EMPLOYEE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com"}'
# Expected: 403 Forbidden
```

**Valid request (Admin creating staff):**
```bash
curl -X POST http://localhost:5005/api/staff \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com"}'
# Expected: 201 Created
```

### 2. Test Frontend Authorization

#### Test Direct URL Access:
1. Open browser in incognito mode
2. Navigate to `http://localhost:4200/admin`
3. **Expected:** Redirect to Keycloak login

#### Test Role-Based Access:
1. Login as Employee
2. Navigate to `http://localhost:4200/admin`
3. **Expected:** Redirect to `/access-denied` with details

#### Test UI Element Visibility:
1. Login with different roles
2. Navigate to `/dashboard`
3. **Expected:** Different cards visible based on role

### 3. Check Logs

**Backend logs (console):**
```
🚫 UNAUTHORIZED ACCESS ATTEMPT - User: abc-123, Role: Employee, Path: POST /api/staff
```

**Frontend logs (browser console):**
```
🚫 User role 'Employee' not allowed for: /admin - Required roles: Admin
```

---

## 🔧 Adding RBAC to New Controllers

### Step-by-step:

1. **Add `[Authorize]` attribute to controller:**
```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]  // All endpoints require authentication
public class NewController : ControllerBase
```

2. **Add role-based policies to endpoints:**
```csharp
[HttpPost]
[Authorize(Policy = "AdminOnly")]
public async Task<IActionResult> Create([FromBody] CreateDTO dto)
{
    // Only admins can create
}

[HttpGet]
[Authorize(Policy = "AllRoles")]
public async Task<IActionResult> GetAll()
{
    // All authenticated users can view
}
```

3. **Add logging:**
```csharp
private readonly ILogger<NewController> _logger;

public NewController(ILogger<NewController> logger)
{
    _logger = logger;
}

[HttpPost]
[Authorize(Policy = "AdminOnly")]
public async Task<IActionResult> Create([FromBody] CreateDTO dto)
{
    _logger.LogInformation("Creating new resource");
    // Your code
}
```

---

## 🎨 Example: Complete Component with RBAC

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HasRoleDirective } from '../auth/has-role.directive';
import { AuthorizationService } from '../auth/authorization.service';

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [CommonModule, HasRoleDirective],
  template: `
    <div class="container">
      <h1>Staff Management</h1>
      
      <!-- Admin-only section -->
      <div *hasRole="'Admin'" class="admin-section">
        <h2>Admin Controls</h2>
        <button (click)="createStaff()">Create New Staff</button>
        <button (click)="deleteStaff()">Delete Staff</button>
      </div>

      <!-- Manager and Admin section -->
      <div *hasRole="['Admin', 'Manager']" class="manager-section">
        <h2>Management Tools</h2>
        <button (click)="updateStaff()">Update Staff</button>
        <button (click)="viewReports()">View Reports</button>
      </div>

      <!-- Everyone can view -->
      <div class="staff-list">
        <h2>Staff List</h2>
        <p>Current role: {{ currentRole }}</p>
        <!-- Staff list here -->
      </div>
    </div>
  `
})
export class StaffManagementComponent implements OnInit {
  currentRole?: string;

  constructor(private authzService: AuthorizationService) {}

  ngOnInit() {
    const userRole = this.authzService.getUserRole();
    this.currentRole = userRole?.role;
  }

  createStaff() {
    if (this.authzService.hasRole('Admin')) {
      // Create staff logic
    }
  }

  updateStaff() {
    if (this.authzService.hasAnyRole(['Admin', 'Manager'])) {
      // Update staff logic
    }
  }

  deleteStaff() {
    if (this.authzService.hasRole('Admin')) {
      // Delete staff logic
    }
  }

  viewReports() {
    // View reports logic
  }
}
```

---

## 📊 Role Permission Matrix

| Action | Admin | Manager | Employee |
|--------|-------|---------|----------|
| Create Staff | ✅ | ❌ | ❌ |
| Update Staff | ✅ | ✅ | ❌ |
| Delete Staff | ✅ | ❌ | ❌ |
| View Staff | ✅ | ✅ | ✅ |
| Create Vessel | ✅ | ✅ | ❌ |
| Update Vessel | ✅ | ✅ | ❌ |
| View Vessels | ✅ | ✅ | ✅ |
| Create Dock | ✅ | ❌ | ❌ |
| View Docks | ✅ | ✅ | ✅ |

---

## 🔍 Troubleshooting

### Issue: Getting 401 Unauthorized
- Check if JWT token is valid
- Verify Keycloak is running
- Check token expiration

### Issue: Getting 403 Forbidden
- Check user's assigned role in database
- Verify role is active
- Check endpoint's required policy/role

### Issue: Frontend route not protecting
- Verify guards are added to route
- Check guard order: `[authGuard, roleGuard(...)]`
- Check role guard parameter syntax

### Issue: UI elements not hiding
- Verify directive is imported in component
- Check role name matches exactly (case-sensitive)
- Ensure user role is loaded (check `userRole$` observable)

---

## 📚 Additional Resources

- **Full Documentation:** `Docs/US_3.2.4_RBAC_Implementation.md`
- **Authorization Service:** `Absantee.Frontend/src/app/auth/authorization.service.ts`
- **Example Dashboard:** `Absantee.Frontend/src/app/pages/dashboard.component.ts`
- **Backend Authorization:** `WebApi/Authorization/`

---

## ✅ Quick Checklist for New Features

When adding a new protected feature:

**Backend:**
- [ ] Add `[Authorize]` attribute to controller/endpoint
- [ ] Choose appropriate policy (`AdminOnly`, `ManagerOrAdmin`, etc.)
- [ ] Add logging with `ILogger`
- [ ] Test with different roles

**Frontend:**
- [ ] Add route guards if creating new route
- [ ] Use `*hasRole` directive for conditional UI
- [ ] Handle 403 responses appropriately
- [ ] Test direct URL access

---

**Implementation Date:** 2025-01-05  
**Status:** ✅ Complete and Ready to Use

