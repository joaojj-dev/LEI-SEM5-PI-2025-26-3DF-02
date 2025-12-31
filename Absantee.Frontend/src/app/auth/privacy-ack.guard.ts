import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';
import { PrivacyPolicyService } from '../services/privacy-policy.service';

/**
 * Guard that blocks navigation until the user acknowledges the latest Privacy Policy.
 * Redirects to /privacy-policy when RequiresAcknowledgement = true.
 */
export const privacyAckGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const privacySvc = inject(PrivacyPolicyService);
  const router = inject(Router);

  // For authenticated users, does not block navigation (already handled by authGuard)
  if (!authService.isAuthenticated()) {
    return true;
  }

  return privacySvc.getStatus().pipe(
    map(status => {
      if (status?.requiresAcknowledgement) {
        sessionStorage.setItem('pendingPolicy', '1');
        return router.parseUrl('/privacy-policy');
      }
      sessionStorage.removeItem('pendingPolicy');
      return true;
    }),
    catchError(() => of<UrlTree | boolean>(true))
  );
};
