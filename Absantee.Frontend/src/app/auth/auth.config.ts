import { AuthConfig } from 'angular-oauth2-oidc';
import { environment } from '../../environments/environment';

/**
 * OAuth2/OIDC Configuration for Keycloak Integration
 * US 3.2.1: Configure IAM authentication using OAuth2 + OIDC + PKCE
 */
export const authConfig: AuthConfig = {
  // Keycloak issuer URL (realm endpoint)
  issuer: `${environment.keycloakUrl}/realms/absantee`,

  // Client ID registered in Keycloak
  clientId: 'absantee-frontend',

  // Redirect URI after successful login
  redirectUri: window.location.origin + '/',

  // Post logout redirect URI
  postLogoutRedirectUri: window.location.origin + '/',

  // OAuth2 response type (authorization code flow)
  responseType: 'code',

  // Requested scopes
  scope: 'openid profile email',

  // PKCE (Proof Key for Code Exchange) - S256 is more secure than plain
  // @ts-ignore - usePkce may not be in types but is supported
  usePkce: true,
  // @ts-ignore
  oidc: true,

  // Show debug information in console (disable in production)
  showDebugInformation: true,

  // Session checks - disabled to prevent Keycloak session check errors
  sessionChecksEnabled: false,

  // Automatically refresh tokens before expiry
  silentRefreshRedirectUri: window.location.origin + '/silent-refresh.html',

  // Time before token expiry to trigger refresh (in seconds)
  silentRefreshTimeout: 5000,

  // Timeout for silent refresh iframe
  timeoutFactor: 0.75,

  // Clear hash after login
  clearHashAfterLogin: true,

  // Non-standard OIDC properties
  requireHttps: false,
};
