# US 3.2.4 - Restrict Access Based on User Role

================================================================================================================

# 1. Requirements

US 3.2.4 - As a System User, I want the system to restrict access to actions and features based on my role, so that I cannot perform unauthorized operations.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* "User authorization is managed internally by the system according to their profile and assigned permissions, enforcing role-based access control across all modules."
* "Each REST API route must enforce role-based access control (RBAC) and/or attribute-based access control (ABAC) as needed to enforce the applicable business rules."
* "Unauthorized requests must return proper HTTP status codes (e.g., 403 Forbidden)."
* "Front-end routes must check for the user's authorization before rendering pages."
* "Direct URL access to unauthorized pages must be prevented."

**From the client clarifications:**

> **Question:** Should the system log all unauthorized access attempts?
> **Answer:** Yes, all unauthorized attempts must be logged on the back-end side for security audit purposes. The logs must record the user identity, attempted action, timestamp, and reason for denial.

> **Question:** What roles are supported by the system?
> **Answer:** The system supports the following roles: Admin, Manager, Employee, Viewer, and HR. Each role has specific permissions that determine what actions they can perform.

> **Question:** Should the frontend show disabled menu items for unauthorized features, or hide them completely?
> **Answer:** Menu items should be hidden completely if the user doesn't have the required role. This provides a cleaner user experience and doesn't expose features the user cannot access.

> **Question:** What should happen when a user tries to access a protected route directly via URL?
> **Answer:** If the user is not authenticated, they should be redirected to the IAM login. If authenticated but not authorized, they should see an "Access Denied" page with a clear message explaining why access was denied.

### 1.2 Acceptance Criteria

**On the back-end side:**
* **AC1:** Each REST API route must enforce role-based access control (RBAC) and/or attribute-based access control (ABAC) as needed to enforce the applicable business rules.
* **AC2:** Unauthorized requests must return proper HTTP status codes (e.g., 403 Forbidden).
* **AC3:** Logs must record unauthorized attempts.

**On the front-end side:**
* **AC4:** Front-end routes must check for the user's authorization before rendering pages.
* **AC5:** Direct URL access to unauthorized pages must be prevented.
* **AC6:** A default "Access Denied" or "Not Authorized" page must be shown when needed.

### 1.3 Dependencies

* **US 3.2.1** - Authenticate using the external IAM provider (authentication must be functional before authorization can be enforced)
* **US 3.2.2** - Synchronize user data from IAM (user role information must be available in the system)
* **US 3.1.3** - Role-based menu system (menus should respect the same authorization rules)

# 2. Analysis

## 2.1 System Sequence Diagram (SSD) - Level 1

![System Sequence Diagram](../../Level1/ProcessesView/US3.2.4/svg/US3.2.4-SSD.svg)

> PUML: `Docs/SprintB/Level1/ProcessesView/US3.2.4/puml/US3.2.4-SSD.puml`

## 2.2 Roles and Permissions Analysis

The system implements the following role hierarchy and permissions:

| Role | Permissions | Typical Actions |
|------|-------------|-----------------|
| **Admin** | All permissions | Create/update/delete users, manage all entities, access all features |
| **Manager** | Manage operations, view reports | Approve notifications, manage vessels, view all data |
| **Employee** | Operational tasks | Create/update vessel visit notifications, manage docks/storage areas |
| **Viewer** | Read-only access | View all data, generate reports |
| **HR** | Manage staff | Create/update/delete staff, manage qualifications and holidays |

## 2.3 Authorization Policies

The backend defines the following authorization policies:

- **AdminOnly**: Requires Admin role
- **AdminManager**: Requires Admin or Manager role
- **AdminManagerEmployee**: Requires Admin, Manager, or Employee role
- **AdminManagerEmployeeViewer**: Requires Admin, Manager, Employee, or Viewer role
- **AdminHR**: Requires Admin or HR role
- **AllRoles**: Requires any valid role (authenticated user)

# 3. Design

## 3.1 Sequence Diagram (Level 3)

![Sequence Diagram - Level 3](../../Level3/ProcessesView/US3.2.4/svg/US3.2.4-SD.svg)

> PUML: `Docs/SprintB/Level3/ProcessesView/US3.2.4/puml/US3.2.4-SD.puml`

