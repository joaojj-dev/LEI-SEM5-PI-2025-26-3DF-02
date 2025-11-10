import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { roleGuard } from './auth/role.guard';
import { HomeComponent } from './pages/home.component';
import { AccessDeniedComponent } from './pages/access-denied.component';
import { DashboardComponent } from './pages/dashboard.component';
import { UserManagementComponent } from './admin/user-management/user-management.component';
import { RoleBasedContentDemoComponent } from './pages/role-based-content-demo.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'Absantee System'
  },
  {
    path: 'access-denied',
    component: AccessDeniedComponent,
    title: 'Access Denied'
  },

  // US 3.2.4: Protected dashboard - all authenticated users
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard],
    title: 'Dashboard'
  },

  // US 3.1.3: Demo page showing role-based content rendering
  {
    path: 'role-demo',
    component: RoleBasedContentDemoComponent,
    canActivate: [authGuard],
    title: 'Role-Based Content Demo'
  },

  // US 3.2.4: Protected manager dashboard - Manager role only
  {
    path: 'manager',
    canActivate: [authGuard, roleGuard(['Manager'])],
    loadComponent: () => import('./pages/dashboard.component').then(m => m.DashboardComponent),
    title: 'Manager Dashboard'
  },

  // US 3.2.4: Protected admin panel - Admin role only
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['Admin'])],
    loadComponent: () => import('./pages/dashboard.component').then(m => m.DashboardComponent),
    title: 'Admin Panel'
  },

  // US 3.2.4: Protected employee area - Employee role only
  {
    path: 'employee',
    canActivate: [authGuard, roleGuard(['Employee'])],
    loadComponent: () => import('./pages/dashboard.component').then(m => m.DashboardComponent),
    title: 'Employee Area'
  },

  {
    path: 'admin/users',
    component: UserManagementComponent,
    canActivate: [roleGuard(['Admin'])]
  },

  // Fallback route
  {
    path: '**',
    redirectTo: ''
  }
];
