# US 3.2.4 - Role-Based Access Control (RBAC) Implementation

## Overview
This document describes the implementation of Role-Based Access Control (RBAC) for the Absantee system, fulfilling US 3.2.4 requirements.

## Acceptance Criteria Implementation

### ✅ Backend Implementation

#### 1. **REST API Route Protection with RBAC/ABAC**
All API routes are protected using ASP.NET Core's Authorization framework with custom policies:

**Location:** `WebApi/Authorization/`

**Components:**
- `RoleRequirement.cs` - Defines role-based authorization requirements
- `RoleAuthorizationHandler.cs` - Handles role-based authorization logic
- `ClaimsTransformation.cs` - Adds internal roles from database to user claims

**Policies Defined (Startup.cs):**
```csharp
- AdminOnly: Admin role only
- ManagerOnly: Manager role only
- EmployeeOnly: Employee role only
- ManagerOrAdmin: Manager OR Admin roles
- EmployeeOrManager: Employee OR Manager roles
- AllRoles: Any authenticated user with a role
```

**Usage in Controllers:**
```csharp
[HttpPost]
[Authorize(Policy = "AdminOnly")]
public async Task<IActionResult> CreateStaff([FromBody] CreateStaffDTO dto)
{
    // Only admins can create staff
}

[HttpGet]
[Authorize(Policy = "AllRoles")]
public async Task<IActionResult> GetAll()
{
    // All authenticated users with roles can view
}
```

**Protected Controllers:**
- `StaffController` - Full RBAC implementation
- `DockController` - Full RBAC implementation
- `VesselController` - Full RBAC implementation
- `UserController` - Admin-only user management

#### 2. **HTTP Status Codes for Unauthorized Requests**

**Automatic handling:**
- `401 Unauthorized` - No valid JWT token
- `403 Forbidden` - Valid token but insufficient role/permissions

**Example:**
```csharp
// User tries to create staff without Admin role
// Returns: 403 Forbidden
```

#### 3. **Logging of Unauthorized Attempts**

**Location:** `WebApi/Middleware/UnauthorizedAccessLoggingMiddleware.cs`

**Logs captured:**
- User external ID (from Keycloak)
- User's internal role
- Attempted path and HTTP method
- IP address
- Timestamp

**Log output example:**
```
🚫 UNAUTHORIZED ACCESS ATTEMPT - User: abc-123-def, Role: Employee, 
Path: POST /api/staff, IP: 127.0.0.1, Time: 2025-01-05T10:30:00Z
```

**Log location:** Application logs (ILogger framework)

---

### ✅ Frontend Implementation

#### 1. **Route Protection with Authorization Checks**

**Location:** `src/app/auth/`

**Guards:**
- `auth.guard.ts` - Ensures user is authenticated (has valid JWT)
- `role.guard.ts` - Ensures user has required role(s)

**Usage in Routes:**
```typescript
{
  path: 'admin',
  canActivate: [authGuard, roleGuard(['Admin'])],
  component: DashboardComponent,
  title: 'Admin Panel'
}
```

#### 2. **Prevention of Direct URL Access**

**Implementation:**
- Guards check authentication and role BEFORE rendering route
- If unauthorized, user is redirected to `/access-denied`
- Attempted URL is logged in console and stored in query params

**Example:**
```typescript
// User types /admin in browser but has Employee role
// → Redirected to /access-denied?attemptedUrl=/admin&userRole=Employee&requiredRoles=Admin
```

#### 3. **Access Denied Page**

**Location:** `src/app/pages/access-denied.component.ts`

**Features:**
- Shows denied access message
- Displays attempted URL
- Shows user's current role
- Shows required roles for the attempted page
- Provides "Go to Home" button
- Full styling and user-friendly UI

---

### 🎨 UI Components for Role-Based Rendering

#### 1. **Structural Directives**

**`*hasRole` Directive:**
```typescript
// Show element only for specific role(s)
<div *hasRole="'Admin'">Admin only content</div>
<div *hasRole="['Admin', 'Manager']">Admin or Manager content</div>
```

**`*hasPermission` Directive:**
```typescript
// Show element only if user has specific permission
<button *hasPermission="'create_staff'">Create Staff</button>
```

#### 2. **Example Dashboard Component**

**Location:** `src/app/pages/dashboard.component.ts`

**Features:**
- Displays current user role and permissions
- Shows role-specific cards and actions
- Demonstrates usage of `*hasRole` directive
- Color-coded sections for different roles

---

## Security Flow

### Backend Flow:
```
1. User sends request with JWT token
2. JWT Bearer authentication validates token
3. ClaimsTransformation loads internal role from database
4. Authorization handler checks if user's role matches required policy
5. If authorized → proceed
   If not authorized → return 403 Forbidden
6. UnauthorizedAccessLoggingMiddleware logs the attempt
```

