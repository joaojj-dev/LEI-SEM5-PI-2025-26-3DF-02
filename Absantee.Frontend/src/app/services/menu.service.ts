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
      label: 'Dashboard',
      route: '/dashboard',
      // No permission required - available to all authenticated users
    },
    // Management parent menu groups admin resources
    {
      label: 'Management',
      route: '/admin',
      requiredRole: 'Admin',
      children: [
        {
          label: 'User Management',
          route: '/admin/users',
          requiredPermission: 'MANAGE_USERS',
          requiredRole: 'Admin'
        },
        {
          label: 'Vessel Types',
          route: '/admin/vessel-types',
          requiredPermission: 'MANAGE_VESSEL_TYPES',
          requiredRole: 'Admin'
        },
        {
          label: 'Representatives',
          route: '/admin/representatives',
          requiredPermission: 'MANAGE_REPRESENTATIVES',
          requiredRole: 'Admin'
        },
        {
          label: 'Staff',
          route: '/staff',
          requiredPermission: 'VIEW_STAFF'
        },
        {
          label: 'Storage Areas',
          route: '/admin/storage-areas',
          requiredPermission: 'MANAGE_STORAGE_AREAS',
          requiredRole: 'Admin'
        }
      ]
    },
    {
      label: 'Organizations',
      route: '/organizations',
      requiredPermission: 'VIEW_ORGANIZATIONS'
    },
    {
      label: 'Vessels',
      route: '/vessels',
      requiredPermission: 'VIEW_VESSELS'
    },
    {
      label: 'Docks',
      route: '/docks',
      requiredPermission: 'VIEW_DOCKS'
    },
    {
      label: 'Storage Areas',
      route: '/storage-areas',
      requiredPermission: 'VIEW_STORAGE'
    },
    {
      label: 'Reports',
      route: '/reports',
      requiredPermission: 'VIEW_REPORTS'
    },
    {
      label: 'Qualifications',
      route: '/qualifications',
      requiredPermission: 'VIEW_QUALIFICATIONS'
    },
    {
      label: 'Settings',
      route: '/settings',
      requiredPermission: 'MANAGE_SETTINGS'
    }
  ];

  constructor() {}

  /**
   * US 3.1.3: Build menu based on user permissions
   * Filters menu items to show only those the user has access to
   */
  // Build menu based on user permissions and optional role.
  // If an item has a requiredRole, it will be included for users with that role even if
  // they don't have the explicit permission. This allows role-driven menu items for Admins.
  buildMenu(permissions: string[], role?: string): void {
    console.log('[MenuService] buildMenu called. role=', role, 'permissions=', permissions);
    const filteredItems = this.filterMenuByPermissions(this.allMenuItems, permissions, role);
    console.log('[MenuService] filteredItems=', filteredItems.map(i => i.label));
    this.menuItemsSubject.next(filteredItems);
  }

  /**
   * US 3.1.3: Filter menu items based on user permissions
   * Recursively filters nested menu items
   */
  private filterMenuByPermissions(items: MenuItem[], permissions: string[], role?: string): MenuItem[] {
    return items.filter(item => {
      // If item requires a role and user has that role (case-insensitive), include it
      if (item.requiredRole && role && item.requiredRole.toLowerCase() === role.toLowerCase()) {
        return true;
      }

      // If no permission required and no role required, item is visible
      if (!item.requiredPermission && !item.requiredRole) {
        if (item.children) {
          item.children = this.filterMenuByPermissions(item.children, permissions, role);
        }
        return true;
      }

      // If permission required, check permissions
      if (item.requiredPermission) {
        const hasPermission = permissions.includes(item.requiredPermission);
        if (item.children && hasPermission) {
          item.children = this.filterMenuByPermissions(item.children, permissions, role);
        }
        return hasPermission;
      }

      // Default: don't include
      return false;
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
