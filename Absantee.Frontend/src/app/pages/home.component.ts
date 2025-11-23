import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../auth/auth.service';
import { AuthorizationService, UserRole } from '../auth/authorization.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  isAuthenticated = false;
  userRole: UserRole | null = null;
  noRole = false;
  subClaim = '';
  loading = false;

  dashboardOptions: Array<{ labelKey: string; route: string }> = [
    { labelKey: 'DASHBOARD.USER_MANAGEMENT', route: '/dashboard/users' },
    { labelKey: 'DASHBOARD.VESSEL_TYPES', route: '/dashboard/vessel-types' },
    { labelKey: 'DASHBOARD.VESSELS', route: '/dashboard/vessels' },
    { labelKey: 'DASHBOARD.REPRESENTATIVES', route: '/dashboard/representatives' },
    { labelKey: 'DASHBOARD.STAFF', route: '/dashboard/staff' },
    { labelKey: 'DASHBOARD.PHYSICAL_RESOURCES', route: '/dashboard/physical-resources' },
    { labelKey: 'DASHBOARD.STORAGE_AREAS', route: '/dashboard/storage-areas' },
    { labelKey: 'DASHBOARD.PLANNING_SCHEDULING', route: '/planning' },
    { labelKey: 'DASHBOARD.PORT_3D_VIEW', route: '/port-3d-view' }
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
