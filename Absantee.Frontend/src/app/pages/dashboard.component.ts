import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthorizationService, UserRole } from '../auth/authorization.service';
import { HasRoleDirective } from '../auth/has-role.directive';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, HasRoleDirective],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  userRole: UserRole | null = null;

  constructor(private authzService: AuthorizationService) {}

  ngOnInit() {
    this.authzService.userRole$.subscribe(role => {
      this.userRole = role;
    });
  }
}
