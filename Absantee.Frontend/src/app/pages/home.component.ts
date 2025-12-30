import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../auth/auth.service';
import { AuthorizationService, UserRole } from '../auth/authorization.service';
import { MenuService, MenuItem } from '../services/menu.service';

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

  dashboardOptions: Array<{ label: string; route: string }> = [];

  constructor(
    private authService: AuthService,
    private authzService: AuthorizationService,
    private router: Router,
    private menuService: MenuService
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

    // Espelha os itens filtrados do menu (permite mostrar exatamente o que aparece no dropdown)
    this.menuService.menuItems$.subscribe(items => {
      this.dashboardOptions = this.flattenMenu(items);
    });
  }

  private flattenMenu(items: MenuItem[]): Array<{ label: string; route: string }> {
    const result: Array<{ label: string; route: string }> = [];
    const seen = new Set<string>();

    const walk = (list: MenuItem[]) => {
      list.forEach(item => {
        const hasChildren = item.children && item.children.length > 0;

        // Include any item that has a route (even if it has children) to mirror the dashboard dropdown fully,
        // but skip the top-level dashboard shell itself.
        if (item.route && item.route !== '/dashboard') {
          const key = `${item.label}|${item.route}`;
          if (!seen.has(key)) {
            result.push({ label: item.label, route: item.route });
            seen.add(key);
          }
        }

        if (item.children && item.children.length) {
          walk(item.children);
        }
      });
    };

    walk(items);
    return result;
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
