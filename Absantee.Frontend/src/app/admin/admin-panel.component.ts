import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule],
  // keep template empty — navigation is provided by the Management dropdown
  template: ''
})
export class AdminPanelComponent implements OnInit {
  constructor(private router: Router) {}

  ngOnInit(): void {
    // Redirect to a sensible default (Vessel Types) so /admin doesn't show duplicate content
    this.router.navigate(['/admin/vessel-types']);
  }
}
