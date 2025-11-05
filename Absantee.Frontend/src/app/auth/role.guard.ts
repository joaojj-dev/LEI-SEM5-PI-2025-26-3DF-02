import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthorizationService } from './authorization.service';

/**
 * Role Guard - Protect routes based on user role
 * US 3.2.4: Restrict access based on internal authorization role
 * Prevent direct URL access to unauthorized pages
 */
export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return (route, state) => {
    const authzService = inject(AuthorizationService);
    const router = inject(Router);

    const userRole = authzService.getUserRole();

    if (!userRole) {
      console.warn('🚫 No user role found - access denied to:', state.url);
      router.navigate(['/access-denied'], {
        queryParams: { attemptedUrl: state.url }
      });
      return false;
    }

    if (!userRole.isActive) {
      console.warn('🚫 User role is inactive - access denied to:', state.url);
      router.navigate(['/access-denied'], {
        queryParams: { attemptedUrl: state.url, reason: 'inactive' }
      });
      return false;
    }

    if (allowedRoles.includes(userRole.role)) {
      console.log('✅ Access granted to:', state.url, '- User role:', userRole.role);
      return true;
    } else {
      console.warn(`🚫 User role '${userRole.role}' not allowed for: ${state.url} - Required roles:`, allowedRoles);
      router.navigate(['/access-denied'], {
        queryParams: {
          attemptedUrl: state.url,
          requiredRoles: allowedRoles.join(','),
          userRole: userRole.role
        }
      });
      return false;
    }
  };
};

