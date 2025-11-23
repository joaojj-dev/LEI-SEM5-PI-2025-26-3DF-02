import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection, APP_INITIALIZER, importProvidersFrom } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient, HTTP_INTERCEPTORS, withInterceptorsFromDi } from '@angular/common/http';
import { provideOAuthClient } from 'angular-oauth2-oidc';
import { provideAnimations } from '@angular/platform-browser/animations';
import { TranslateModule } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { routes } from './app.routes';
import { AuthService } from './auth/auth.service';
import { AuthorizationService } from './auth/authorization.service';
import { AuthInterceptor } from './auth/auth.interceptor';
import { LoadingInterceptor } from './interceptors/loading.interceptor';
import { ErrorInterceptor } from './interceptors/error.interceptor';


/**
 * Initialize authentication on app startup
 * US 3.2.1 & 3.2.2: Load authentication and authorization
 */
export function initializeAuth(authService: AuthService, authzService: AuthorizationService, router: Router) {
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

    // If an activation token was stored before redirecting to Keycloak, navigate back to /activate
    try {
      const activationToken = sessionStorage.getItem('activation_token');
      if (activationToken) {
        console.log('Found activation_token after init, navigating to /activate to resume activation flow');
        // Use navigateByUrl with query param
        await router.navigateByUrl('/activate?token=' + encodeURIComponent(activationToken));
      }
    } catch (e) {
      console.warn('Failed to navigate to activation route after auth init:', e);
    }
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),

    // US 3.2.1: Provide HTTP client with interceptor pipeline
    provideHttpClient(withInterceptorsFromDi()),

    // US 3.1.4: Provide animations for Angular Material
    provideAnimations(),

    // i18n: Provide TranslateModule for multi-language support
    importProvidersFrom(TranslateModule.forRoot()),
    provideTranslateHttpLoader(),

    // US 3.2.1: Provide OAuth client for Keycloak integration
    provideOAuthClient(),

    // Register HTTP Interceptors
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    // US 3.1.4: Loading interceptor to show loading indicator
    {
      provide: HTTP_INTERCEPTORS,
      useClass: LoadingInterceptor,
      multi: true
    },
    // US 3.1.4: Error interceptor to handle API errors
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorInterceptor,
      multi: true
    },

    // US 3.2.1 & 3.2.2: Initialize auth on app startup
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAuth,
      deps: [AuthService, AuthorizationService, Router],
      multi: true
    }
  ]
};
