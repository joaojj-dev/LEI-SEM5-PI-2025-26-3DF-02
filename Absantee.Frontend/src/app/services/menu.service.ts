import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface MenuItem {
  label: string;
  route: string;
  icon?: string;
  requiredPermission?: string;
  allowedPermissions?: string[];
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
    // Viewer menu - read-only access
    {
      label: 'View',
      route: '/dashboard',
      children: [
        {
          label: 'Vessels',
          route: '/dashboard/vessels',
          allowedPermissions: ['view_vessels']
        },
        {
          label: 'Docks',
          route: '/dashboard/docks',
          allowedPermissions: ['view_docks']
        },
        {
          label: 'Notifications',
          route: '/dashboard/vessel-visit-notifications',
          allowedPermissions: ['view_notifications']
        }
      ]
    },
    {
      label: 'Operations',
      route: '/dashboard/vessel-visit-notifications',
      children: [
        {
          label: 'Vessel Visit Notifications',
          route: '/dashboard/vessel-visit-notifications',
          allowedPermissions: ['create_notifications', 'approve_notifications']
        },
        {
          label: 'Docks',
          route: '/dashboard/docks',
          allowedPermissions: ['edit_docks', 'manage_docks', 'view_all', 'edit_all']
        },
        {
          label: 'Qualifications',
          route: '/dashboard/qualifications',
          allowedPermissions: ['manage_qualifications', 'view_all', 'edit_all'],
          requiredRole: 'HR'
        }
      ]
    },
    // Dashboard parent menu (formerly Management) groups admin resources
    {
      label: 'Dashboard',
      route: '/dashboard',
      requiredRole: 'Admin',
      children: [
        {
          label: 'User Management',
          route: '/dashboard/users',
          requiredPermission: 'MANAGE_USERS',
          requiredRole: 'Admin'
        },
        {
          label: 'Vessel Types',
          route: '/dashboard/vessel-types',
          requiredPermission: 'MANAGE_VESSEL_TYPES',
          requiredRole: 'Admin'
        },
        {
          label: 'Vessels',
          route: '/dashboard/vessels',
          requiredPermission: 'MANAGE_VESSELS',
          requiredRole: 'Admin'
        },
        {
          label: 'Representatives',
          route: '/dashboard/representatives',
          requiredPermission: 'MANAGE_REPRESENTATIVES',
          requiredRole: 'Admin'
        },
        {
          label: 'Staff',
          route: '/dashboard/staff',
          requiredPermission: 'VIEW_STAFF',
          requiredRole: 'Admin'
        },
        {
          label: 'Physical Resources',
          route: '/dashboard/physical-resources',
          requiredPermission: 'MANAGE_PHYSICAL_RESOURCES',
          requiredRole: 'Admin'
        },
        {
          label: 'Storage Areas',
          route: '/dashboard/storage-areas',
          requiredPermission: 'MANAGE_STORAGE_AREAS',
          requiredRole: 'Admin'
        },
        {
          label: 'Docks',
          route: '/dashboard/docks',
          allowedPermissions: ['view_docks', 'edit_docks', 'manage_docks', 'view_all', 'edit_all'],
          requiredRole: 'Admin'
        },
        {
          label: 'Vessel Visit Notifications',
          route: '/dashboard/vessel-visit-notifications',
          allowedPermissions: ['view_notifications', 'create_notifications', 'approve_notifications'],
          requiredRole: 'Admin'
        },
        {
          label: 'Qualifications',
          route: '/dashboard/qualifications',
          allowedPermissions: ['manage_qualifications', 'view_all', 'edit_all'],
          requiredRole: 'Admin'
        },
        {
          label: 'Planning Scheduling',
          route: '/planning',
          requiredRole: 'Admin'
        },
        {
          label: 'View Port in 3D',
          route: '/port-3d-view',
          requiredRole: 'Admin',
        }

      ]
    },
  ];

  constructor() {}

  /**
   * US 3.1.3: Build menu based on user permissions
   * Filters menu items to show only those the user has access to
   */
  // Build menu based on user permissions and optional role.
  buildMenu(permissions: string[], role?: string): void {
    console.log('[MenuService] buildMenu called. role=', role, 'permissions=', permissions);
    console.log('[MenuService] allMenuItems BEFORE filter:', JSON.stringify(this.allMenuItems, null, 2));
    const filteredItems = this.filterMenuByPermissions(this.allMenuItems, permissions, role);
    console.log('[MenuService] filteredItems=', filteredItems.map(i => i.label));
    console.log('[MenuService] filteredItems with children:', JSON.stringify(filteredItems, null, 2));
    this.menuItemsSubject.next(filteredItems);
  }

  /**
   * US 3.1.3: Filter menu items based on user permissions
   * Recursively filters nested menu items
   */
  private filterMenuByPermissions(items: MenuItem[], permissions: string[], role?: string): MenuItem[] {
    const isAdmin = !!role && role.toLowerCase() === 'admin';
    console.log('[MenuService] filterMenuByPermissions - isAdmin:', isAdmin, 'role:', role, 'items count:', items.length);

    const hasAnyPermission = (required: string | string[] | undefined): boolean => {
      if (!required) return false;
      const requiredArr = Array.isArray(required) ? required : [required];
      return requiredArr.some(p => (permissions || []).includes(p));
    };

    const result = items.map(item => {
      // Create a proper deep clone including children array
      const clonedItem: MenuItem = {
        ...item,
        children: item.children ? [...item.children] : undefined
      };

      // Filter children first if they exist
      if (clonedItem.children) {
        const originalCount = clonedItem.children.length;
        clonedItem.children = this.filterMenuByPermissions(clonedItem.children, permissions, role);
        console.log('[MenuService] Item:', clonedItem.label, 'had', originalCount, 'children, now has', clonedItem.children.length, 'children after filter');
      }

      return clonedItem;
    }).filter(item => {
      // Remove parent items if no children remain visible
      if (item.children && item.children.length === 0) {
        return false;
      }

      // If user is Admin treat as having all permissions
      if (isAdmin) {
        console.log('[MenuService] Admin user - including item:', item.label);
        return true;
      }

      // If item requires a role and user has that role (case-insensitive), include it
      if (item.requiredRole && role && item.requiredRole.toLowerCase() === role.toLowerCase()) {
        return true;
      }

      // If allowedPermissions present, allow when user has any
      if (item.allowedPermissions && hasAnyPermission(item.allowedPermissions)) {
        return true;
      }

      // If no permission required and no role required, item is visible
      if (!item.requiredPermission && !item.requiredRole) {
        return true;
      }

      // If permission required, check permissions
      if (item.requiredPermission) {
        return hasAnyPermission(item.requiredPermission);
      }

      // Default: don't include
      return false;
    });

    console.log('[MenuService] filterMenuByPermissions result count:', result.length);
    return result;
  }

  /**
   * Check if user has specific permission
   */
  hasPermission(permission: string, userPermissions: string[], role?: string): boolean {
    // If user has role Admin, grant all permissions
    if (role && role.toLowerCase() === 'admin') return true;

    // If user permissions are missing, deny
    if (!userPermissions) return false;

    return userPermissions.includes(permission);
  }

  /**
   * US 3.1.3: Clear menu items (called on logout)
   */
  clearMenu(): void {
    this.menuItemsSubject.next([]);
  }
}
