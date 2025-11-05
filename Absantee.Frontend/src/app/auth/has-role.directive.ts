import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnDestroy } from '@angular/core';
import { AuthorizationService } from './authorization.service';
import { Subscription } from 'rxjs';

/**
 * US 3.2.4: Structural directive to show/hide elements based on user role
 *
 * Usage:
 * <div *hasRole="['Admin', 'Manager']">Only visible to Admin and Manager</div>
 * <button *hasRole="'Admin'">Only visible to Admin</button>
 */
@Directive({
  selector: '[hasRole]',
  standalone: true
})
export class HasRoleDirective implements OnInit, OnDestroy {
  private allowedRoles: string[] = [];
  private subscription?: Subscription;

  @Input() set hasRole(roles: string | string[]) {
    this.allowedRoles = Array.isArray(roles) ? roles : [roles];
    this.updateView();
  }

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private authzService: AuthorizationService
  ) {}

  ngOnInit() {
    // Subscribe to role changes
    this.subscription = this.authzService.userRole$.subscribe(() => {
      this.updateView();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  private updateView() {
    this.viewContainer.clear();

    const hasAccess = this.authzService.hasAnyRole(this.allowedRoles);

    if (hasAccess) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}

