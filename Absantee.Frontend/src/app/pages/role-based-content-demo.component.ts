import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HasRoleDirective } from '../auth/has-role.directive';
import { HasPermissionDirective } from '../auth/has-permission.directive';
import { AuthorizationService } from '../auth/authorization.service';

/**
 * US 3.1.3: Demo component showing role-based content rendering
 * Demonstrates how different content is shown based on user's role and permissions
 */
@Component({
  selector: 'app-role-based-content-demo',
  standalone: true,
  imports: [CommonModule, HasRoleDirective, HasPermissionDirective],
  templateUrl: './role-based-content-demo.component.html',
  styleUrls: ['./role-based-content-demo.component.css']
})
export class RoleBasedContentDemoComponent {
  constructor(private authzService: AuthorizationService) {}

  get userRole$() {
    return this.authzService.userRole$;
  }
}

