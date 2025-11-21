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

  dashboardOptions = [
    { label: 'User Management', route: '/dashboard/users' },
    { label: 'Vessel Types', route: '/dashboard/vessel-types' },
    { label: 'Vessels', route: '/dashboard/vessels' },
    { label: 'Representatives', route: '/dashboard/representatives' },
    { label: 'Staff', route: '/dashboard/staff' },
    { label: 'Physical Resources', route: '/dashboard/physical-resources' },
    { label: 'Storage Areas', route: '/dashboard/storage-areas' },
    { label: 'Planning Scheduling', route: '/planning' },
    { label: 'Port 3D View', route: '/port-3d-view' }
  ];

  get filteredDashboardOptions() {
    // Only Admin role sees dashboard shortcuts
    if (!this.userRole || this.userRole.role.toLowerCase() !== 'admin') {
      return [];
    }
    return this.dashboardOptions;
  }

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

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  onHeaderKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.scrollToTop();
    }
  }

  scrollToTop(): void {
    console.log('scrollToTop called');
    // Try multiple approaches for maximum compatibility
    try {
      // First attempt: smooth scroll
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Also scroll the document element
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
      // And the body
      document.body.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      console.error('Smooth scroll failed, using fallback', e);
      // Fallback to instant scroll
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }
}
