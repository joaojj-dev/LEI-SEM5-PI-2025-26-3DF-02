import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, of, from } from 'rxjs';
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
export class AuthorizationService {
  private apiUrl = `${environment.apiUrl}/user`;

  private userRoleSubject = new BehaviorSubject<UserRole | null>(null);
  public userRole$: Observable<UserRole | null> = this.userRoleSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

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
                      this.userRoleSubject.next(null);
                      return of(null);
                    })
                  );
                }
              }

              // refresh failed or no new token
              this.userRoleSubject.next(null);
              return of(null);
            }),
            catchError(err => {
              console.warn('Token refresh observable failed:', err);
              this.userRoleSubject.next(null);
              return of(null);
            })
          );
        }

        // US 3.2.2 Acceptance Criteria: Handle no role or inactive role (403)
        if (error && error.status === 403) {
          console.warn('Access denied: User has no role or inactive role');
          this.userRoleSubject.next(null);
          return of(null);
        }

        // Other errors -> set null and return observable of null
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
  public setUserRole(role: string): void {
    const currentRole = this.userRoleSubject.value;
    if (currentRole) {
      currentRole.role = role;
      this.userRoleSubject.next(currentRole);
    }
  }

  /** Clear user role (on logout) */
  public clearUserRole(): void {
    this.userRoleSubject.next(null);
  }
}
