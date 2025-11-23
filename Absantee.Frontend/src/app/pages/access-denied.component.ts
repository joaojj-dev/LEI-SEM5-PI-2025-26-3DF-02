import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthorizationService } from '../auth/authorization.service';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.css']
})
export class AccessDeniedComponent implements OnInit {
  attemptedUrl?: string;
  requiredRoles?: string;
  userRole?: string;
  reason?: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authzService: AuthorizationService
  ) {}

  ngOnInit() {
    // Read query parameters
    this.route.queryParams.subscribe(params => {
      this.attemptedUrl = params['attemptedUrl'];
      this.requiredRoles = params['requiredRoles'];
      this.userRole = params['userRole'];
      this.reason = params['reason'];
    });

    // If userRole not in params, get from service
    if (!this.userRole) {
      const role = this.authzService.getUserRole();
      this.userRole = role?.role;
    }
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}