## 3.2 Class Diagram (Level 3)

![Class Diagram - Level 3](../../Level3/ImplementationView/US3.2.4/svg/US3.2.4-CD.svg)

> PUML: `Docs/SprintB/Level3/ImplementationView/US3.2.4/puml/US3.2.4-CD.puml`

## 3.3 Design Patterns Applied

### 3.3.1 Guard Pattern (Frontend)
- **authGuard**: Protects routes that require authentication
- **roleGuard**: Protects routes based on user role
- Guards are composed in route configuration for layered security

### 3.3.2 Interceptor Pattern (Frontend)
- **AuthInterceptor**: Automatically attaches JWT token to all HTTP requests
- Ensures all API calls include authentication credentials

### 3.3.3 Policy-Based Authorization (Backend)
- ASP.NET Core Authorization Policies define reusable access rules
- Controllers use `[Authorize(Policy = "PolicyName")]` attributes
- Centralized policy configuration in Program.cs

### 3.3.4 Handler Pattern (Backend)
- **RoleAuthorizationHandler**: Implements custom authorization logic
- Validates user role claims against policy requirements
- Provides detailed logging for security auditing

### 3.3.5 Claims Transformation Pattern (Backend)
- **ClaimsTransformation**: Enriches user claims with internal role data
- Bridges external IAM roles with internal authorization system
- Executed automatically on each authenticated request

# 4. Implementation

## 4.1 Frontend Implementation

### Route Protection
```typescript
// app.routes.ts
{
  path: 'admin/users',
  component: UserManagementComponent,
  canActivate: [authGuard, roleGuard(['Admin'])]
}
```

### Auth Guard
- File: `Absantee.Frontend/src/app/auth/auth.guard.ts`
- Checks if user is authenticated
- Redirects to IAM login if not authenticated
- Logs unauthorized access attempts

### Role Guard
- File: `Absantee.Frontend/src/app/auth/role.guard.ts`
- Validates user role against allowed roles
- Checks if user account is active
- Redirects to access-denied page with context

### Access Denied Component
- File: `Absantee.Frontend/src/app/pages/access-denied.component.ts`
- Displays clear error message to user
- Shows attempted URL and required roles
- Provides navigation back to home

## 4.2 Backend Implementation

### Authorization Policies
- File: `WebApi/Program.cs`
- Defines policies: AdminOnly, AdminManager, AdminManagerEmployee, etc.
- Uses `HasAnyRole()` helper for flexible role checking

### Role Authorization Handler
- File: `WebApi/Authorization/RoleAuthorizationHandler.cs`
- Extracts role claim from user principal
- Validates against requirement roles
- Logs authorization decisions

### Claims Transformation
- File: `WebApi/Authorization/ClaimsTransformation.cs`
- Retrieves internal user role from database
- Adds `internal_role` claim to user principal
- Executed on each authenticated request

### Controller Protection
- Controllers use `[Authorize]` and `[Authorize(Policy = "...")]` attributes
- Example: `[Authorize(Policy = "AdminOnly")]` on UserController.CreateUser
- Unauthorized requests return HTTP 403 Forbidden

## 4.3 Logging

All unauthorized access attempts are logged with:
- User identity (external ID, email)
- Attempted action (HTTP method, route)
- User's actual role
- Required role(s)
- Timestamp
- IP address (from HTTP context)

# 5. Testing

## 5.1 Frontend Tests
- Route guard unit tests: `auth.guard.spec.ts`, `role.guard.spec.ts`
- E2E tests: `cypress/e2e/rbac-auth.cy.ts`
- Tests cover: authentication check, role validation, access denied scenarios

## 5.2 Backend Tests
- Authorization handler tests
- Policy evaluation tests
- Integration tests for protected endpoints
- Tests verify proper HTTP status codes (401, 403)

# 6. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the correct locations, following the C4 model and the "4+1" standard. 

The implementation follows security best practices:
- Defense in depth: Both frontend and backend enforce authorization
- Fail-secure: Default deny unless explicitly authorized
- Comprehensive logging: All access attempts are audited
- Clear error messages: Users understand why access was denied
- Separation of concerns: Authentication and authorization are separate concerns
