import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { MenuService, MenuItem } from '../services/menu.service';
import { AuthService } from '../auth/auth.service';
import { AuthorizationService } from '../auth/authorization.service';

/**
 * US 3.1.3: Menu Bar Component
 * Shows only menu options relevant to user's permissions
 * Dynamically renders based on authenticated user's role
 */
@Component({
  selector: 'app-menu-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-bar.html',
  styleUrls: ['./menu-bar.css']
})
export class MenuBar implements OnInit, OnDestroy {
  menuItems: MenuItem[] = [];
  isAuthenticated = false;
  userRole: string | null = null;
  openMenuLabel: string | null = null; // which parent menu dropdown is open
  // mobile menu state
  showMobileMenu = false;

  private subscriptions: Subscription[] = [];

  constructor(
    private menuService: MenuService,
    private authService: AuthService,
    private authzService: AuthorizationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // US 3.1.3: Subscribe to authentication state
    this.subscriptions.push(
      this.authService.isAuthenticated$.subscribe(isAuth => {
        this.isAuthenticated = isAuth;
      })
    );

    // US 3.1.3: Subscribe to menu items filtered by permissions
    this.subscriptions.push(
      this.menuService.menuItems$.subscribe(items => {
        console.log('[MenuBar] Received menu items:', items);
        items.forEach(item => {
          console.log('[MenuBar] Item:', item.label, 'children count:', item.children?.length || 0);
          if (item.children) {
            item.children.forEach(child => console.log('[MenuBar]   - Child:', child.label));
          }
        });
        this.menuItems = items;
      })
    );

    // US 3.1.3: Subscribe to user role changes
    this.subscriptions.push(
      this.authzService.userRole$.subscribe(role => {
        this.userRole = role?.role || null;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  toggleMenu(item: MenuItem, event?: MouseEvent): void {
    if (event) event.stopPropagation();
    if (!item || !item.children) return;
    this.openMenuLabel = this.openMenuLabel === item.label ? null : item.label;
    if (this.openMenuLabel) {
      document.addEventListener('click', this.clickOutsideListener);
    }
    event?.stopPropagation();
  }
  private clickOutsideListener = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (!target.closest('.menu-bar')) {
      this.openMenuLabel = null;
      document.removeEventListener('click', this.clickOutsideListener);
    }
  };

  /**
   * US 3.1.3: Navigate to menu item route
   * Only accessible items are shown, so navigation is safe
   */
  navigateTo(item: MenuItem): void {
    if (!item || !item.route) return;
    console.log('[MenuBar] navigateTo', item.route, 'userRole=', this.userRole);
    try {
      // Use navigateByUrl for string routes (supports leading slashes) and keeps relative behaviour simple
      this.router.navigateByUrl(item.route);
    } catch (e) {
      // Fallback to array navigation
      this.router.navigate([item.route]);
    }
    // Close mobile menu after navigation
    this.showMobileMenu = false;
  }

  /**
   * Handle login
   */
  login(): void {
    this.authService.login();
  }

  /**
   * Handle logout
   */
  logout(): void {
    this.authService.logout();
  }

  /**
   * Navigate to home
   */
  goHome(): void {
    this.router.navigate(['/']);
  }

  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
    // close any open dropdowns when toggling mobile menu
    if (!this.showMobileMenu) this.openMenuLabel = null;
  }
}