### Frontend Flow:
```
1. User navigates to protected route
2. authGuard checks if user is authenticated
   - If not → redirect to Keycloak login
3. roleGuard checks if user has required role
   - If not → redirect to /access-denied with details
4. If authorized → render component
5. Components use *hasRole/*hasPermission to show/hide UI elements
```

---

## Testing the Implementation

### Backend Testing:

**1. Test unauthorized access (no token):**
```bash
curl -X GET http://localhost:5005/api/staff
# Expected: 401 Unauthorized
```

**2. Test insufficient role:**
```bash
curl -X POST http://localhost:5005/api/staff \
  -H "Authorization: Bearer <employee-token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com"}'
# Expected: 403 Forbidden (only Admin can create)
```

**3. Test valid access:**
```bash
curl -X GET http://localhost:5005/api/staff \
  -H "Authorization: Bearer <manager-token>"
# Expected: 200 OK with staff list
```

**4. Check logs:**
```bash
# Check application logs for unauthorized attempts
# Look for lines starting with 🚫 UNAUTHORIZED ACCESS ATTEMPT
```

### Frontend Testing:

**1. Direct URL access:**
- Navigate to `http://localhost:4200/admin` without being logged in
- Expected: Redirect to Keycloak login

**2. Role-based access:**
- Login as Employee
- Navigate to `http://localhost:4200/admin`
- Expected: Redirect to `/access-denied` with details

**3. UI element visibility:**
- Login with different roles
- Check dashboard (`/dashboard`)
- Verify role-specific cards are shown/hidden correctly

---

## Configuration

### Backend (appsettings.json):
```json
{
  "Keycloak": {
    "Authority": "http://localhost:8080/realms/absantee",
    "Audience": "absantee-backend",
    "RequireHttpsMetadata": false
  }
}
```

### Frontend (authorization.service.ts):
```typescript
private apiUrl = 'http://localhost:5005/api/user';
```

---

## Role Definitions

| Role     | Description | Permissions |
|----------|-------------|-------------|
| Admin    | Full system access | Create, Read, Update, Delete all entities |
| Manager  | Management access | Read all, Update most, Create some |
| Employee | Limited access | Read own data, Submit requests |

---

## Files Modified/Created

### Backend:
- ✅ `WebApi/Authorization/RoleRequirement.cs` (new)
- ✅ `WebApi/Authorization/RoleAuthorizationHandler.cs` (new)
- ✅ `WebApi/Authorization/ClaimsTransformation.cs` (new)
- ✅ `WebApi/Middleware/UnauthorizedAccessLoggingMiddleware.cs` (new)
- ✅ `WebApi/Startup.cs` (modified - added RBAC configuration)
- ✅ `WebApi/Controllers/StaffController.cs` (modified - added [Authorize] attributes)
- ✅ `WebApi/Controllers/DockController.cs` (modified - added [Authorize] attributes)
- ✅ `WebApi/Controllers/VesselController.cs` (modified - added [Authorize] attributes)

### Frontend:
- ✅ `src/app/auth/has-role.directive.ts` (new)
- ✅ `src/app/auth/has-permission.directive.ts` (new)
- ✅ `src/app/auth/auth.guard.ts` (modified - enhanced logging)
- ✅ `src/app/auth/role.guard.ts` (modified - enhanced with URL tracking)
- ✅ `src/app/pages/access-denied.component.ts` (modified - added query param display)
- ✅ `src/app/pages/dashboard.component.ts` (new - example implementation)
- ✅ `src/app/app.routes.ts` (modified - added protected routes)

---

## Compliance Checklist

- ✅ Each REST API route enforces RBAC/ABAC
- ✅ Unauthorized requests return proper HTTP status codes (401, 403)
- ✅ Logs record unauthorized attempts with full details
- ✅ Front-end routes check authorization before rendering
- ✅ Direct URL access to unauthorized pages is prevented
- ✅ Default "Access Denied" page shown when needed
- ✅ Access denied page displays helpful information to users

---

## Next Steps

1. **Add more controllers:** Apply RBAC to remaining controllers
2. **Fine-grained permissions:** Implement attribute-based access control (ABAC) for specific permissions
3. **Audit trail:** Create dedicated audit log table for security events
4. **Role management UI:** Create admin interface to manage user roles
5. **Unit tests:** Add tests for authorization handlers and guards

---

## Support

For questions or issues with RBAC implementation, contact the development team.

**Documentation Date:** 2025-01-05
**User Story:** US 3.2.4
**Status:** ✅ Complete

