/// <reference types="cypress" />

describe('Feedback UI (US 3.1.4)', () => {
  it('shows validation errors on empty snackbar-test page', () => {
    // Open the snackbar test page where a demo form exists
    cy.visit('/snackbar-test');

    // Try to trigger a validation error by clicking the button
    cy.contains('Trigger Validation Error').click();

    // Expect a field error to be visible
    cy.get('.field-error').should('be.visible');
  });

  it('shows success toast after successful action', () => {
    cy.intercept('POST', '**/api/demo/save', {
      statusCode: 200,
      body: { success: true, message: 'Saved successfully' }
    }).as('saveDemo');

    cy.visit('/snackbar-test');

    // Fill the demo input and submit
    cy.get('input[name="demoName"]').clear().type('Hello');
    cy.contains('Save Demo').click();

    // Loading indicator should appear
    cy.get('.spinner').should('exist');

    cy.wait('@saveDemo');

    // After save, custom toast should be visible
    cy.get('body').contains('Saved successfully').should('be.visible');
  });

  it('shows API error as user-friendly message', () => {
    cy.intercept('POST', '**/api/demo/save', {
      statusCode: 500,
      body: { success: false, message: 'Internal server error' }
    }).as('saveFail');

    cy.visit('/snackbar-test');
    cy.get('input[name="demoName"]').clear().type('Hello');
    cy.contains('Save Demo').click();

    cy.wait('@saveFail');

    // Expect a visible error toast
    cy.get('body').contains('Internal server error').should('be.visible');
  });
});

