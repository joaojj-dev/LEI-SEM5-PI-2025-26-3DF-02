import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MenuBar } from './menu-bar/menu-bar';
import { AuthService } from './auth/auth.service';
import { AuthorizationService } from './auth/authorization.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MenuBar],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  menuButtons: string[] = [];

  constructor(
    private router: Router,
    private authService: AuthService,
    private authzService: AuthorizationService
  ) {}

  ngOnInit(): void {
    this.updateMenu();
    this.authService.isAuthenticated$.subscribe(() => this.updateMenu());
  }

  private updateMenu(): void {
    const buttons = ['Home'];
    if (this.authService.isAuthenticated()) {
      buttons.push('Dashboard');
      if (this.authzService.hasRole('Admin')) {
        buttons.push('User Management');
      }
      buttons.push('Logout');
    } else {
      buttons.push('Login');
    }
    this.menuButtons = buttons;
  }

  handleMenuClick(button: string): void {
    switch (button) {
      case 'Home': this.router.navigate(['/']); break;
      case 'Dashboard': this.router.navigate(['/dashboard']); break;
      case 'User Management': this.router.navigate(['/admin/users']); break;
      case 'Login': this.authService.login(); break;
      case 'Logout': this.authService.logout(); break;
    }
  }
}
