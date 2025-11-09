import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuService, MenuItem } from '../services/menu.service';

/**
 * US 3.2.2: Navigation component that displays menu based on user permissions
 */
@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navigation" *ngIf="menuItems.length > 0">
      <ul class="menu-list">
        <li *ngFor="let item of menuItems" class="menu-item">
          <a [routerLink]="item.route" routerLinkActive="active">
            <span class="material-icons" *ngIf="item.icon">{{ item.icon }}</span>
            <span class="menu-label">{{ item.label }}</span>
          </a>

          <!-- Submenu if children exist -->
          <ul class="submenu" *ngIf="item.children && item.children.length > 0">
            <li *ngFor="let child of item.children" class="submenu-item">
              <a [routerLink]="child.route" routerLinkActive="active">
                <span class="material-icons" *ngIf="child.icon">{{ child.icon }}</span>
                <span class="menu-label">{{ child.label }}</span>
              </a>
            </li>
          </ul>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .navigation {
      background-color: #2c3e50;
      padding: 1rem;
      min-height: 100vh;
    }

    .menu-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .menu-item {
      margin-bottom: 0.5rem;
    }

    .menu-item a {
      display: flex;
      align-items: center;
      padding: 0.75rem 1rem;
      color: #ecf0f1;
      text-decoration: none;
      border-radius: 4px;
      transition: background-color 0.3s;
    }

    .menu-item a:hover,
    .menu-item a.active {
      background-color: #34495e;
    }

    .material-icons {
      margin-right: 0.5rem;
      font-size: 1.25rem;
    }

    .menu-label {
      font-size: 0.95rem;
    }

    .submenu {
      list-style: none;
      padding-left: 2rem;
      margin-top: 0.25rem;
    }

    .submenu-item a {
      padding: 0.5rem 1rem;
      font-size: 0.9rem;
    }
  `]
})
export class NavigationComponent implements OnInit {
  menuItems: MenuItem[] = [];

  constructor(private menuService: MenuService) {}

  ngOnInit(): void {
    // Subscribe to menu items changes (updated by US 3.2.2 after login)
    this.menuService.menuItems$.subscribe(items => {
      this.menuItems = items;
      console.log('[US3.2.2] Menu updated with', items.length, 'items');
    });
  }
}

