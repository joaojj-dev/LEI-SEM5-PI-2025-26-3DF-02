import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface MenuItem {
  label: string;
  route: string;
  icon?: string;
  requiredPermission?: string;
  requiredRole?: string;
  children?: MenuItem[];
}

/**
 * US 3.1.3: Menu Service
 * Manages dynamic menu rendering based on user permissions
 * Filters menu items according to authenticated user's role
 */
@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private menuItemsSubject = new BehaviorSubject<MenuItem[]>([]);
  public menuItems$: Observable<MenuItem[]> = this.menuItemsSubject.asObservable();

  /**
   * US 3.1.3: All available menu items with their required permissions
   * Menu items are filtered based on user's actual permissions
   */
  private allMenuItems: MenuItem[] = [
    {
      label: '📊 Dashboard',
      route: '/dashboard',
      icon: '📊',
      // No permission required - available to all authenticated users
    },
    {
      label: '👥 User Management',
      route: '/admin/users',
      icon: '👥',
      requiredPermission: 'MANAGE_USERS',
      requiredRole: 'Admin'
    },
    {
      label: '🏢 Organizations',
      route: '/organizations',
      icon: '🏢',
      requiredPermission: 'VIEW_ORGANIZATIONS'
    },
    {
      label: '🚢 Vessels',
      route: '/vessels',
      icon: '🚢',
      requiredPermission: 'VIEW_VESSELS'
    },
    {
      label: '⚓ Docks',
      route: '/docks',
      icon: '⚓',
      requiredPermission: 'VIEW_DOCKS'
    },
    {
      label: '📦 Storage Areas',
      route: '/storage-areas',
      icon: '📦',
      requiredPermission: 'VIEW_STORAGE'
    },
    {
      label: '📋 Reports',
      route: '/reports',
      icon: '📋',
      requiredPermission: 'VIEW_REPORTS'
    },
    {
      label: '👔 Staff',
      route: '/staff',
      icon: '👔',
      requiredPermission: 'VIEW_STAFF'
    },
    {
      label: '🎓 Qualifications',
      route: '/qualifications',
      icon: '🎓',
      requiredPermission: 'VIEW_QUALIFICATIONS'
    },
    {
      label: '⚙️ Settings',
      route: '/settings',
      icon: '⚙️',
      requiredPermission: 'MANAGE_SETTINGS'
    }
  ];

  constructor() {}

  /**
   * US 3.1.3: Build menu based on user permissions
   * Filters menu items to show only those the user has access to
   */
  buildMenu(permissions: string[]): void {
    const filteredItems = this.filterMenuByPermissions(this.allMenuItems, permissions);
    this.menuItemsSubject.next(filteredItems);
  }

  /**
   * US 3.1.3: Filter menu items based on user permissions
   * Recursively filters nested menu items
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
   * US 3.1.3: Clear menu items (called on logout)
   */
  clearMenu(): void {
    this.menuItemsSubject.next([]);
  }

  /**
   * Get current menu items snapshot
   */
  getMenuItems(): MenuItem[] {
    return this.menuItemsSubject.value;
  }
}

