import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { roleGuard } from './auth/role.guard';
import { HomeComponent } from './pages/home.component';
import { AccessDeniedComponent } from './pages/access-denied.component';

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

  // Example: Protected manager dashboard
  {
    path: 'manager',
    canActivate: [authGuard, roleGuard(['Manager'])],
    loadComponent: () => import('./pages/home.component').then(m => m.HomeComponent),
    title: 'Manager Dashboard'
  },

  // Example: Protected admin panel
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['Admin'])],
    loadComponent: () => import('./pages/home.component').then(m => m.HomeComponent),
    title: 'Admin Panel'
  },

  // Example: Protected employee area
  {
    path: 'employee',
    canActivate: [authGuard, roleGuard(['Employee'])],
    loadComponent: () => import('./pages/home.component').then(m => m.HomeComponent),
    title: 'Employee Area'
  },

  // Fallback route
  {
    path: '**',
    redirectTo: ''
  }
];
