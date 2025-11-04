import { Injectable } from '@angular/core';
import { OAuthService, AuthConfig, OAuthEvent } from 'angular-oauth2-oidc';
import { Router } from '@angular/router';
import { authConfig } from './auth.config';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Authentication Service for Keycloak Integration
 * User Story 3.2.1: Secure authentication via external IAM (Keycloak)
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$: Observable<boolean> = this.isAuthenticatedSubject.asObservable();

  constructor(
    private oauthService: OAuthService,
    private router: Router
  ) {
    this.configureOAuth();
  }

  /**
   * Configure OAuth2/OIDC settings and attach event handlers.
   */
  private configureOAuth(): void {
    this.oauthService.configure(authConfig);

    // Attempt silent refresh automatically when token is near expiry
    this.oauthService.setupAutomaticSilentRefresh();

    // Listen for authentication events
    this.oauthService.events.subscribe((event: OAuthEvent) => {
      if (event.type === 'token_received') {
        console.log('[Auth] Access token received');

        // 🔍 Debug: print full access token to console (for local testing only)
        console.log('[DEBUG] Access Token:', this.oauthService.getAccessToken());

        this.isAuthenticatedSubject.next(true);
      } else if (event.type === 'token_expires') {
        console.warn('[Auth] Token about to expire, attempting refresh...');
      } else if (event.type === 'token_error') {
        console.error('[Auth] Token error:', event);
        this.isAuthenticatedSubject.next(false);
      } else if (event.type === 'logout') {
        console.log('[Auth] User logged out');
        this.isAuthenticatedSubject.next(false);
      }
    });
  }

  /**
   * Initialize authentication (called once on app startup).
   * Loads the discovery document and attempts to restore the session.
   */
  public async initAuth(): Promise<boolean> {
    try {
      await this.oauthService.loadDiscoveryDocumentAndTryLogin();

      if (this.oauthService.hasValidAccessToken()) {
        console.log('[Auth] Valid access token found');

        // Debug token again when restored from session
        console.log('[DEBUG] Access Token (restored):', this.oauthService.getAccessToken());

        this.isAuthenticatedSubject.next(true);
        return true;
      } else {
        console.log('[Auth] No valid token found, user not authenticated');
        this.isAuthenticatedSubject.next(false);
        return false;
      }
    } catch (error) {
      console.error('[Auth] Error during initialization:', error);
      this.isAuthenticatedSubject.next(false);
      return false;
    }
  }

  /**
   * Start login flow: redirect user to Keycloak for authentication.
   */
  public login(): void {
    console.log('[Auth] Redirecting to Keycloak login...');
    this.oauthService.initCodeFlow(); // Will use PKCE automatically if supported
  }

  /**
   * Logout: clear tokens and end Keycloak session.
   */
  public logout(): void {
    console.log('[Auth] Logging out...');
    this.oauthService.logOut(); // Redirects to Keycloak logout endpoint
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/']);
  }

  /**
   * Check if user currently has a valid access token.
   */
  public isAuthenticated(): boolean {
    return this.oauthService.hasValidAccessToken();
  }

  /**
   * Return access token for API requests.
   */
  public getAccessToken(): string {
    return this.oauthService.getAccessToken();
  }

  /**
   * Return ID token (contains user identity info).
   */
  public getIdToken(): string {
    return this.oauthService.getIdToken();
  }

  /**
   * Return user claims from ID token.
   */
  public getUserClaims(): any {
    return this.oauthService.getIdentityClaims();
  }

  /**
   * Extract user's Keycloak ID (sub claim).
   */
  public getUserExternalId(): string | null {
    const claims = this.getUserClaims();
    return claims ? claims['sub'] : null;
  }

  /**
   * Extract user's email from token claims.
   */
  public getUserEmail(): string | null {
    const claims = this.getUserClaims();
    return claims ? claims['email'] : null;
  }

  /**
   * Extract user's display name or username from token claims.
   */
  public getUserName(): string | null {
    const claims = this.getUserClaims();
    return claims ? (claims['name'] || claims['preferred_username']) : null;
  }
}
