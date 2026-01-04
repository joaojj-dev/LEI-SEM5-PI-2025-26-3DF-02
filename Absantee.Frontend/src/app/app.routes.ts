import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { roleGuard } from './auth/role.guard';
import { privacyAckGuard } from './auth/privacy-ack.guard';
import { HomeComponent } from './pages/home.component';
import { AccessDeniedComponent } from './pages/access-denied.component';
import { UserManagementComponent } from './admin/user-management/user-management.component';
import { RoleBasedContentDemoComponent } from './pages/role-based-content-demo.component';
import { PlanningSchedulingComponent } from './planning/planning-scheduling.component';
import { OperationsExecutionComponent } from './operations/operations-execution.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'Port Management'
  },
  {
    path: 'access-denied',
    component: AccessDeniedComponent,
    title: 'Access Denied'
  },
  {
    path: 'privacy-policy',
    loadComponent: () => import('./pages/privacy-policy.component').then(m => m.PrivacyPolicyComponent),
    title: 'Privacy Policy'
  },
  {
    path: 'data-rights',
    loadComponent: () => import('./pages/data-rights.component').then(m => m.DataRightsComponent),
    canActivate: [authGuard, privacyAckGuard],
    title: 'Data Rights'
  },
  // US 3.2.6: User activation via secure link + IAM authentication
  {
    path: 'activate',
    loadComponent: () => import('./pages/activate.component').then(m => m.ActivateComponent),
    title: 'Activate Account'
  },
  // US 3.1.4: Snackbar test page
  {
    path: 'snackbar-test',
    loadComponent: () => import('./components/snackbar-test.component').then(m => m.SnackbarTestComponent),
    title: 'Snackbar Test - US 3.1.4'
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
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator', 'PortAuthorityOfficer'])],
    title: 'Planning Scheduling'
  },
  {
    path: 'operations-execution',
    component: OperationsExecutionComponent,
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator', 'PortAuthorityOfficer'])],
    title: 'Operations Execution'
  },
  {
    path: 'operation-plans',
    loadComponent: () => import('./operations/operation-plans-list.component').then(m => m.OperationPlansListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator', 'PortAuthorityOfficer'])],
    title: 'Operation Plans'
  },
  {
    path: 'operations/plans',
    loadComponent: () => import('./operations/operation-plans-list.component').then(m => m.OperationPlansListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator', 'PortAuthorityOfficer'])],
    title: 'Operation Plans'
  },
  {
    path: 'operations/plans/edit/:id',
    loadComponent: () => import('./operations/operation-plan-edit.component').then(m => m.OperationPlanEditComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator', 'PortAuthorityOfficer'])],
    title: 'Edit Operation Plan'
  },
  {
    path: 'resource-utilization',
    loadComponent: () => import('./operations/resource-utilization.component').then(m => m.ResourceUtilizationComponent),
    canActivate: [authGuard, roleGuard(['Admin', 'LogisticsOperator', 'PortAuthorityOfficer'])],
    title: 'Resource Utilization'
  },

  //sgrai - US3.3.2 (PORT 3D VIEW)
  {
    path: 'port-3d-view',
    loadComponent: () => import('./pages/port-3d-view.component').then(m => m.Port3DViewComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'Viewer'])],
    title: 'Porto 3D'
  },

  // Admin area renamed to Dashboard - Admin role only
  {
    path: 'dashboard',
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer', 'ShippingAgentRepresentative', 'LogisticsOperator'])],
    loadComponent: () => import('./admin/admin-panel.component').then(m => m.AdminPanelComponent),
    title: 'Dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard/privacy-policy',
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin'])],
    loadComponent: () => import('./admin/privacy-policy/privacy-policy-admin.component').then(m => m.PrivacyPolicyAdminComponent),
    title: 'Privacy Policy Admin'
  },
  /* Vessel Types Management */
  {
    path: 'dashboard/vessel-types',
    loadComponent: () => import('./admin/vessel-type/vessel-type-list.component').then(m => m.VesselTypeListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Vessel Types'
  },
  {
    path: 'dashboard/vessel-types/new',
    loadComponent: () => import('./admin/vessel-type/vessel-type-form.component').then(m => m.VesselTypeFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'New Vessel Type'
  },
  {
    path: 'dashboard/vessel-types/:id/edit',
    loadComponent: () => import('./admin/vessel-type/vessel-type-form.component').then(m => m.VesselTypeFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Edit Vessel Type'
  },
  /* Complementary Task Categories Management */
  {
    path: 'dashboard/complementary-task-categories/new',
    loadComponent: () => import('./admin/complementary-task-category/complementary-task-category-form.component').then(m => m.ComplementaryTaskCategoryFormComponent),
    canActivate: [authGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'New Complementary Task Category'
  },
  {
    path: 'dashboard/complementary-task-categories/edit/:id',
    loadComponent: () => import('./admin/complementary-task-category/complementary-task-category-form.component').then(m => m.ComplementaryTaskCategoryFormComponent),
    canActivate: [authGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Edit Complementary Task Category'
  },
  {
    path: 'dashboard/complementary-task-categories',
    loadComponent: () => import('./admin/complementary-task-category/complementary-task-category-list.component').then(m => m.ComplementaryTaskCategoryListComponent),
    canActivate: [authGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Complementary Task Categories'
  },
  {
    path: 'dashboard/vessel-types/edit/:id',
    loadComponent: () => import('./admin/vessel-type/vessel-type-form.component').then(m => m.VesselTypeFormComponent),
    canActivate: [authGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Edit Vessel Type'
  },
  /* Vessels Management */
  {
    path: 'dashboard/vessels',
    loadComponent: () => import('./admin/vessel/vessel-list.component').then(m => m.VesselListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer', 'ShippingAgentRepresentative', 'LogisticsOperator'])],
    title: 'Vessels'
  },
  {
    path: 'dashboard/vessels/new',
    loadComponent: () => import('./admin/vessel/vessel-form.component').then(m => m.VesselFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin'])],
    title: 'New Vessel'
  },
  {
    path: 'dashboard/vessels/:id/edit',
    loadComponent: () => import('./admin/vessel/vessel-form.component').then(m => m.VesselFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin'])],
    title: 'Edit Vessel'
  },
  /* Representatives Management */
  {
    path: 'dashboard/representatives',
    loadComponent: () => import('./admin/representative/representative-list.component').then(m => m.RepresentativeListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Representatives'
  },
  {
    path: 'dashboard/representatives/new',
    loadComponent: () => import('./admin/representative/representative-form.component').then(m => m.RepresentativeFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'New Representative'
  },
  {
    path: 'dashboard/representatives/:id/edit',
    loadComponent: () => import('./admin/representative/representative-form.component').then(m => m.RepresentativeFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Edit Representative'
  },
  /* Staff Management */
  {
    path: 'dashboard/staff',
    loadComponent: () => import('./admin/staff/staff-list.component').then(m => m.StaffListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Staff'
  },
  {
    path: 'dashboard/staff/new',
    loadComponent: () => import('./admin/staff/staff-form.component').then(m => m.StaffFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'New Staff'
  },
  {
    path: 'dashboard/staff/:id/edit',
    loadComponent: () => import('./admin/staff/staff-form.component').then(m => m.StaffFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Edit Staff'
  },

  /* Physical Resources Management */
  {
    path: 'dashboard/physical-resources',
    loadComponent: () => import('./admin/physical-resource/physical-resource-list.component').then(m => m.PhysicalResourceListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Physical Resources'
  },
  {
    path: 'dashboard/physical-resources/new',
    loadComponent: () => import('./admin/physical-resource/physical-resource-form.component').then(m => m.PhysicalResourceFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'New Physical Resource'
  },
  {
    path: 'dashboard/physical-resources/:id/edit',
    loadComponent: () => import('./admin/physical-resource/physical-resource-form.component').then(m => m.PhysicalResourceFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Edit Physical Resource'
  },

  // Incident Types (US 4.1.12)
  {
    path: 'dashboard/incident-types',
    loadComponent: () => import('./admin/incident-type/incident-type-list.component').then(m => m.IncidentTypeListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Incident Types'
  },
  {
    path: 'dashboard/incident-types/new',
    loadComponent: () => import('./admin/incident-type/incident-type-form.component').then(m => m.IncidentTypeFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'New Incident Type'
  },
  {
    path: 'dashboard/incident-types/:id/edit',
    loadComponent: () => import('./admin/incident-type/incident-type-form.component').then(m => m.IncidentTypeFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Edit Incident Type'
  },

  // Docks
  {
    path: 'dashboard/docks',
    loadComponent: () => import('./admin/dock/dock-list.component').then(m => m.DockListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer', 'ShippingAgentRepresentative', 'LogisticsOperator'])],
    title: 'Docks'
  },
  {
    path: 'dashboard/docks/new',
    loadComponent: () => import('./admin/dock/dock-form.component').then(m => m.DockFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'New Dock'
  },
  {
    path: 'dashboard/docks/:id/edit',
    loadComponent: () => import('./admin/dock/dock-form.component').then(m => m.DockFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Edit Dock'
  },

  // Vessel Visit Notifications
  {
    path: 'dashboard/vessel-visit-notifications',
    loadComponent: () => import('./admin/vessel-visit-notification/vessel-visit-notification.component').then(m => m.VesselVisitNotificationComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer', 'ShippingAgentRepresentative'])],
    title: 'Vessel Visit Notifications'
  },
  {
    path: 'dashboard/vessel-visit-notifications/new',
    loadComponent: () => import('./admin/vessel-visit-notification/vessel-visit-notification-form.component').then(m => m.VesselVisitNotificationFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'ShippingAgentRepresentative'])],
    title: 'New Vessel Visit Notification'
  },
  {
    path: 'dashboard/vessel-visit-notifications/:id/edit',
    loadComponent: () => import('./admin/vessel-visit-notification/vessel-visit-notification-form.component').then(m => m.VesselVisitNotificationFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'ShippingAgentRepresentative'])],
    title: 'Edit Vessel Visit Notification'
  },

  // Vessel Visit Executions
  {
    path: 'dashboard/vessel-visit-executions',
    loadComponent: () => import('./admin/vessel-visit-execution/vessel-visit-execution.component').then(m => m.VesselVisitExecutionComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Vessel Visit Executions'
  },
  {
    path: 'admin/vessel-visit-execution',
    redirectTo: 'dashboard/vessel-visit-executions',
    pathMatch: 'full'
  },
  {
    path: 'admin/vessel-visit-execution/create',
    loadComponent: () => import('./admin/vessel-visit-execution/vessel-visit-execution-form.component').then(m => m.VesselVisitExecutionFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Create Vessel Visit Execution'
  },
  {
    path: 'admin/vessel-visit-execution/edit/:id',
    loadComponent: () => import('./admin/vessel-visit-execution/vessel-visit-execution-edit.component').then(m => m.VesselVisitExecutionEditComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Edit Vessel Visit Execution'
  },
  {
    path: 'admin/vessel-visit-execution/view/:id',
    loadComponent: () => import('./admin/vessel-visit-execution/vessel-visit-execution-form.component').then(m => m.VesselVisitExecutionFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer', 'LogisticsOperator'])],
    title: 'View Vessel Visit Execution'
  },

  // Qualifications
  {
    path: 'dashboard/qualifications',
    loadComponent: () => import('./admin/qualification').then(m => m.QualificationListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Qualifications'
  },
  {
    path: 'dashboard/qualifications/new',
    loadComponent: () => import('./admin/qualification').then(m => m.QualificationFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'New Qualification'
  },
  {
    path: 'dashboard/qualifications/:code/edit',
    loadComponent: () => import('./admin/qualification').then(m => m.QualificationFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Edit Qualification'
  },

  {
    path: 'dashboard/storage-areas',
    loadComponent: () => import('./admin/storageArea/storage-area-list.component').then(m => m.StorageAreaListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Storage Areas'
  },

  {
    path: 'dashboard/users',
    component: UserManagementComponent,
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin'])],
    title: 'User Management'
  },

  // Organizations
  {
    path: 'dashboard/organizations',
    loadComponent: () => import('./admin/organization').then(m => m.OrganizationListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin'])],
    title: 'Organizations',
    pathMatch: 'full'
  },
  {
    path: 'dashboard/organizations/new',
    loadComponent: () => import('./admin/organization').then(m => m.OrganizationFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin'])],
    title: 'New Organization'
  },
  {
    path: 'dashboard/organizations/:id/edit',
    loadComponent: () => import('./admin/organization').then(m => m.OrganizationFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin'])],
    title: 'Edit Organization'
  },

  // Incident Management
  {
    path: 'incidents',
    loadComponent: () => import('./incidents/incident-list/incident-list.component').then(m => m.IncidentListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Incidents'
  },
  {
    path: 'incidents/create',
    loadComponent: () => import('./incidents/incident-form/incident-form.component').then(m => m.IncidentFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Create Incident'
  },
  {
    path: 'incidents/edit/:id',
    loadComponent: () => import('./incidents/incident-form/incident-form.component').then(m => m.IncidentFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Edit Incident'
  },

  // Complementary Task Categories
  {
    path: 'dashboard/complementary-task-categories',
    loadComponent: () => import('./admin/complementary-task-category/complementary-task-category-list.component').then(m => m.ComplementaryTaskCategoryListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Complementary Task Categories'
  },
  {
    path: 'dashboard/complementary-task-categories/new',
    loadComponent: () => import('./admin/complementary-task-category/complementary-task-category-form.component').then(m => m.ComplementaryTaskCategoryFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'New Complementary Task Category'
  },
  {
    path: 'dashboard/complementary-task-categories/edit/:id',
    loadComponent: () => import('./admin/complementary-task-category/complementary-task-category-form.component').then(m => m.ComplementaryTaskCategoryFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'PortAuthorityOfficer'])],
    title: 'Edit Complementary Task Category'
  },

  // Complementary Tasks
  {
    path: 'logistics/complementary-tasks',
    loadComponent: () => import('./logistics/complementary-task/complementary-task-list.component').then(m => m.ComplementaryTaskListComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Complementary Tasks'
  },
  {
    path: 'logistics/complementary-tasks/new',
    loadComponent: () => import('./logistics/complementary-task/complementary-task-form.component').then(m => m.ComplementaryTaskFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'New Complementary Task'
  },
  {
    path: 'logistics/complementary-tasks/edit/:id',
    loadComponent: () => import('./logistics/complementary-task/complementary-task-form.component').then(m => m.ComplementaryTaskFormComponent),
    canActivate: [authGuard, privacyAckGuard, roleGuard(['Admin', 'LogisticsOperator'])],
    title: 'Edit Complementary Task'
  },

  // Fallback route
  {
    path: '**',
    redirectTo: ''
  }
];
