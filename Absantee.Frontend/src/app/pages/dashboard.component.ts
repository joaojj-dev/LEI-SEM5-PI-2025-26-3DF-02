import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthorizationService, UserRole } from '../auth/authorization.service';
import { HasRoleDirective } from '../auth/has-role.directive';

/**
 * US 3.2.4: Example component demonstrating RBAC implementation
 * Shows how to use role-based UI rendering and display user information
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, HasRoleDirective],
  template: `
    <div class="dashboard-container">
      <h1>Dashboard</h1>

      <!-- User Info Section -->
      <div class="user-info" *ngIf="userRole">
        <h2>Welcome, {{ userRole.name || userRole.email }}!</h2>
        <p><strong>Role:</strong> {{ userRole.role }}</p>
        <p><strong>Email:</strong> {{ userRole.email }}</p>
        <p><strong>Status:</strong>
          <span [class.active]="userRole.isActive" [class.inactive]="!userRole.isActive">
            {{ userRole.isActive ? 'Active' : 'Inactive' }}
          </span>
        </p>
        <div *ngIf="userRole.permissions.length > 0">
          <strong>Permissions:</strong>
          <ul>
            <li *ngFor="let permission of userRole.permissions">{{ permission }}</li>
          </ul>
        </div>
      </div>

      <!-- Role-based content examples -->
      <div class="content-grid">

        <!-- Admin Only Section -->
        <div class="card admin-card" *hasRole="'Admin'">
          <h3>🔧 Admin Panel</h3>
          <p>This section is only visible to Administrators.</p>
          <ul>
            <li>Manage users</li>
            <li>Create staff members</li>
            <li>System configuration</li>
            <li>View all data</li>
          </ul>
          <button class="btn-primary">Admin Actions</button>
        </div>

        <!-- Manager Section -->
        <div class="card manager-card" *hasRole="'Manager'">
          <h3>📊 Manager Dashboard</h3>
          <p>Manager-specific tools and reports.</p>
          <ul>
            <li>View staff</li>
            <li>Update records</li>
            <li>Generate reports</li>
            <li>Approve requests</li>
          </ul>
          <button class="btn-primary">Manager Tools</button>
        </div>

        <!-- Employee Section -->
        <div class="card employee-card" *hasRole="'Employee'">
          <h3>👤 Employee Portal</h3>
          <p>Employee self-service tools.</p>
          <ul>
            <li>View my profile</li>
            <li>Submit requests</li>
            <li>View schedule</li>
          </ul>
          <button class="btn-primary">My Tools</button>
        </div>

        <!-- Multiple Roles Example -->
        <div class="card multi-role-card" *hasRole="['Admin', 'Manager']">
          <h3>📈 Management Reports</h3>
          <p>Available to Admins and Managers.</p>
          <button class="btn-secondary">View Reports</button>
        </div>

        <!-- All Authenticated Users -->
        <div class="card general-card">
          <h3>ℹ️ General Information</h3>
          <p>This section is visible to all authenticated users.</p>
          <button class="btn-secondary">View More</button>
        </div>
      </div>

      <!-- Action Buttons with Role Restrictions -->
      <div class="actions">
        <h3>Available Actions</h3>
        <button class="btn-success" *hasRole="'Admin'">Create New User</button>
        <button class="btn-success" *hasRole="['Admin', 'Manager']">Create Staff</button>
        <button class="btn-warning" *hasRole="['Admin', 'Manager']">Update Records</button>
        <button class="btn-danger" *hasRole="'Admin'">Delete Data</button>
        <button class="btn-info">View Public Data</button>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    h1 {
      color: #333;
      margin-bottom: 30px;
    }

    .user-info {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 10px;
      margin-bottom: 30px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }

    .user-info h2 {
      margin-top: 0;
    }

    .user-info .active {
      color: #4ade80;
      font-weight: bold;
    }

    .user-info .inactive {
      color: #f87171;
      font-weight: bold;
    }

    .user-info ul {
      margin: 10px 0;
      padding-left: 20px;
    }

    .content-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .card {
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      transition: transform 0.2s;
    }

    .card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.15);
    }

    .admin-card {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }

    .manager-card {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    .employee-card {
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      color: white;
    }

    .multi-role-card {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      color: white;
    }

    .general-card {
      background: #f0f0f0;
      color: #333;
    }

    .card h3 {
      margin-top: 0;
    }

    .card ul {
      margin: 10px 0;
      padding-left: 20px;
    }

    .actions {
      margin-top: 30px;
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .actions h3 {
      margin-top: 0;
    }

    button {
      margin: 5px;
      padding: 10px 20px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
      transition: opacity 0.2s;
    }

    button:hover {
      opacity: 0.9;
    }

    .btn-primary {
      background: #3498db;
      color: white;
    }

    .btn-secondary {
      background: #95a5a6;
      color: white;
    }

    .btn-success {
      background: #2ecc71;
      color: white;
    }

    .btn-warning {
      background: #f39c12;
      color: white;
    }

    .btn-danger {
      background: #e74c3c;
      color: white;
    }

    .btn-info {
      background: #1abc9c;
      color: white;
    }
  `]
})
export class DashboardComponent implements OnInit {
  userRole: UserRole | null = null;

  constructor(private authzService: AuthorizationService) {}

  ngOnInit() {
    // Subscribe to user role changes
    this.authzService.userRole$.subscribe(role => {
      this.userRole = role;
    });
  }
}

