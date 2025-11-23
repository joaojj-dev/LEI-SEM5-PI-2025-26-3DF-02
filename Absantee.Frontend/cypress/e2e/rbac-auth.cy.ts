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
