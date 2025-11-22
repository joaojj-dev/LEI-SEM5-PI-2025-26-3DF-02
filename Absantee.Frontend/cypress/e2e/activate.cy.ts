/// <reference types="cypress" />

describe('Activation Flow (US 3.2.6)', () => {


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
      // Ensure the message matches the app's displayed text used in assertions
      body: { message: 'Token de ativação inválido', details: { isExpired: true } }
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

