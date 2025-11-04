import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { AuthorizationService, UserRole } from '../auth/authorization.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="home-container">
      <div class="home-card">
        <h1>🚢 Absantee System</h1>

        <div *ngIf="!isAuthenticated" class="not-authenticated">
          <p>Welcome! Please login to access the system.</p>
          <button (click)="login()" class="btn-login">Login with Keycloak</button>
        </div>

        <div *ngIf="isAuthenticated && !userRole" class="loading">
          <p>Loading your profile...</p>
        </div>

        <div *ngIf="isAuthenticated && userRole" class="authenticated">
          <h2>Welcome, {{ userRole.name || userRole.email }}!</h2>

          <div class="user-info">
            <p><strong>Email:</strong> {{ userRole.email }}</p>
            <p><strong>Role:</strong> {{ userRole.role }}</p>
            <p><strong>Status:</strong>
              <span [class.active]="userRole.isActive" [class.inactive]="!userRole.isActive">
                {{ userRole.isActive ? 'Active' : 'Inactive' }}
              </span>
            </p>
          </div>

          <div class="permissions" *ngIf="userRole.permissions.length > 0">
            <h3>Your Permissions:</h3>
            <ul>
              <li *ngFor="let permission of userRole.permissions">{{ permission }}</li>
            </ul>
          </div>

          <button (click)="logout()" class="btn-logout">Logout</button>
        </div>

        <div *ngIf="isAuthenticated && noRole" class="no-role">
          <h2>⚠️ No Role Assigned</h2>
          <p>You have successfully authenticated, but you don't have an assigned role in the system.</p>
          <p>Please contact your administrator to assign you a role.</p>

          <div class="sub-claim-box" *ngIf="subClaim">
            <h3>🔑 Your SUB Claim:</h3>
            <div class="sub-value">{{ subClaim }}</div>
            <p class="sub-instructions">
              👉 Copy this value and use it in the SQL INSERT command to create your user in the database.
            </p>
          </div>

          <button (click)="showSubClaim()" class="btn-show-sub" *ngIf="!subClaim">Show My SUB Claim</button>
          <button (click)="logout()" class="btn-logout">Logout</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .home-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .home-card {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      max-width: 600px;
      width: 100%;
    }

    h1 {
      color: #2c3e50;
      margin-bottom: 20px;
      text-align: center;
    }

    h2 {
      color: #34495e;
      margin-bottom: 20px;
    }

    .not-authenticated, .loading, .authenticated, .no-role {
      text-align: center;
    }

    .user-info {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 5px;
      margin: 20px 0;
    }

    .user-info p {
      margin: 10px 0;
      color: #555;
    }

    .active {
      color: #27ae60;
      font-weight: bold;
    }

    .inactive {
      color: #e74c3c;
      font-weight: bold;
    }

    .permissions {
      margin: 20px 0;
    }

    .permissions h3 {
      color: #555;
      margin-bottom: 10px;
    }

    .permissions ul {
      list-style: none;
      padding: 0;
    }

    .permissions li {
      background: #ecf0f1;
      padding: 8px 15px;
      margin: 5px 0;
      border-radius: 3px;
      color: #555;
    }

    button {
      padding: 12px 30px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      transition: all 0.3s;
      margin: 10px 5px;
    }

    .btn-login {
      background: #3498db;
      color: white;
    }

    .btn-login:hover {
      background: #2980b9;
    }

    .btn-logout {
      background: #e74c3c;
      color: white;
    }

    .btn-logout:hover {
      background: #c0392b;
    }

    .no-role {
      color: #e67e22;
    }

    .sub-claim-box {
      background: #fff3cd;
      border: 2px solid #ffc107;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
      text-align: left;
    }

    .sub-claim-box h3 {
      color: #856404;
      margin-bottom: 10px;
    }

    .sub-value {
      background: white;
      padding: 15px;
      border-radius: 5px;
      font-family: monospace;
      font-size: 14px;
      word-break: break-all;
      border: 1px solid #ffc107;
      margin: 10px 0;
      color: #333;
    }

    .sub-instructions {
      font-size: 14px;
      color: #856404;
      margin-top: 10px;
    }

    .btn-show-sub {
      background: #ffc107;
      color: #212529;
      margin-bottom: 10px;
    }

    .btn-show-sub:hover {
      background: #e0a800;
    }
  `]
})
export class HomeComponent implements OnInit {
  isAuthenticated = false;
  userRole: UserRole | null = null;
  noRole = false;
  subClaim: string = '';

  constructor(
    private authService: AuthService,
    private authzService: AuthorizationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.isAuthenticated = this.authService.isAuthenticated();

    if (this.isAuthenticated) {
      this.authzService.userRole$.subscribe(role => {
        this.userRole = role;
        this.noRole = role === null;
      });
    }
  }

  showSubClaim(): void {
    this.subClaim = this.authService.getUserExternalId() || 'Not found';
  }

  login(): void {
    this.authService.login();
  }

  logout(): void {
    this.authzService.clearUserRole();
    this.authService.logout();
  }
}

