import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Auth Guard - Protect routes that require authentication
 * US 3.2.1 & 3.2.4: Redirect unauthenticated users to IAM login
 * Prevent direct URL access to unauthorized pages
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);

  // Cypress e2e bypass flag: allows running UI tests without IAM redirects
  if (typeof window !== 'undefined' && (window as any).Cypress && sessionStorage.getItem('cypressE2E') === 'true') {
    return true;
  }

  if (authService.isAuthenticated()) {
    return true;
  } else {
    // US 3.2.4: Log unauthorized access attempt
    console.warn('Unauthorized access attempt to:', state.url);
    console.log('User not authenticated, redirecting to login');

    // Store the attempted URL to redirect after login
    sessionStorage.setItem('redirectUrl', state.url);

    authService.login();
    return false;
  }
};

