// Custom Cypress commands
declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Simulate an authenticated user by stubbing tokens and intercepting the /api/user/role call.
       * @param role internal app role (e.g., 'Admin', 'User')
       * @param permissions array of permission strings
       */
      loginAs(role: string, permissions?: string[]): Chainable<void>;
    }
  }
}

Cypress.Commands.add('loginAs', (role: string, permissions: string[] = []) => {
  // Stub role call
  cy.intercept('GET', '**/api/user/role', {
    statusCode: 200,
    body: {
      userId: 1,
      externalId: 'ext',
      email: 'user@test.com',
      role,
      isActive: true,
      permissions
    }
  }).as('getUserRole');

  // Seed tokens so angular-oauth2-oidc considers the user authenticated
  cy.visit('/', {
    onBeforeLoad(win) {
      const expiresAt = Date.now() + 60 * 60 * 1000;
      win.localStorage.setItem('access_token', 'dummy-token');
      win.localStorage.setItem('id_token', 'dummy-id');
      win.localStorage.setItem('expires_at', expiresAt.toString());
    }
  });

  cy.wait('@getUserRole');
});

export {};
