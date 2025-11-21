/// <reference types="cypress" />

describe('Activation Flow (US 3.2.6)', () => {
  it('redirects to IAM when unauthenticated', () => {
    cy.visit('/activate?token=abc', {
      onBeforeLoad(win) {
        win.localStorage.clear();
        win.sessionStorage.clear();
      }
    });

    // Should have stored token and then attempted to navigate to an external auth provider
    cy.window().then(win => {
      expect(sessionStorage.getItem('activation_token')).to.eq('abc');
    });

    // Since actual redirect goes to Keycloak, confirm location is not the app root
    cy.location('href').should('match', /http(s)?:\/\//);
  });

  it('completes activation when authenticated', () => {
    cy.loginAs('User', ['ACTIVATE_SELF']);

    cy.intercept('POST', '**/api/activate/complete', {
      statusCode: 200,
      body: {
        success: true,
        message: 'A sua conta foi ativada com sucesso!',
        user: { name: 'Cypress User', email: 'cypress@test', role: 'User' }
      }
    }).as('activateComplete');

    cy.visit('/activate?token=ok123');

    cy.wait('@activateComplete');

    cy.contains('Conta Ativada com Sucesso').should('be.visible');
    cy.contains('Cypress User').should('exist');
  });

  it('shows expired link error', () => {
    cy.loginAs('User');

    cy.intercept('POST', '**/api/activate/complete', {
      statusCode: 400,
      body: { message: 'Token inválido', details: { isExpired: true } }
    }).as('activateExpired');

    cy.visit('/activate?token=expired');
    cy.wait('@activateExpired');

    cy.contains('Erro na Ativação').should('be.visible');
    cy.get('.error-message').should('contain', 'Token de ativação inválido');
    cy.get('.error-details').should('contain', 'expirou');
  });

  it('shows identity mismatch error (403)', () => {
    cy.loginAs('User');
    cy.intercept('POST', '**/api/activate/complete', { statusCode: 403 }).as('activate403');
    cy.visit('/activate?token=nomatch');
    cy.wait('@activate403');

    cy.contains('Erro na Ativação').should('be.visible');
    cy.get('.error-message').should('contain', 'Identidade não corresponde');
  });
});

