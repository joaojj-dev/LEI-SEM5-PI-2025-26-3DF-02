import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { roleGuard } from './auth/role.guard';
import { HomeComponent } from './pages/home.component';
import { AccessDeniedComponent } from './pages/access-denied.component';
import { DashboardComponent } from './pages/dashboard.component';
import { UserManagementComponent } from './admin/user-management/user-management.component';
import { RoleBasedContentDemoComponent } from './pages/role-based-content-demo.component';
import { PlanningSchedulingComponent } from './planning/planning-scheduling.component';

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
  // US 3.1.4: Snackbar test page
  {
    path: 'snackbar-test',
    loadComponent: () => import('./components/snackbar-test.component').then(m => m.SnackbarTestComponent),
    title: 'Snackbar Test - US 3.1.4'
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

  //iarti
  {
    path: 'planning',
    component: PlanningSchedulingComponent,
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Planning Scheduling'
  },

  //sgrai - US3.3.2 (PORT 3D VIEW)
  {
    path: 'port-3d-view',
    loadComponent: () => import('./pages/port-3d-view.component').then(m => m.Port3DViewComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Porto 3D'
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
    loadComponent: () => import('./admin/admin-panel.component').then(m => m.AdminPanelComponent),
    title: 'Admin Panel'
  },
  /* Vessel Types Management */
  {
    path: 'admin/vessel-types',
    loadComponent: () => import('./admin/vessel-type/vessel-type-list.component').then(m => m.VesselTypeListComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Vessel Types'
  },
  {
    path: 'admin/vessel-types/new',
    loadComponent: () => import('./admin/vessel-type/vessel-type-form.component').then(m => m.VesselTypeFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'New Vessel Type'
  },
  {
    path: 'admin/vessel-types/:id/edit',
    loadComponent: () => import('./admin/vessel-type/vessel-type-form.component').then(m => m.VesselTypeFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Edit Vessel Type'
  },
  /* Vessels Management */
  {
    path: 'admin/vessels',
    loadComponent: () => import('./admin/vessel/vessel-list.component').then(m => m.VesselListComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Vessels'
  },
  {
    path: 'admin/vessels/new',
    loadComponent: () => import('./admin/vessel/vessel-form.component').then(m => m.VesselFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'New Vessel'
  },
  {
    path: 'admin/vessels/:id/edit',
    loadComponent: () => import('./admin/vessel/vessel-form.component').then(m => m.VesselFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Edit Vessel'
  },
  /* Representatives Management */
  {
    path: 'admin/representatives',
    loadComponent: () => import('./admin/representative/representative-list.component').then(m => m.RepresentativeListComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Representatives'
  },
  {
    path: 'admin/representatives/new',
    loadComponent: () => import('./admin/representative/representative-form.component').then(m => m.RepresentativeFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'New Representative'
  },
  {
    path: 'admin/representatives/:id/edit',
    loadComponent: () => import('./admin/representative/representative-form.component').then(m => m.RepresentativeFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Edit Representative'
  },
  /* Staff Management */
  {
    path: 'admin/staff',
    loadComponent: () => import('./admin/staff/staff-list.component').then(m => m.StaffListComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Staff'
  },
  {
    path: 'admin/staff/new',
    loadComponent: () => import('./admin/staff/staff-form.component').then(m => m.StaffFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'New Staff'
  },
  {
    path: 'admin/staff/:id/edit',
    loadComponent: () => import('./admin/staff/staff-form.component').then(m => m.StaffFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Edit Staff'
  },

  /* Physical Resources Management */
  {
    path: 'admin/physical-resources',
    loadComponent: () => import('./admin/physical-resource/physical-resource-list.component').then(m => m.PhysicalResourceListComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Physical Resources'
  },
  {
    path: 'admin/physical-resources/new',
    loadComponent: () => import('./admin/physical-resource/physical-resource-form.component').then(m => m.PhysicalResourceFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'New Physical Resource'
  },
  {
    path: 'admin/physical-resources/:id/edit',
    loadComponent: () => import('./admin/physical-resource/physical-resource-form.component').then(m => m.PhysicalResourceFormComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Edit Physical Resource'
  },

  {
    path: 'admin/storage-areas',
    loadComponent: () => import('./admin/storageArea/storage-area-list.component').then(m => m.StorageAreaListComponent),
    canActivate: [authGuard, roleGuard(['Admin'])],
    title: 'Storage Areas'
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
