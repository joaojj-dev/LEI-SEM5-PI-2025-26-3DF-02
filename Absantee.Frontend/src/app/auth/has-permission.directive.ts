import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnDestroy } from '@angular/core';
import { AuthorizationService } from './authorization.service';
import { Subscription } from 'rxjs';

/**
 * US 3.2.4: Structural directive to show/hide elements based on user permissions
 *
 * Usage:
 * <div *hasPermission="'create_staff'">Only visible if user has create_staff permission</div>
 */
@Directive({
  selector: '[hasPermission]',
  standalone: true
})
export class HasPermissionDirective implements OnInit, OnDestroy {
  private requiredPermission: string = '';
  private subscription?: Subscription;

  @Input() set hasPermission(permission: string) {
    this.requiredPermission = permission;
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

    const hasAccess = this.authzService.hasPermission(this.requiredPermission);

    if (hasAccess) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}

