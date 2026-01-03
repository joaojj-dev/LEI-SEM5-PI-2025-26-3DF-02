import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface MenuItem {
  label: string;
  route: string;
  icon?: string;
  requiredPermission?: string;
  allowedPermissions?: string[];
  requiredRole?: string;
  allowedRoles?: string[];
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
    // Dashboard menu
    {
      label: 'Dashboard',
      route: '/dashboard',
      children: [
        {
          label: 'User Management',
          route: '/dashboard/users',
          requiredPermission: 'manage_users',
          requiredRole: 'Admin'
        },
        {
          label: 'Privacy Policy',
          route: '/dashboard/privacy-policy',
          requiredRole: 'Admin'
        },
        {
          label: 'Vessel Types',
          route: '/dashboard/vessel-types',
          allowedPermissions: ['manage_vessel_types', 'view_all', 'edit_all']
        },
        {
          label: 'Complementary Task Categories',
          route: '/dashboard/complementary-task-categories',
          allowedRoles: ['Admin', 'PortAuthorityOfficer']
        },
        {
          label: 'Complementary Tasks',
          route: '/logistics/complementary-tasks',
          allowedRoles: ['Admin', 'LogisticsOperator']
        },
        {
          label: 'Vessels',
          route: '/dashboard/vessels',
          allowedPermissions: ['view_vessels', 'edit_vessels', 'manage_vessels', 'view_all']
        },
        {
          label: 'Organizations',
          route: '/dashboard/organizations',
          allowedPermissions: ['manage_organizations', 'view_organizations', 'view_all', 'edit_all']
        },
        {
          label: 'Representatives',
          route: '/dashboard/representatives',
          allowedPermissions: ['manage_representatives', 'view_all', 'edit_all']
        },
        {
          label: 'Staff',
          route: '/dashboard/staff',
          allowedPermissions: [
            'manage_staff',
            'view_all',
            'edit_all'
          ]
        },
        {
          label: 'Physical Resources',
          route: '/dashboard/physical-resources',
          allowedPermissions: [
            'manage_physical_resources',
            'view_all',
            'edit_all'
          ]
        },
        {
          label: 'Storage Areas',
          route: '/dashboard/storage-areas',
          allowedPermissions: ['manage_storage_areas', 'view_all', 'edit_all']
        },
        {
          label: 'Docks',
          route: '/dashboard/docks',
          allowedPermissions: ['view_docks', 'edit_docks', 'manage_docks', 'view_all', 'edit_all']
        },
        {
          label: 'Vessel Visit Notifications',
          route: '/dashboard/vessel-visit-notifications',
          allowedPermissions: [
            'create_visit_notifications',
            'update_visit_notifications',
            'view_own_notifications',
            'approve_visit_notifications',
            'view_all'
          ]
        },
        {
          label: 'Vessel Visit Executions',
          route: '/dashboard/vessel-visit-executions',
          allowedPermissions: [
            'manage_operations',
            'view_operations',
            'view_all'
          ]
        },
        {
          label: 'Incident Types',
          route: '/dashboard/incident-types',
          allowedPermissions: ['manage_incident_types', 'view_all', 'edit_all']
        },
        {
          label: 'Qualifications',
          route: '/dashboard/qualifications',
          allowedPermissions: [
            'manage_qualifications',
            'view_all',
            'edit_all'
          ]
        },
        {
          label: 'Planning Scheduling',
          route: '/planning',
          allowedRoles: ['LogisticsOperator', 'PortAuthorityOfficer'],
          allowedPermissions: [
            'run_scheduling',
            'view_schedules',
            'view_all'
          ]
        },
        {
          label: 'Operations & Execution Management',
          route: '/operations-execution',
          allowedPermissions: [
            'manage_operations',
            'view_operations',
            'view_all'
          ]
        },
        {
          label: 'Operation Plans',
          route: '/operation-plans',
          allowedPermissions: [
            'manage_operations',
            'view_operations',
            'view_all'
          ]
        },
        {
          label: 'Resource Utilization',
          route: '/resource-utilization',
          allowedPermissions: [
            'manage_operations',
            'view_operations',
            'view_all'
          ]
        },
        {
          label: 'Incidents',
          route: '/incidents',
          allowedPermissions: [
            'manage_incidents',
            'view_incidents',
            'view_all'
          ]
        },
        {
          label: 'View Port in 3D',
          route: '/port-3d-view',
          requiredRole: 'Viewer',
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
    const normalizedRole = role ? role.toLowerCase() : '';
    const isAdmin = normalizedRole === 'admin';
    const isViewer = normalizedRole === 'viewer';
    console.log('[MenuService] filterMenuByPermissions - isAdmin:', isAdmin, 'role:', role, 'items count:', items.length);

    const hasAnyPermission = (required: string | string[] | undefined): boolean => {
      if (!required) return false;
      const requiredArr = (Array.isArray(required) ? required : [required])
        .map(p => p.toLowerCase());
      const userPerms = (permissions || []).map(p => p.toLowerCase());
      return requiredArr.some(p => userPerms.includes(p));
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
      // If user is Viewer, only allow the 3D view entry; keep parent if it still has children
      if (isViewer) {
        const isPort3D = item.route === '/port-3d-view';
        const hasChildren = item.children && item.children.length > 0;
        return isPort3D || hasChildren;
      }

      // Remove parent items if no children remain visible
      if (item.children && item.children.length === 0) {
        return false;
      }

      // If user is Admin treat as having all permissions
      if (isAdmin) {
        console.log('[MenuService] Admin user - including item:', item.label);
        return true;
      }

      // If allowedPermissions present, require at least one
      if (item.allowedPermissions) {
        return hasAnyPermission(item.allowedPermissions);
      }

      // If item requires a role and user has that role (case-insensitive), include it
      if (item.requiredRole && role && item.requiredRole.toLowerCase() === role.toLowerCase()) {
        return true;
      }

      // If item allows multiple roles
      if (item.allowedRoles && role) {
        const userRoleLower = role.toLowerCase();
        if (item.allowedRoles.some(r => r.toLowerCase() === userRoleLower)) {
          return true;
        }
      }

      // If no permission required and no role required, item is visible
      if (!item.requiredPermission && !item.requiredRole && !item.allowedPermissions && !item.allowedRoles) {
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
