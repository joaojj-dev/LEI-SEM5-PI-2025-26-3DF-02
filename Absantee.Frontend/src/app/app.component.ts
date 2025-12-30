import { NgFor, NgSwitch, NgSwitchCase, NgSwitchDefault, NgIf, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MenuBar } from './menu-bar/menu-bar';
import { AuthService } from './auth/auth.service';
import { AuthorizationService } from './auth/authorization.service';
import { UserService } from './services/user.service';
import { MenuService } from './services/menu.service';
import {LoadingComponent} from './components/loading.component';
import { PrivacyPolicyService, PrivacyPolicy } from './services/privacy-policy.service';
import { SafeUrlPipe } from './pipes/safe-url.pipe';

/**
 * US 3.1.3: Main App Component
 * Manages authentication state and loads user role/permissions
 * Ensures menu is dynamically rendered based on user permissions
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgFor, NgSwitch, NgSwitchCase, NgSwitchDefault, NgIf, DatePipe, SafeUrlPipe, MenuBar, LoadingComponent, TranslateModule], //imports: [RouterOutlet, MenuBar, ThreeEnvironment],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  menuButtons: string[] = [];
  currentYear = new Date().getFullYear();
  footerContent = {
    tagline: '',
    description: '',
    visitUs: '',
    reservations: '',
    socials: '',
    addressLines: ['', ''],
    contacts: [''],
    rights: ''
  };
  socialLinks = [
    { href: 'https://github.com/Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-02', labelKey: 'FOOTER.GITHUB', icon: 'github' as const },
    { href: 'mailto:team@portmanagement.com', labelKey: 'FOOTER.EMAIL_CONTACT', icon: 'mail' as const }
  ];
  quickLinks: Array<{ route: string; labelKey: string }> = [];
  pendingPolicy?: PrivacyPolicy;
  showPolicyModal = false;
  previewPdfUrl: string | null = null;
  showPolicyPreview = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private authzService: AuthorizationService,
    private userService: UserService,
    private menuService: MenuService,
    private translate: TranslateService,
    private privacyPolicyService: PrivacyPolicyService
  ) {
    // Subscribe to language changes
    this.translate.onLangChange.subscribe(() => {
      this.updateFooterTranslations();
    });
  }

  private updateFooterTranslations(): void {
    this.translate.get([
      'FOOTER.TITLE',
      'FOOTER.DESCRIPTION',
      'FOOTER.ADDRESS',
      'FOOTER.SUPPORT_CHANNELS',
      'FOOTER.DIGITAL_PRESENCE',
      'FOOTER.ADDRESS_LINE1',
      'FOOTER.ADDRESS_LINE2',
      'FOOTER.EMAIL',
      'FOOTER.COPYRIGHT'
    ]).subscribe(translations => {
      this.footerContent = {
        tagline: translations['FOOTER.TITLE'],
        description: translations['FOOTER.DESCRIPTION'],
        visitUs: translations['FOOTER.ADDRESS'],
        reservations: translations['FOOTER.SUPPORT_CHANNELS'],
        socials: translations['FOOTER.DIGITAL_PRESENCE'],
        addressLines: [translations['FOOTER.ADDRESS_LINE1'], translations['FOOTER.ADDRESS_LINE2']],
        contacts: [translations['FOOTER.EMAIL']],
        rights: translations['FOOTER.COPYRIGHT'].replace(/^©\s*\d{4}\s*/, '')
      };
    });
  }

  ngOnInit(): void {
    // Initialize footer translations
    this.updateFooterTranslations();

    // US 3.1.3: Subscribe to authentication changes
    this.authService.isAuthenticated$.subscribe((isAuthenticated) => {
      if (isAuthenticated) {
        this.loadUserRoleAndMenu(); // US 3.2.2: Load role after authentication
      } else {
        // US 3.1.3: Clear menu when user logs out
        this.menuService.clearMenu();
        this.updateMenu();
        this.authzService.clearUserRole();
      }
    });

    // Initial check
    if (this.authService.isAuthenticated()) {
      this.loadUserRoleAndMenu();
    } else {
      this.updateMenu();
    }
  }

  /**
   * US 3.1.3 & 3.2.2: Load user's role and build menu based on permissions
   * Menu items are filtered dynamically based on user's permissions
   */
  private loadUserRoleAndMenu(): void {
    this.userService.getCurrentUserRole().subscribe({
      next: (userRole) => {
        console.log('[US 3.1.3] User role loaded:', userRole);

        // Store role in AuthorizationService for guards and directives
        this.authzService.setUserRole(userRole.role);

        // US 3.1.3: Build menu dynamically based on permissions and role
        this.menuService.buildMenu(userRole.permissions, userRole.role);

        console.log('[US 3.1.3] Menu built with permissions:', userRole.permissions, 'role:', userRole.role);
        this.updateMenu();

        if (userRole.requiresPrivacyAcknowledgement) {
          this.privacyPolicyService.getCurrent().subscribe(policy => {
            this.pendingPolicy = policy;
            this.showPolicyModal = true;
          });
        } else {
          this.pendingPolicy = undefined;
          this.showPolicyModal = false;
        }
        },
      error: (error) => {
        console.error('[US 3.1.3] Error loading user role:', error);
        console.error('[US 3.1.3] Error status:', error.status);
        console.error('[US 3.1.3] Error message:', error.error);

        if (error.status === 403) {
          const message = (error.error?.message || '').toString().toLowerCase();

          if (message.includes('email not verified')) {
            // IAM email not confirmed: guide user to activation email instead of generic role error.
            alert('Please verify your email using the activation link we sent. Once verified, sign in again to continue.');
            this.menuService.clearMenu();
            this.authzService.clearUserRole();
            this.updateMenu();
          } else {
            // User has no active role
            console.warn('[US 3.1.3] User has no active role (403)');
            alert('Access denied: User has no assigned role or role is inactive.\n\nPlease contact an administrator to assign you a role.');
            this.menuService.clearMenu();
            this.authzService.clearUserRole();
            this.updateMenu();
          }
        } else if (error.status === 401) {
          // Token invalid or expired
          console.warn('[US 3.1.3] Token invalid or expired (401)');
          alert('Authentication failed. Please try logging in again.');
          this.authService.logout();
        } else {
          console.error('[US 3.1.3] Unexpected error loading user role:', error);
          alert(`An error occurred while loading your profile (${error.status}).\n\nError: ${error.error?.message || error.message}\n\nPlease check the console for details.`);
        }
      }
    });
  }

  private updateMenu(): void {
    const buttons = ['Home'];
    const baseQuickLinks = [
      { route: '/', labelKey: 'FOOTER.HOME' },
      { route: '/privacy-policy', labelKey: 'Privacy Policy' }
    ];

    if (this.authService.isAuthenticated()) {
      if (this.authzService.hasRole('Admin')) {
        buttons.push('Dashboard');
        buttons.push('User Management');
        this.quickLinks = [
          { route: '/', labelKey: 'FOOTER.HOME' },
          { route: '/privacy-policy', labelKey: 'Privacy Policy' },
          { route: '/data-rights', labelKey: 'Data Rights' }
        ];
      } else {
        // Authenticated but no Admin role (e.g., 403) – hide Dashboard link
        this.quickLinks = baseQuickLinks;
        this.quickLinks.push({ route: '/data-rights', labelKey: 'Data Rights' });
      }
      buttons.push('Logout');
    } else {
      buttons.push('Login');
      this.quickLinks = baseQuickLinks;
    }
    this.menuButtons = buttons;
  }

  handleMenuClick(button: string): void {
    switch (button) {
      case 'Home': this.router.navigate(['/']); break;
      case 'Dashboard': this.router.navigate(['/dashboard']); break;
      case 'User Management': this.router.navigate(['/dashboard/users']); break;
      case 'Login': this.authService.login(); break;
      case 'Logout': this.authService.logout(); break;
    }
  }

  //canvasSize: {width: number, height: number} = {width: 800, height: 600};
  /*objects: ThreeObject[] = [
    //new Camera(new THREE.Vector3(0, 0, 0)),
    new AmbientLight()
  ];*/

  acceptPolicy(): void {
    if (!this.pendingPolicy) return;
    this.privacyPolicyService.acknowledge(this.pendingPolicy.id).subscribe(() => {
      this.showPolicyModal = false;
      this.pendingPolicy = undefined;
    });
  }

  viewPolicyPage(): void {
    if (this.pendingPolicy?.hasPdf) {
      this.privacyPolicyService.downloadPdf().subscribe(blob => {
        if (this.previewPdfUrl) {
          window.URL.revokeObjectURL(this.previewPdfUrl);
        }
        this.previewPdfUrl = window.URL.createObjectURL(blob);
        this.showPolicyPreview = true;
      });
      return;
    }
    this.router.navigate(['/privacy-policy']);
  }

  closePolicyPreview(): void {
    this.showPolicyPreview = false;
    if (this.previewPdfUrl) {
      window.URL.revokeObjectURL(this.previewPdfUrl);
      this.previewPdfUrl = null;
    }
  }
}
