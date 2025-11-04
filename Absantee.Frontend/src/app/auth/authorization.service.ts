import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';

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
  private apiUrl = 'https://localhost:5001/api/user'; // Update with your API URL

  private userRoleSubject = new BehaviorSubject<UserRole | null>(null);
  public userRole$: Observable<UserRole | null> = this.userRoleSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * US 3.2.2: Load user's internal role from backend
   * Called after successful IAM authentication
   */
  public loadUserRole(): Observable<UserRole | null> {
    if (!this.authService.isAuthenticated()) {
      console.warn('User not authenticated, cannot load role');
      return of(null);
    }

    const token = this.authService.getAccessToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<UserRole>(`${this.apiUrl}/role`, { headers }).pipe(
      tap(role => {
        console.log('User role loaded:', role);
        this.userRoleSubject.next(role);
      }),
      catchError(error => {
        console.error('Error loading user role:', error);

        // US 3.2.2 Acceptance Criteria: Handle no role or inactive role
        if (error.status === 403) {
          console.error('Access denied: User has no role or role is inactive');
          this.userRoleSubject.next(null);
        }

        return of(null);
      })
    );
  }

  /**
   * Get current user role
   */
  public getUserRole(): UserRole | null {
    return this.userRoleSubject.value;
  }

  /**
   * Check if user has a specific role
   */
  public hasRole(role: string): boolean {
    const userRole = this.userRoleSubject.value;
    return userRole !== null && userRole.role === role;
  }

  /**
   * Check if user has any of the specified roles
   */
  public hasAnyRole(roles: string[]): boolean {
    const userRole = this.userRoleSubject.value;
    return userRole !== null && roles.includes(userRole.role);
  }

  /**
   * Check if user has a specific permission
   */
  public hasPermission(permission: string): boolean {
    const userRole = this.userRoleSubject.value;
    return userRole !== null && userRole.permissions.includes(permission);
  }

  /**
   * Check if user has any of the specified permissions
   */
  public hasAnyPermission(permissions: string[]): boolean {
    const userRole = this.userRoleSubject.value;
    return userRole !== null && userRole.permissions.some(p => permissions.includes(p));
  }

  /**
   * Clear user role (on logout)
   */
  public clearUserRole(): void {
    this.userRoleSubject.next(null);
  }
}

