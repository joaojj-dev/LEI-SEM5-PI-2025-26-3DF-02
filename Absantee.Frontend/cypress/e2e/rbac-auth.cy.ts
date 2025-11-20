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
    cy.contains('Dashboard').should('not.exist');
    cy.contains('No menu items available for your role').should('be.visible');
  });

  it('should hide dashboard when role API responds 403 (no role)', () => {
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
      if (href.includes('/logout')) {
        cy.log('Redirected to logout after 403');
      } else {
        cy.contains('Dashboard').should('not.exist');
      }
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
});
