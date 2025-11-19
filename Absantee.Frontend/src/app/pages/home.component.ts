import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { AuthorizationService, UserRole } from '../auth/authorization.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  isAuthenticated = false;
  userRole: UserRole | null = null;
  noRole = false;
  subClaim = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private authzService: AuthorizationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.isAuthenticated = this.authService.isAuthenticated();

    if (this.isAuthenticated) {
      this.loading = true;

      // Carrega o role automaticamente do backend
      this.authzService.loadUserRole().subscribe(role => {
        this.userRole = role;
        this.noRole = role === null;
        this.loading = false;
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
