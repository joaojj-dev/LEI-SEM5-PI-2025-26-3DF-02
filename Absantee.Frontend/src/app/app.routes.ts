import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { roleGuard } from './auth/role.guard';
import { HomeComponent } from './pages/home.component';
import { AccessDeniedComponent } from './pages/access-denied.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent
  },
  {
    path: 'access-denied',
    component: AccessDeniedComponent
  },
  // Example: Protected route that requires authentication
  // {
  //   path: 'dashboard',
  //   component: DashboardComponent,
  //   canActivate: [authGuard]
  // },
  // Example: Protected route that requires specific role
  // {
  //   path: 'admin',
  //   component: AdminComponent,
  //   canActivate: [authGuard, roleGuard(['Admin'])]
  // },
  {
    path: '**',
    redirectTo: ''
  }
];
