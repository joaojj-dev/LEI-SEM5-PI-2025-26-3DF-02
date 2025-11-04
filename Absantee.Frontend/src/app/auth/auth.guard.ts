import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Auth Guard - Protect routes that require authentication
 * US 3.2.1: Redirect unauthenticated users to IAM login
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  } else {
    console.log('User not authenticated, redirecting to login');
    authService.login();
    return false;
  }
};

