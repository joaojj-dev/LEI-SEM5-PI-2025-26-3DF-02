import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthorizationService } from './authorization.service';

/**
 * Role Guard - Protect routes based on user role
 * US 3.2.2: Restrict access based on internal authorization role
 */
export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return (route, state) => {
    const authzService = inject(AuthorizationService);
    const router = inject(Router);

    const userRole = authzService.getUserRole();

    if (!userRole) {
      console.warn('No user role found, access denied');
      router.navigate(['/access-denied']);
      return false;
    }

    if (!userRole.isActive) {
      console.warn('User role is inactive, access denied');
      router.navigate(['/access-denied']);
      return false;
    }

    if (allowedRoles.includes(userRole.role)) {
      return true;
    } else {
      console.warn(`User role '${userRole.role}' not allowed for this route`);
      router.navigate(['/access-denied']);
      return false;
    }
  };
};

