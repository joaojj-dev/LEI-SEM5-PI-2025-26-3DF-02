import { Injectable } from '@angular/core';
import { OAuthService, OAuthEvent } from 'angular-oauth2-oidc';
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
    // Configure the OAuthService with our auth settings
    this.oauthService.configure(authConfig);

    // Use localStorage (persist across tabs/refresh) - optional but helpful for debugging
    try {
      // Some library versions expose setStorage, guard defensively
      // @ts-ignore
      if (typeof this.oauthService.setStorage === 'function') {
        // prefer localStorage so the login state persists across refreshes during dev
        // note: in production you may prefer sessionStorage
        // @ts-ignore
        this.oauthService.setStorage(localStorage);
      }
    } catch (e) {
      console.warn('[Auth] Could not set storage on OAuthService:', e);
    }

    // Listen for authentication events
    this.oauthService.events.subscribe((event: OAuthEvent) => {
      // Helpful debug logs for common oauth events
      console.debug('[Auth Event]', event.type, event);

      if (event.type === 'token_received') {
        // token received - store id_token explicitly in localStorage
        const idToken = this.oauthService.getIdToken();
        const accessToken = this.oauthService.getAccessToken();

        console.log('[Auth] Token received!');
        console.log('[Auth] Access token present:', !!accessToken);
        console.log('[Auth] ID token present:', !!idToken);

        if (idToken) {
          try {
            localStorage.setItem('id_token', idToken);
            console.debug('[Auth] Stored id_token in localStorage');
          } catch (e) {
            console.warn('[Auth] Failed to store id_token:', e);
          }
        }

        // Store access token explicitly as well
        if (accessToken) {
          try {
            localStorage.setItem('access_token', accessToken);
            console.debug('[Auth] Stored access_token in localStorage');
          } catch (e) {
            console.warn('[Auth] Failed to store access_token:', e);
          }
        }

        this.isAuthenticatedSubject.next(true);

        // After successful login, stay on home page (don't auto-redirect to dashboard)
        // The home page will show appropriate content based on user's role
        // User can manually navigate to allowed pages from there
        console.log('[Auth] Login successful! User authenticated.');

      } else if (event.type === 'token_expires') {
        console.warn('[Auth] Token about to expire, attempting refresh...');
      } else if (event.type === 'token_error') {
        console.error('[Auth] Token error:', event);
        this.isAuthenticatedSubject.next(false);
      } else if (event.type === 'logout') {
        this.isAuthenticatedSubject.next(false);
      }
    });

    // Note: do NOT call setupAutomaticSilentRefresh() here because it requires the
    // discovery document to be loaded first (issuer endpoints must be known).
  }

  /**
   * Initialize authentication (called once on app startup).
   * Loads the discovery document and attempts to restore the session.
   */
  public async initAuth(): Promise<boolean> {
    try {
      console.log('[Auth] Starting initAuth...');
      // Load the discovery document and attempt to restore any existing session
      await this.oauthService.loadDiscoveryDocumentAndTryLogin();
      console.log('[Auth] Discovery document loaded');

      // Disable automatic silent refresh for now as it may cause issues
      // Once discovery is loaded we can setup silent refresh safely
      // try {
      //   // setupAutomaticSilentRefresh will use the endpoints from the discovery document
      //   // @ts-ignore
      //   if (typeof this.oauthService.setupAutomaticSilentRefresh === 'function') {
      //     // configure automatic silent refresh (best-effort; may fail in some environments)
      //     // call without await — it sets up the iframe and timers
      //     // @ts-ignore
      //     this.oauthService.setupAutomaticSilentRefresh();
      //   }
      // } catch (e) {
      //   console.warn('[Auth] setupAutomaticSilentRefresh failed (non-fatal):', e);
      // }

      if (this.oauthService.hasValidAccessToken()) {
        const idToken = this.oauthService.getIdToken();
        console.log('[Auth] Valid access token found');
        console.log('[Auth] ID Token present:', !!idToken);
        if (idToken) {
          // Store id_token explicitly
          try {
            localStorage.setItem('id_token', idToken);
            console.debug('[Auth] Stored id_token during initAuth');
          } catch (e) {
            console.warn('[Auth] Failed to store id_token during initAuth:', e);
          }
        } else {
          console.warn('[Auth] No id_token received - logout may not work properly');
        }
        this.isAuthenticatedSubject.next(true);
        return true;
      } else {
        console.log('[Auth] No valid access token present after init');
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
    if (this.isCypressE2E()) {
      console.info('[Auth] Cypress E2E: skipping Keycloak login redirect.');
      return;
    }
    this.oauthService.initCodeFlow(); // Will use PKCE automatically if supported

    // Print token if available (may not be available until after redirect)
    setTimeout(() => {
      const token = this.oauthService.getAccessToken();
      console.log('[DEBUG] Access Token after login:', token);
    }, 2000);
  }

  /**
   * Logout: clear tokens and end Keycloak session.
   */
  public logout(): void {
    if (this.isCypressE2E()) {
      console.info('[Auth] Cypress E2E: skipping Keycloak logout redirect.');
      return;
    }
    // Build logout URL with id_token_hint (required by Keycloak when using post_logout_redirect_uri)
    const idToken = this.getIdToken();
    const postLogout = authConfig.postLogoutRedirectUri || window.location.origin;
    const issuer = authConfig.issuer || '';

    try {
      // Best-effort: remove tokens from local storage so the app is signed out locally.
      localStorage.removeItem('id_token');
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    } catch (e) {
      console.warn('[Auth] Failed to clear tokens from storage:', e);
    }

    this.isAuthenticatedSubject.next(false);

    // Construct Keycloak end-session endpoint URL
    try {
      if (!idToken) {
        console.warn('[Auth] No id_token available for logout. Performing local logout only.');
        // If no id_token, just clear local state and redirect to home
        // This avoids the "Missing parameters: id_token_hint" error from Keycloak
        this.router.navigate(['/']);
        return;
      }

      const logoutUrl = new URL(issuer + '/protocol/openid-connect/logout');
      // Always set the post logout redirect uri (must exactly match a redirect URI
      // registered in Keycloak for the client). Prefer id_token_hint over client_id.
      logoutUrl.searchParams.set('post_logout_redirect_uri', postLogout);

      // Include id_token_hint (required by Keycloak when using post_logout_redirect_uri)
      logoutUrl.searchParams.set('id_token_hint', idToken);

      // Helpful debug log to inspect the exact logout URL
      console.debug('[Auth] Redirecting to Keycloak logout URL:', logoutUrl.toString());

      // Redirect the browser to Keycloak logout. Keycloak will perform server-side
      // session logout and then redirect back to `post_logout_redirect_uri`.
      window.location.href = logoutUrl.toString();
    } catch (err) {
      // Fallback to the library logout if URL construction fails for some reason.
      console.error('[Auth] Failed to build logout URL, falling back to library logout', err);
      try {
        this.oauthService.logOut();
      } catch (e) {
        console.error('[Auth] Fallback logout also failed:', e);
        // As a last resort, navigate to root
        this.router.navigate(['/']);
      }
    }
  }

  /**
   * Check if user currently has a valid access token.
   */
  public isAuthenticated(): boolean {
    return this.oauthService.hasValidAccessToken();
  }

  private isCypressE2E(): boolean {
    if (typeof window === 'undefined' || !(window as any).Cypress) return false;
    try {
      return sessionStorage.getItem('cypressE2E') === 'true' ||
        localStorage.getItem('cypressE2E') === 'true';
    } catch {
      return false;
    }
  }

  /**
   * Try to refresh tokens using the refresh_token flow (if available).
   * Returns true when refresh succeeded and a valid access token is present.
   * This is best-effort and safe to call from UI code when receiving 401 responses.
   */
  public async tryRefresh(): Promise<boolean> {
    try {
      // Only attempt refresh if the OAuthService exposes refreshToken (it does in code flow)
      // and a refresh token exists.
      // @ts-ignore
      if (typeof this.oauthService.refreshToken === 'function') {
        // refreshToken returns a Promise<TokenResponse>
        await this.oauthService.refreshToken();

        // after refresh, check for a valid access token
        if (this.oauthService.hasValidAccessToken()) {
          this.isAuthenticatedSubject.next(true);
          return true;
        }
      }
    } catch (err) {
      console.warn('[Auth] token refresh failed (will require login):', err);
      this.isAuthenticatedSubject.next(false);
      return false;
    }

    return false;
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
    // Try to get from oauthService first
    let idToken = this.oauthService.getIdToken();

    // Fallback to localStorage if not available from oauthService
    if (!idToken) {
      try {
        idToken = localStorage.getItem('id_token') || '';
        if (idToken) {
          console.debug('[Auth] Retrieved id_token from localStorage fallback');
        }
      } catch (e) {
        console.warn('[Auth] Failed to retrieve id_token from localStorage:', e);
      }
    }

    return idToken;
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
