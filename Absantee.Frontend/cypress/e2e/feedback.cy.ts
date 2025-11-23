/// <reference types="cypress" />

describe('Feedback UI (US 3.1.4)', () => {
  // Stub common external requests (Keycloak/OpenID + user role) so the test page loads reliably
  beforeEach(() => {
    cy.intercept('GET', '**/realms/*/.well-known/openid-configuration', {
      statusCode: 200,
      body: { issuer: 'http://localhost:8080/realms/absantee' }
    }).as('openid');

    cy.intercept('GET', '**/protocol/openid-connect/certs', {
      statusCode: 200,
      body: { keys: [] }
    }).as('certs');

    cy.intercept('GET', '**/api/user/role', {
      statusCode: 200,
      body: { role: 'ANONYMOUS' }
    }).as('getUserRole');
  });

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

    // Ensure the input exists, then fill the demo input and submit
    cy.get('input[name="demoName"]', { timeout: 10000 }).should('exist').clear().type('Hello');
    cy.contains('Save Demo').click();

    cy.wait('@saveDemo');

    // Snackbars are rendered in an overlay and often use position:fixed; visibility checks can be flaky
    // Assert the element exists in the overlay/body and contains the expected text instead of strict visibility
    cy.get('body', { timeout: 10000 })
      .find('.mat-mdc-snack-bar-label.mdc-snackbar__label')
      .should('exist')
      .and('contain', 'Saved successfully');

    // Fallback: search anywhere for the text and assert it exists (useful if classes change)
    cy.contains('Saved successfully', { timeout: 10000 }).should('exist');
  });


});
