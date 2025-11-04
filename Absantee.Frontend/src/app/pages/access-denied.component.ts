import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="access-denied-container">
      <div class="access-denied-card">
        <h1>🚫 Access Denied</h1>
        <p>You do not have permission to access this resource.</p>
        <p class="details">
          This may be because:
        </p>
        <ul>
          <li>You don't have an assigned role in the system</li>
          <li>Your role is inactive</li>
          <li>You don't have the required permissions for this page</li>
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
export class AccessDeniedComponent {
  constructor(private router: Router) {}

  goHome(): void {
    this.router.navigate(['/']);
  }
}

