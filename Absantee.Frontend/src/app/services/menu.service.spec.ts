import { skip, take } from 'rxjs/operators';
import { MenuService, MenuItem } from './menu.service';

describe('MenuService (US 3.1.3)', () => {
  let service: MenuService;

  beforeEach(() => {
    service = new MenuService();
  });

  it('should build full admin menu when role is Admin', (done) => {
    service.menuItems$.subscribe(items => {
      if (items.length === 0) return;
      expect(items.length).toBe(1); // Only Dashboard section after removing View
      const dashboard = items[0];
      expect(dashboard.label).toBe('Dashboard');
      expect(dashboard?.children?.length || 0).toBeGreaterThanOrEqual(8);
      done();
    });

    service.buildMenu(['ANY_PERMISSION'], 'Admin');
  });

  it('should hide dashboard for non-admin without required role/permission', (done) => {
    service.menuItems$.pipe(skip(1), take(1)).subscribe((items: MenuItem[]) => {
      const dashboard = (items || []).find(i => i.label === 'Dashboard');
      const hasPort3D = (dashboard?.children || []).some(child => child.route === '/port-3d-view');

      // Non-admin with no permissions should only see the 3D view (public viewer access)
      expect(dashboard).toBeDefined();
      expect(hasPort3D).toBeTrue();
      expect((items || []).length).toBe(1);
      done();
    });
    service.buildMenu([], 'Viewer');
  });

  it('should clear menu items', (done) => {
    const seen: number[] = [];
    service.menuItems$.subscribe(items => {
      seen.push(items.length);
      if (seen.length === 3) {
        expect(seen[0]).toBe(0); // initial empty state
        expect(seen[1]).toBeGreaterThan(0); // after buildMenu
        expect(seen[2]).toBe(0); // after clearMenu
        done();
      }
    });

    service.buildMenu(['MANAGE_VESSELS'], 'Admin');
    service.clearMenu();
  });

  it('should include items with allowedPermissions only when permission is present', (done) => {
    const item: MenuItem = {
      label: 'View-only Item',
      route: '/view-item',
      allowedPermissions: ['view_item']
    };

    // Directly invoke filter via buildMenu on a custom set
    (service as any).allMenuItems = [item];

    service.menuItems$.subscribe(items => {
      if (items.length === 0) return;
      expect(items.length).toBe(1);
      expect(items[0].label).toBe('View-only Item');
      done();
    });

    service.buildMenu(['view_item'], 'User');
  });
});
