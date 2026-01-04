import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, of, from, Subscription } from 'rxjs';
import { tap, catchError, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

/**
 * User role and permissions interface
 * Matches UserRoleDTO from backend
 */
export interface UserRole {
  userId: number;
  externalId: string;
  email: string;
  name?: string;
  role: string;
  isActive: boolean;
  permissions: string[];
}

/**
 * Authorization Service
 * US 3.2.2: Load internal role and permissions after authentication
 */
@Injectable({
  providedIn: 'root'
})
export class AuthorizationService implements OnDestroy {
  private apiUrl = `${environment.apiUrl}/user`;

  private userRoleSubject = new BehaviorSubject<UserRole | null>(null);
  public userRole$: Observable<UserRole | null> = this.userRoleSubject.asObservable();
  private authSubscription: Subscription;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    // Automatically load role when user becomes authenticated.
    // Guard against missing observable in tests by defaulting to `of(false)`.
    const auth$ = (this.authService as any).isAuthenticated$ || of(false);
    this.authSubscription = auth$.subscribe((isAuthenticated: boolean) => {
      if (isAuthenticated) {
        console.log('[Authorization] User authenticated, loading role...');
        this.loadUserRole().subscribe();
      } else {
        const cypressRole = this.readCypressRole();
        if (cypressRole) {
          this.userRoleSubject.next(cypressRole);
        } else {
          // Clear role on logout
          this.userRoleSubject.next(null);
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }

  /**
   * US 3.2.2: Load user's internal role from backend
   * Called automatically after successful IAM login
   */
  public loadUserRole(): Observable<UserRole | null> {
    // If user is not authenticated, bail out early
    if (!this.authService.isAuthenticated()) {
      console.warn('User not authenticated, cannot load role');
      return of(null);
    }

    // Read token from AuthService (AuthService.initAuth() should have run in APP_INITIALIZER)
    const token = this.authService.getAccessToken();
    if (!token) {
      console.warn('No access token found');
      // Try fallback to token claims (maybe only id token available)
      const fallback = this.extractRoleFromToken();
      if (fallback) {
        console.log('Using role from token claims as fallback:', fallback);
        this.userRoleSubject.next(fallback);
        return of(fallback);
      }
      return of(null);
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    // Call backend (GET /api/user/role)
    return this.http.get<UserRole>(`${this.apiUrl}/role`, { headers }).pipe(
      tap(role => {
        console.log('User role loaded from backend:', role);
        this.userRoleSubject.next(role);
      }),
      catchError(error => {
        console.error('Error loading user role:', error);

        // If 401, attempt a single refresh and retry the request using Observable flow
        if (error && error.status === 401) {
          console.warn('401 received, attempting token refresh and retry');
          return from(this.authService.tryRefresh()).pipe(
            switchMap(refreshed => {
              if (refreshed) {
                const newToken = this.authService.getAccessToken();
                if (newToken) {
                  const newHeaders = new HttpHeaders({ 'Authorization': `Bearer ${newToken}` });
                  return this.http.get<UserRole>(`${this.apiUrl}/role`, { headers: newHeaders }).pipe(
                    tap(role => {
                      console.log('User role loaded after refresh:', role);
                      this.userRoleSubject.next(role);
                    }),
                    catchError(innerErr => {
                      console.error('Error loading user role after refresh:', innerErr);
                      // Fallback to token claims if backend continues to fail
                      const fallbackRole = this.extractRoleFromToken();
                      if (fallbackRole) {
                        console.warn('Using fallback role from token after refresh failure:', fallbackRole);
                        this.userRoleSubject.next(fallbackRole);
                        return of(fallbackRole);
                      }
                      this.userRoleSubject.next(null);
                      return of(null);
                    })
                  );
                }
              }

              // refresh failed or no new token
              const fallbackRole = this.extractRoleFromToken();
              if (fallbackRole) {
                console.warn('Using fallback role from token after refresh failure:', fallbackRole);
                this.userRoleSubject.next(fallbackRole);
                return of(fallbackRole);
              }

              this.userRoleSubject.next(null);
              return of(null);
            }),
            catchError(err => {
              console.warn('Token refresh observable failed:', err);
              const fallbackRole = this.extractRoleFromToken();
              if (fallbackRole) {
                console.warn('Using fallback role from token after refresh observable error:', fallbackRole);
                this.userRoleSubject.next(fallbackRole);
                return of(fallbackRole);
              }
              this.userRoleSubject.next(null);
              return of(null);
            })
          );
        }

        // US 3.2.2 Acceptance Criteria: Handle no role or inactive role (403)
        if (error && error.status === 403) {
          console.warn('Access denied: User has no role or inactive role');
          // Attempt to use token claims as a best-effort fallback for UI
          const fallbackRole = this.extractRoleFromToken();
          if (fallbackRole) {
            console.warn('Using fallback role from token for UI when backend returned 403:', fallbackRole);
            this.userRoleSubject.next(fallbackRole);
            return of(fallbackRole);
          }

          this.userRoleSubject.next(null);
          return of(null);
        }

        // Other errors -> try token claims fallback before giving up
        const fallback = this.extractRoleFromToken();
        if (fallback) {
          console.warn('Backend error retrieving role; using token-claim fallback for UI:', fallback);
          this.userRoleSubject.next(fallback);
          return of(fallback);
        }

        this.userRoleSubject.next(null);
        return of(null);
      })
    );
  }

  /** Get current user role snapshot */
  public getUserRole(): UserRole | null {
    return this.userRoleSubject.value;
  }

  /** Check if user has a specific role */
  public hasRole(role: string): boolean {
    const userRole = this.userRoleSubject.value;
    return !!userRole && userRole.role.toLowerCase() === role.toLowerCase();
  }

  /** Check if user has any of the specified roles */
  public hasAnyRole(roles: string[]): boolean {
    const userRole = this.userRoleSubject.value;
    return !!userRole && roles.map(r => r.toLowerCase()).includes(userRole.role.toLowerCase());
  }

  /** Check if user has a specific permission */
  public hasPermission(permission: string): boolean {
    const userRole = this.userRoleSubject.value;
    if (!userRole) return false;

    const required = permission?.toLowerCase();
    const userPerms = (userRole.permissions || []).map(p => p.toLowerCase());

    // If user is Admin, grant all permissions
    if (userRole.role && userRole.role.toLowerCase() === 'admin') {
      return true;
    }

    return required ? userPerms.includes(required) : false;
  }

  /** Set user role manually (used by AppComponent after loading from UserService) */
  public setUserRole(role: UserRole | string | null): void {
    if (!role) {
      this.userRoleSubject.next(null);
      return;
    }

    if (typeof role === 'string') {
      const currentRole = this.userRoleSubject.value;
      if (currentRole) {
        this.userRoleSubject.next({ ...currentRole, role });
      } else {
        this.userRoleSubject.next({
          userId: 0,
          externalId: '',
          email: '',
          role,
          isActive: true,
          permissions: []
        });
      }
      return;
    }

    this.userRoleSubject.next(role);
  }

  /** Clear user role (on logout) */
  public clearUserRole(): void {
    this.userRoleSubject.next(null);
  }

  /**
   * Attempt to parse a role from the OIDC identity claims as a best-effort fallback.
   * Looks for common Keycloak claim shapes: realm_access.roles or resource_access.{client}.roles
   */
  private extractRoleFromToken(): UserRole | null {
    try {
      const claims = this.authService.getUserClaims();
      if (!claims) return null;

      // Prefer realm_access.roles (array)
      const realmRoles: string[] | undefined = claims['realm_access']?.['roles'];
      let roles: string[] = [];

      if (Array.isArray(realmRoles) && realmRoles.length) {
        roles = realmRoles;
      }

      // Fallback: resource_access.<client>.roles
      if (!roles.length && claims['resource_access']) {
        for (const clientKey of Object.keys(claims['resource_access'])) {
          const clientRoles = claims['resource_access'][clientKey]?.['roles'];
          if (Array.isArray(clientRoles) && clientRoles.length) {
            roles = clientRoles;
            break;
          }
        }
      }

      // Also accept non-standard 'roles' claim
      if (!roles.length && Array.isArray(claims['roles'])) {
        roles = claims['roles'];
      }

      if (!roles.length) return null;

      // Map known realm roles to the app role names expected by the guards
      const normalized = roles.map(r => r.toLowerCase());
      const roleMap: Record<string, string> = {
        'admin': 'Admin',
        'logistics_operator': 'LogisticsOperator',
        'port_authority_officer': 'PortAuthorityOfficer',
        'shipping_agent_representative': 'ShippingAgentRepresentative',
        'viewer': 'Viewer'
      };

      const matchedKey = Object.keys(roleMap).find(k => normalized.includes(k));
      const transformed = matchedKey
        ? roleMap[matchedKey]
        : (roles[0] as string).split(/[_\-\s]+/).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('');

      const fallback: UserRole = {
        userId: 0,
        externalId: this.authService.getUserExternalId() || '',
        email: this.authService.getUserEmail() || '',
        name: this.authService.getUserName() || undefined,
        role: transformed,
        isActive: true,
        permissions: []
      };

      return fallback;
    } catch (e) {
      console.warn('Failed to extract role from token claims:', e);
      return null;
    }
  }

  private readCypressRole(): UserRole | null {
    try {
      if (typeof window === 'undefined' || !(window as any).Cypress) return null;
      const raw = window.sessionStorage.getItem('cypressUserRole') || window.localStorage.getItem('cypressUserRole');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.role) return null;
      return parsed as UserRole;
    } catch (e) {
      console.warn('Failed to read Cypress role override:', e);
      return null;
    }
  }
}
