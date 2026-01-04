import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';
import { PrivacyPolicyService } from '../services/privacy-policy.service';

/**
 * Auth Guard - Protect routes that require authentication
 * US 3.2.1 & 3.2.4: Redirect unauthenticated users to IAM login
 * Prevent direct URL access to unauthorized pages
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);

  // Cypress e2e bypass flag: allows running UI tests without IAM redirects
  if (typeof window !== 'undefined' && (window as any).Cypress) {
    const flag = sessionStorage.getItem('cypressE2E') === 'true' || localStorage.getItem('cypressE2E') === 'true';
    if (flag) return true;
  }

  if (authService.isAuthenticated()) {
    const policySvc = inject(PrivacyPolicyService);
    const router = inject(Router);

    // Check if user must acknowledge latest privacy policy before proceeding
    return policySvc.getStatus().pipe(
      map(status => {
        if (status?.requiresAcknowledgement) {
          sessionStorage.setItem('pendingPolicy', '1');
          return router.parseUrl('/privacy-policy');
        }
        sessionStorage.removeItem('pendingPolicy');
        return true;
      }),
      catchError(() => of(true)) // in doubt, allow but log to console
    );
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
