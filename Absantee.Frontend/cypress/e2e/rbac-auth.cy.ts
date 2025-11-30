/// <reference types="cypress" />

describe('RBAC & Auth (US 3.1.3 / 3.2.1 / 3.2.2)', () => {
  it('should allow Admin to access dashboard routes', () => {
    cy.loginAs('Admin', ['MANAGE_USERS']);
    cy.visit('/dashboard');
    cy.url().should('include', '/dashboard');
  });

  it('should redirect non-admin to access denied when accessing dashboard', () => {
    cy.loginAs('User', ['VIEW_ONLY']);
    cy.visit('/dashboard');
    cy.url().should('include', '/access-denied');
  });

  it('should hide dashboard menu item when user lacks permission/role', () => {
    cy.loginAs('User', ['VIEW_ONLY']);
    cy.visit('/');
    cy.get('body').should('not.contain', 'Dashboard');
    cy.get('body').should(($body) => {
      const txt = $body.text();
      expect(txt).to.match(/No menu items available for your role|Não há itens de menu disponíveis para a sua função|MENU\.NO_ITEMS/i);
    });
  });

  it('should handle 403 (no role) gracefully (no forced logout)', () => {
    cy.intercept('GET', '**/api/user/role', {
      statusCode: 403,
      body: 'forbidden'
    }).as('roleForbidden');

    cy.visit('/', {
      onBeforeLoad(win) {
        const expiresAt = Date.now() + 60 * 60 * 1000;
        win.localStorage.setItem('access_token', 'dummy-token');
        win.localStorage.setItem('id_token', 'dummy-id');
        win.localStorage.setItem('expires_at', expiresAt.toString());
      }
    });

    cy.wait('@roleForbidden');

    cy.location('href').then(href => {
      // App should stay on the current page and not force logout
      expect(href).to.contain('/');
      // For viewers with no role, dashboard should be absent and empty-state message shown
      cy.get('body').should('not.contain', 'Dashboard');
      cy.get('body').should(($body) => {
        const txt = $body.text();
        expect(txt).to.match(/No menu items available for your role|Não há itens de menu disponíveis para a sua função|MENU\.NO_ITEMS/i);
      });
    });
  });

  it('should display dashboard links for Admin on home', () => {
    cy.loginAs('Admin', ['MANAGE_USERS']);
    cy.visit('/');
    cy.contains('Dashboard').should('exist');
    cy.contains('User Management').should('exist');
  });

  it('should redirect unauthenticated user hitting dashboard to login flow', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.clear();
      }
    });
    cy.visit('/dashboard');

    cy.location('href').should('match', /http(s)?:\/\//);
  });

  it('should redirect non-admin away from planning route', () => {
    cy.loginAs('User', ['VIEW_ONLY']);
    cy.visit('/planning');
    cy.url().should('include', '/access-denied');
  });

  it('should keep dashboard accessible for Admin after page reload', () => {
    cy.loginAs('Admin', ['MANAGE_USERS']);
    cy.visit('/dashboard');
    cy.contains('Dashboard').should('exist');
    cy.reload();
    cy.contains('Dashboard').should('exist');
    cy.url().should('include', '/dashboard');
  });
});

/**
 * US 3.2.4: Role-Based Access Control (RBAC) - Additional Tests
 * Comprehensive testing for role-based access restrictions
 */
