import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HasRoleDirective } from '../auth/has-role.directive';
import { HasPermissionDirective } from '../auth/has-permission.directive';
import { AuthorizationService } from '../auth/authorization.service';

/**
 * US 3.1.3: Demo component showing role-based content rendering
 * Demonstrates how different content is shown based on user's role and permissions
 */
@Component({
  selector: 'app-role-based-content-demo',
  standalone: true,
  imports: [CommonModule, HasRoleDirective, HasPermissionDirective],
  template: `
    <div class="demo-container">
      <h1>US 3.1.3: Role-Based Content Demo</h1>

      <div class="info-section">
        <h2>Your Current Role</h2>
        <p *ngIf="userRole$ | async as role" class="role-display">
          <strong>Role:</strong> {{ role.role }}
          <span class="status" [class.active]="role.isActive">
            {{ role.isActive ? '✅ Active' : '❌ Inactive' }}
          </span>
        </p>
        <p *ngIf="!(userRole$ | async)" class="no-role">
          ⚠️ No role assigned
        </p>
      </div>

      <div class="content-section">
        <h2>Role-Based Content Examples</h2>

        <!-- US 3.1.3: Content visible only to Admins -->
        <div *hasRole="'Admin'" class="role-content admin-content">
          <h3>🔐 Admin Only Content</h3>
          <p>This section is only visible to users with Admin role.</p>
          <ul>
            <li>Manage all users</li>
            <li>Configure system settings</li>
            <li>View audit logs</li>
          </ul>
        </div>

        <!-- US 3.1.3: Content visible to Managers -->
        <div *hasRole="'Manager'" class="role-content manager-content">
          <h3>📊 Manager Only Content</h3>
          <p>This section is only visible to users with Manager role.</p>
          <ul>
            <li>View reports</li>
            <li>Manage team schedules</li>
            <li>Approve requests</li>
          </ul>
        </div>

        <!-- US 3.1.3: Content visible to Employees -->
        <div *hasRole="'Employee'" class="role-content employee-content">
          <h3>👤 Employee Only Content</h3>
          <p>This section is only visible to users with Employee role.</p>
          <ul>
            <li>View your schedule</li>
            <li>Submit time-off requests</li>
            <li>View your profile</li>
          </ul>
        </div>

        <!-- US 3.1.3: Content visible to multiple roles -->
        <div *hasRole="['Admin', 'Manager']" class="role-content multi-role-content">
          <h3>🔓 Admin & Manager Content</h3>
          <p>This section is visible to both Admins and Managers.</p>
          <ul>
            <li>View team analytics</li>
            <li>Generate reports</li>
          </ul>
        </div>
      </div>

      <div class="content-section">
        <h2>Permission-Based Content Examples</h2>

        <!-- US 3.1.3: Content based on specific permissions -->
        <div *hasPermission="'MANAGE_USERS'" class="permission-content">
          <h3>👥 User Management Permission</h3>
          <p>You have permission to manage users.</p>
        </div>

        <div *hasPermission="'VIEW_REPORTS'" class="permission-content">
          <h3>📋 Reports Permission</h3>
          <p>You have permission to view reports.</p>
        </div>

        <div *hasPermission="'VIEW_VESSELS'" class="permission-content">
          <h3>🚢 Vessels Permission</h3>
          <p>You have permission to view vessels.</p>
        </div>
      </div>

      <div class="note-section">
        <h3>ℹ️ Note</h3>
        <p>
          This page demonstrates US 3.1.3 implementation:
          Content is dynamically shown/hidden based on your role and permissions.
          If you don't see certain sections, it means you don't have the required role or permission.
        </p>
      </div>
    </div>
  `,
  styles: [`
    .demo-container {
      max-width: 1200px;
      margin: 2rem auto;
      padding: 2rem;
      background: white;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    h1 {
      color: #333;
      border-bottom: 3px solid #667eea;
      padding-bottom: 1rem;
      margin-bottom: 2rem;
    }

    h2 {
      color: #555;
      margin-top: 2rem;
      margin-bottom: 1rem;
    }

    .info-section {
      background: #f8f9fa;
      padding: 1.5rem;
      border-radius: 8px;
      margin-bottom: 2rem;
    }

    .role-display {
      font-size: 1.2rem;
      color: #333;
    }

    .status {
      margin-left: 1rem;
      padding: 0.3rem 0.8rem;
      border-radius: 15px;
      font-size: 0.9rem;
    }

    .status.active {
      background: #d4edda;
      color: #155724;
    }

    .no-role {
      color: #856404;
      background: #fff3cd;
      padding: 1rem;
      border-radius: 5px;
      border-left: 4px solid #ffc107;
    }

    .content-section {
      margin: 2rem 0;
    }

    .role-content, .permission-content {
      margin: 1rem 0;
      padding: 1.5rem;
      border-radius: 8px;
      border-left: 5px solid;
    }

    .admin-content {
      background: #ffe6e6;
      border-left-color: #e74c3c;
    }

    .manager-content {
      background: #e6f3ff;
      border-left-color: #3498db;
    }

    .employee-content {
      background: #e6ffe6;
      border-left-color: #2ecc71;
    }

    .multi-role-content {
      background: #fff4e6;
      border-left-color: #f39c12;
    }

    .permission-content {
      background: #f0e6ff;
      border-left-color: #9b59b6;
    }

    h3 {
      margin-top: 0;
      color: #333;
    }

    ul {
      margin: 0.5rem 0;
      padding-left: 1.5rem;
    }

    li {
      margin: 0.3rem 0;
      color: #555;
    }

    .note-section {
      margin-top: 2rem;
      padding: 1.5rem;
      background: #e7f3ff;
      border-radius: 8px;
      border-left: 5px solid #2196f3;
    }

    .note-section h3 {
      margin-top: 0;
      color: #1976d2;
    }

    .note-section p {
      margin: 0;
      color: #555;
      line-height: 1.6;
    }
  `]
})
export class RoleBasedContentDemoComponent {
  constructor(private authzService: AuthorizationService) {}

  get userRole$() {
    return this.authzService.userRole$;
  }
}

