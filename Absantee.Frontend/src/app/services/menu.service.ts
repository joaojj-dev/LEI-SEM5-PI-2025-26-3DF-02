import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface MenuItem {
  label: string;
  route: string;
  icon?: string;
  requiredPermission?: string;
  children?: MenuItem[];
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private menuItemsSubject = new BehaviorSubject<MenuItem[]>([]);
  public menuItems$: Observable<MenuItem[]> = this.menuItemsSubject.asObservable();

  private allMenuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: 'dashboard'
    },
    {
      label: 'User Management',
      route: '/users',
      icon: 'people',
      requiredPermission: 'MANAGE_USERS'
    },
    {
      label: 'Organizations',
      route: '/organizations',
      icon: 'business',
      requiredPermission: 'VIEW_ORGANIZATIONS'
    },
    {
      label: 'Vessels',
      route: '/vessels',
      icon: 'directions_boat',
      requiredPermission: 'VIEW_VESSELS'
    },
    {
      label: 'Reports',
      route: '/reports',
      icon: 'assessment',
      requiredPermission: 'VIEW_REPORTS'
    }
  ];

  constructor() {}

  /**
   * US 3.2.2: Build menu based on user permissions
   */
  buildMenu(permissions: string[]): void {
    const filteredItems = this.filterMenuByPermissions(this.allMenuItems, permissions);
    this.menuItemsSubject.next(filteredItems);
  }

  /**
   * Filter menu items based on user permissions
   */
  private filterMenuByPermissions(items: MenuItem[], permissions: string[]): MenuItem[] {
    return items.filter(item => {
      // If no permission required, item is always visible
      if (!item.requiredPermission) {
        return true;
      }

      // Check if user has required permission
      const hasPermission = permissions.includes(item.requiredPermission);

      // If item has children, filter them too
      if (item.children && hasPermission) {
        item.children = this.filterMenuByPermissions(item.children, permissions);
      }

      return hasPermission;
    });
  }

  /**
   * Check if user has specific permission
   */
  hasPermission(permission: string, userPermissions: string[]): boolean {
    return userPermissions.includes(permission);
  }

  /**
   * Clear menu items
   */
  clearMenu(): void {
    this.menuItemsSubject.next([]);
  }
}

