import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors, HTTP_INTERCEPTORS } from '@angular/common/http';
import { OAuthService, provideOAuthClient } from 'angular-oauth2-oidc';

import { routes } from './app.routes';
import { AuthService } from './auth/auth.service';
import { AuthorizationService } from './auth/authorization.service';
import { AuthInterceptor } from './auth/auth.interceptor';

/**
 * Initialize authentication on app startup
 * US 3.2.1 & 3.2.2: Load authentication and authorization
 */
export function initializeAuth(authService: AuthService, authzService: AuthorizationService) {
  return async () => {
    console.log('Initializing authentication...');
    const isAuthenticated = await authService.initAuth();

    if (isAuthenticated) {
      console.log('User authenticated, loading role...');
      // US 3.2.2: Load internal role after authentication
      await authzService.loadUserRole().toPromise();
    } else {
      console.log('User not authenticated');
    }
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),

    // US 3.2.1: Provide HTTP client with interceptor
    provideHttpClient(),

    // US 3.2.1: Provide OAuth client for Keycloak integration
    provideOAuthClient(),

    // Register HTTP Interceptor
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },

    // US 3.2.1 & 3.2.2: Initialize auth on app startup
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAuth,
      deps: [AuthService, AuthorizationService],
      multi: true
    }
  ]
};
