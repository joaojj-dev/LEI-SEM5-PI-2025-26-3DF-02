import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../environments/environment';

export interface User {
  userId: number;
  externalId: string;
  email: string;
  name?: string;
  role: string;
  isActive: boolean;
  permissions: string[];
  privacyPolicyVersion?: string;
  requiresPrivacyAcknowledgement?: boolean;
}

export interface CreateUserDto {
  externalId: string;
  email: string;
  name?: string;
  role: string;
  isActive: boolean;
}

export interface UpdateRoleDto {
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/user`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getAccessToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // US 3.2.2: Get current user's role
  getCurrentUserRole(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/role`, { headers: this.getHeaders() });
  }

  // US 3.2.5: Get all users (Admin)
  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  // US 3.2.5: Create user (Admin)
  createUser(dto: CreateUserDto): Observable<User> {
    return this.http.post<User>(this.apiUrl, dto, { headers: this.getHeaders() });
  }

  // US 3.2.5: Get user by ID (Admin)
  getUserById(externalId: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${externalId}`, { headers: this.getHeaders() });
  }

  // US 3.2.5: Update user role (Admin)
  updateUserRole(externalId: string, dto: UpdateRoleDto): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${externalId}/role`, dto, { headers: this.getHeaders() });
  }

  // US 3.2.5: Deactivate user (Admin)
  deactivateUser(externalId: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${externalId}/deactivate`, null, { headers: this.getHeaders() });
  }

  // US 3.2.5: Reactivate user (Admin)
  activateUser(externalId: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${externalId}/activate`, null, { headers: this.getHeaders() });
  }

  // US 3.2.5: Delete user (Admin)
  deleteUser(externalId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${externalId}`, { headers: this.getHeaders() });
  }
}
