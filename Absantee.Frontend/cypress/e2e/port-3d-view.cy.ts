/// <reference types="cypress" />

describe('Port 3D View (US 3.3.1 / 3.3.2)', () => {
  it('should render dock and storage counts from backend', () => {
    cy.loginAs('Admin', ['MANAGE_VESSELS']);

    cy.intercept('GET', '**/api/dock', {
      statusCode: 200,
      body: [{ id: 1 }, { id: 2 }]
    }).as('getDocks');

    cy.intercept('GET', '**/api/StorageArea', {
      statusCode: 200,
      body: [{ id: 1 }]
    }).as('getAreas');

    cy.visit('/port-3d-view');
    cy.wait(['@getDocks', '@getAreas']);
    cy.contains('Loaded: 2 docks, 1 storage areas').should('be.visible');
    cy.get('app-three-environment').should('exist');
  });

  it('should show error when backend fails', () => {
    cy.loginAs('Admin', ['MANAGE_VESSELS']);

    cy.intercept('GET', '**/api/dock', { statusCode: 500, body: 'error' }).as('getDocks');
    cy.intercept('GET', '**/api/StorageArea', { statusCode: 200, body: [] }).as('getAreas');

    cy.visit('/port-3d-view');
    cy.wait('@getDocks');
    cy.contains('Error loading port layout').should('be.visible');
  });
});
