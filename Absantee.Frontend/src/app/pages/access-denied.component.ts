import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthorizationService } from '../auth/authorization.service';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="access-denied-container">
      <div class="access-denied-card">
        <h1>🚫 Access Denied</h1>
        <p>You do not have permission to access this resource.</p>

        <div class="info-box" *ngIf="attemptedUrl">
          <strong>Attempted URL:</strong> {{ attemptedUrl }}
        </div>

        <div class="info-box" *ngIf="userRole">
          <strong>Your Role:</strong> {{ userRole }}
        </div>

        <div class="info-box warning" *ngIf="requiredRoles">
          <strong>Required Roles:</strong> {{ requiredRoles }}
        </div>

        <p class="details">
          This may be because:
        </p>
        <ul>
          <li *ngIf="!userRole">You don't have an assigned role in the system</li>
          <li *ngIf="reason === 'inactive'">Your role is inactive</li>
          <li *ngIf="requiredRoles">You don't have the required role for this page</li>
          <li>You don't have the required permissions</li>
        </ul>
        <p class="contact">
          Please contact your system administrator if you believe this is an error.
        </p>
        <button (click)="goHome()" class="btn-home">Go to Home</button>
      </div>
    </div>
  `,
  styles: [`
    .access-denied-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .access-denied-card {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      max-width: 500px;
      text-align: center;
    }

    h1 {
      color: #e74c3c;
      margin-bottom: 20px;
      font-size: 2em;
    }

    p {
      color: #555;
      line-height: 1.6;
      margin-bottom: 15px;
    }

    .info-box {
      background: #f0f0f0;
      border-left: 4px solid #3498db;
      padding: 10px 15px;
      margin: 15px 0;
      text-align: left;
      border-radius: 4px;
    }

    .info-box.warning {
      border-left-color: #e74c3c;
      background: #ffe6e6;
    }

    .info-box strong {
      display: block;
      margin-bottom: 5px;
      color: #333;
    }

    .details {
      font-weight: bold;
      margin-top: 20px;
    }

    ul {
      text-align: left;
      margin: 15px 0;
      padding-left: 20px;
    }

    li {
      margin: 8px 0;
      color: #666;
    }

    .contact {
      margin-top: 20px;
      font-style: italic;
      color: #888;
    }

    .btn-home {
      margin-top: 30px;
      padding: 12px 30px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      transition: background 0.3s;
    }

    .btn-home:hover {
      background: #2980b9;
    }
  `]
})
export class AccessDeniedComponent implements OnInit {
  attemptedUrl?: string;
  requiredRoles?: string;
  userRole?: string;
  reason?: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authzService: AuthorizationService
  ) {}

  ngOnInit() {
    // Read query parameters
    this.route.queryParams.subscribe(params => {
      this.attemptedUrl = params['attemptedUrl'];
      this.requiredRoles = params['requiredRoles'];
      this.userRole = params['userRole'];
      this.reason = params['reason'];
    });

    // If userRole not in params, get from service
    if (!this.userRole) {
      const role = this.authzService.getUserRole();
      this.userRole = role?.role;
    }
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}