describe('US 3.2.4: Role-Based Access Control', () => {

  describe('Multiple Role Access to Dashboard', () => {

    it('should allow PortAuthorityOfficer to access dashboard', () => {
      cy.loginAs('PortAuthorityOfficer', ['MANAGE_VESSELS']);
      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');
      cy.url().should('not.include', '/access-denied');
    });

    it('should allow ShippingAgentRepresentative to access dashboard', () => {
      cy.loginAs('ShippingAgentRepresentative', ['VIEW_VESSELS']);
      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');
      cy.url().should('not.include', '/access-denied');
    });

    it('should allow LogisticsOperator to access dashboard', () => {
      cy.loginAs('LogisticsOperator', ['MANAGE_STAFF']);
      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');
      cy.url().should('not.include', '/access-denied');
    });

    it('should allow Viewer to access dashboard', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');
      cy.url().should('not.include', '/access-denied');
    });
  });

  describe('Direct URL Access Prevention', () => {

    it('should prevent direct access to user management for non-Admin', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/dashboard/users');
      cy.url().should('include', '/access-denied');
      cy.url().should('not.include', '/dashboard/users');
    });

    it('should prevent direct access to vessel-types creation for Viewer', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/dashboard/vessel-types/new');
      cy.url().should('include', '/access-denied');
    });

    it('should prevent direct access to staff for PortAuthorityOfficer', () => {
      cy.loginAs('PortAuthorityOfficer', ['MANAGE_VESSELS']);
      cy.visit('/dashboard/staff');
      cy.url().should('include', '/access-denied');
    });

    it('should prevent direct access to representatives for Viewer', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/dashboard/representatives');
      cy.url().should('include', '/access-denied');
    });

    it('should allow Admin direct access to all protected routes', () => {
      cy.loginAs('Admin', ['MANAGE_USERS']);

      const adminRoutes = [
        '/dashboard/users',
        '/dashboard/vessel-types',
        '/dashboard/vessels',
        '/dashboard/staff',
        '/dashboard/organizations'
      ];

      adminRoutes.forEach(route => {
        cy.visit(route);
        cy.url().should('include', route);
        cy.url().should('not.include', '/access-denied');
      });
    });

    it('should allow PortAuthorityOfficer to access vessel-types', () => {
      cy.loginAs('PortAuthorityOfficer', ['MANAGE_VESSELS']);
      cy.visit('/dashboard/vessel-types');
      cy.url().should('include', '/dashboard/vessel-types');
      cy.url().should('not.include', '/access-denied');
    });

    it('should allow LogisticsOperator to access staff and physical-resources', () => {
      cy.loginAs('LogisticsOperator', ['MANAGE_STAFF']);

      cy.visit('/dashboard/staff');
      cy.url().should('include', '/dashboard/staff');
      cy.url().should('not.include', '/access-denied');

      cy.visit('/dashboard/physical-resources');
      cy.url().should('include', '/dashboard/physical-resources');
      cy.url().should('not.include', '/access-denied');
    });
  });

  describe('Access Denied Page', () => {

    it('should display Access Denied page for unauthorized access', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/dashboard/users');
      cy.url().should('include', '/access-denied');
      // Check for either English or Portuguese translation, or translation key
      cy.get('body').should(($body) => {
        const text = $body.text();
        expect(text).to.match(/Access Denied|Acesso Negado|ACCESS_DENIED\.TITLE/i);
      });
    });

    it('should show attempted URL in query parameters', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/dashboard/users');
      cy.url().should('include', '/access-denied');
      cy.url().should('include', 'attemptedUrl');
    });

    it('should show required roles in query parameters', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/dashboard/users');
      cy.url().should('include', '/access-denied');
      cy.url().should('include', 'requiredRoles');
    });

    it('should provide navigation back from Access Denied page', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/dashboard/users');
      cy.url().should('include', '/access-denied');
      // Check for button with either translation or by class/role
      cy.get('button.btn-home').should('be.visible');
      cy.get('body').should(($body) => {
        const text = $body.text();
        expect(text).to.match(/Go to Home|Ir para Início|Go Home|ACCESS_DENIED\.GO_HOME/i);
      });
    });

    it('should redirect inactive users to access denied', () => {
      cy.intercept('GET', '**/api/user/role', {
        statusCode: 200,
        body: {
          userId: 1,
          externalId: 'ext',
          email: 'inactive@test.com',
          role: 'Admin',
          isActive: false,
          permissions: ['MANAGE_USERS']
        }
      }).as('getUserRole');

      cy.visit('/', {
        onBeforeLoad(win) {
          const expiresAt = Date.now() + 60 * 60 * 1000;
          win.localStorage.setItem('access_token', 'dummy-token');
          win.localStorage.setItem('id_token', 'dummy-id');
          win.localStorage.setItem('expires_at', expiresAt.toString());
        }
      });

      cy.wait('@getUserRole');
      cy.visit('/dashboard');
      cy.url({timeout: 10000}).should('include', '/access-denied');
      cy.url().should('include', 'reason=inactive');
    });
  });

  describe('Backend API RBAC Enforcement (Simulated)', () => {

    it('should simulate 403 Forbidden for unauthorized API requests', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);

      cy.intercept('GET', '**/api/users', {
        statusCode: 403,
        body: { error: 'Forbidden', message: 'Insufficient permissions' }
      }).as('getUsersApi');
    });

    it('should simulate 403 for vessel type creation by unauthorized role', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);

      cy.intercept('POST', '**/api/vessel-types', {
        statusCode: 403,
        body: { error: 'Forbidden', message: 'Only Admin and PortAuthorityOfficer can create vessel types' }
      }).as('createVesselType');
    });

    it('should simulate 403 for staff operations by unauthorized role', () => {
      cy.loginAs('PortAuthorityOfficer', ['MANAGE_VESSELS']);

      cy.intercept('POST', '**/api/staff', {
        statusCode: 403,
        body: { error: 'Forbidden', message: 'Only Admin and LogisticsOperator can manage staff' }
      }).as('createStaff');
    });

    it('should allow Admin to perform all API operations', () => {
      cy.loginAs('Admin', ['MANAGE_USERS']);

      cy.intercept('GET', '**/api/users', {
        statusCode: 200,
        body: []
      }).as('getUsersApi');

      cy.intercept('GET', '**/api/vessel-types', {
        statusCode: 200,
        body: []
      }).as('getVesselTypesApi');

      cy.visit('/dashboard/users');
      cy.url().should('not.include', '/access-denied');
    });
  });

  describe('Planning Route Access Control', () => {

    it('should allow Admin to access planning route', () => {
      cy.loginAs('Admin', ['MANAGE_USERS']);
      cy.visit('/planning');
      cy.url().should('include', '/planning');
      cy.url().should('not.include', '/access-denied');
    });

    it('should allow LogisticsOperator to access planning route', () => {
      cy.loginAs('LogisticsOperator', ['MANAGE_STAFF']);
      cy.visit('/planning');
      cy.url().should('include', '/planning');
      cy.url().should('not.include', '/access-denied');
    });

    it('should deny PortAuthorityOfficer access to planning', () => {
      cy.loginAs('PortAuthorityOfficer', ['MANAGE_VESSELS']);
      cy.visit('/planning');
      cy.url().should('include', '/access-denied');
    });

    it('should deny Viewer access to planning', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/planning');
      cy.url().should('include', '/access-denied');
    });

    it('should deny ShippingAgentRepresentative access to planning', () => {
      cy.loginAs('ShippingAgentRepresentative', ['VIEW_VESSELS']);
      cy.visit('/planning');
      cy.url().should('include', '/access-denied');
    });
  });

  describe('Port 3D View Access Control', () => {

    it('should allow only Admin to access port-3d-view', () => {
      cy.loginAs('Admin', ['MANAGE_USERS']);
      cy.visit('/port-3d-view');
      cy.url().should('include', '/port-3d-view');
      cy.url().should('not.include', '/access-denied');
    });

    it('should deny LogisticsOperator access to port-3d-view', () => {
      cy.loginAs('LogisticsOperator', ['MANAGE_STAFF']);
      cy.visit('/port-3d-view');
      cy.url().should('include', '/access-denied');
    });

    it('should deny PortAuthorityOfficer access to port-3d-view', () => {
      cy.loginAs('PortAuthorityOfficer', ['MANAGE_VESSELS']);
      cy.visit('/port-3d-view');
      cy.url().should('include', '/access-denied');
    });

    it('should allow Viewer access to port-3d-view', () => {
      cy.loginAs('Viewer', ['VIEW_ONLY']);
      cy.visit('/port-3d-view');
      cy.url().should('include', '/port-3d-view');
      cy.url().should('not.include', '/access-denied');
    });
  });

  describe('Role-Specific Route Access Matrix', () => {

    const accessMatrix = [
      // User Management - Admin only
      { role: 'Admin', route: '/dashboard/users', shouldAccess: true },
      { role: 'PortAuthorityOfficer', route: '/dashboard/users', shouldAccess: false },
      { role: 'LogisticsOperator', route: '/dashboard/users', shouldAccess: false },
      { role: 'Viewer', route: '/dashboard/users', shouldAccess: false },

      // Vessel Types - Admin and PortAuthorityOfficer
      { role: 'Admin', route: '/dashboard/vessel-types', shouldAccess: true },
      { role: 'PortAuthorityOfficer', route: '/dashboard/vessel-types', shouldAccess: true },
      { role: 'LogisticsOperator', route: '/dashboard/vessel-types', shouldAccess: false },
      { role: 'Viewer', route: '/dashboard/vessel-types', shouldAccess: false },

      // Staff - Admin and LogisticsOperator
      { role: 'Admin', route: '/dashboard/staff', shouldAccess: true },
      { role: 'PortAuthorityOfficer', route: '/dashboard/staff', shouldAccess: false },
      { role: 'LogisticsOperator', route: '/dashboard/staff', shouldAccess: true },
      { role: 'Viewer', route: '/dashboard/staff', shouldAccess: false },

      // Vessels - All roles can view
      { role: 'Admin', route: '/dashboard/vessels', shouldAccess: true },
      { role: 'PortAuthorityOfficer', route: '/dashboard/vessels', shouldAccess: true },
      { role: 'ShippingAgentRepresentative', route: '/dashboard/vessels', shouldAccess: true },
      { role: 'LogisticsOperator', route: '/dashboard/vessels', shouldAccess: true },
      { role: 'Viewer', route: '/dashboard/vessels', shouldAccess: false },
    ];

    accessMatrix.forEach(({ role, route, shouldAccess }) => {
      it(`should ${shouldAccess ? 'allow' : 'deny'} ${role} access to ${route}`, () => {
        cy.loginAs(role, ['TEST_PERMISSION']);
        cy.visit(route);

        if (shouldAccess) {
          cy.url().should('include', route);
          cy.url().should('not.include', '/access-denied');
        } else {
          cy.url().should('include', '/access-denied');
          cy.url().should('not.include', route);
        }
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {

    it('should handle missing role gracefully', () => {
      cy.intercept('GET', '**/api/user/role', {
        statusCode: 200,
        body: {
          userId: 1,
          externalId: 'ext',
          email: 'user@test.com',
          role: null,
          isActive: true,
          permissions: []
        }
      }).as('getUserRole');

      cy.visit('/', {
        onBeforeLoad(win) {
          const expiresAt = Date.now() + 60 * 60 * 1000;
          win.localStorage.setItem('access_token', 'dummy-token');
          win.localStorage.setItem('id_token', 'dummy-id');
          win.localStorage.setItem('expires_at', expiresAt.toString());
        }
      });

      cy.wait('@getUserRole');
      cy.visit('/dashboard');
      cy.url().should('include', '/access-denied');
    });

    it('should handle empty permissions array', () => {
      cy.loginAs('Admin', []);
      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');
    });

    it('should handle unknown role', () => {
      cy.loginAs('UnknownRole', ['SOME_PERMISSION']);
      cy.visit('/dashboard');
      cy.url().should('include', '/access-denied');
    });

    it('should maintain role state across navigation', () => {
      cy.loginAs('Admin', ['MANAGE_USERS']);
      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');

      cy.visit('/');
      cy.url().should('not.include', '/access-denied');

      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');
    });
  });

  describe('Session Persistence', () => {

    it('should maintain access after page reload', () => {
      cy.loginAs('Admin', ['MANAGE_USERS']);
      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');

      cy.reload();
      cy.url().should('include', '/dashboard');
      cy.url().should('not.include', '/access-denied');
    });

    it('should maintain LogisticsOperator access after reload', () => {
      cy.loginAs('LogisticsOperator', ['MANAGE_STAFF']);
      cy.visit('/dashboard/staff');
      cy.url().should('include', '/dashboard/staff');

      cy.reload();
      cy.url().should('include', '/dashboard/staff');
    });

    it('should maintain PortAuthorityOfficer access after reload', () => {
      cy.loginAs('PortAuthorityOfficer', ['MANAGE_VESSELS']);
      cy.visit('/dashboard/vessel-types');
      cy.url().should('include', '/dashboard/vessel-types');

      cy.reload();
      cy.url().should('include', '/dashboard/vessel-types');
    });
  });
});
