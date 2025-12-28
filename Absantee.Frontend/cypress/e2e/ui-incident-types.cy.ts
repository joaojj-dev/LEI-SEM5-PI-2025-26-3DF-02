const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

const parent = {
  id: 'parent-1',
  code: 'T-INC001',
  name: 'Environmental Conditions',
  severity: 'Major',
  description: 'Root type',
  parentIncidentTypeId: null
};

const child = {
  id: 'child-1',
  code: 'T-INC002',
  name: 'Fog',
  severity: 'Minor',
  description: 'Subtype',
  parentIncidentTypeId: 'parent-1'
};

describe('UI - Incident Types (US 4.1.12)', () => {
  beforeEach(() => {
    cy.loginAs('Admin'); // role allowed by route guard
    cy.intercept('GET', `${apiBase}/incident-types*`, (req) => {
      req.reply([parent, child]);
    }).as('getIncidentTypes');
    cy.visit('/dashboard/incident-types');
    cy.wait('@getIncidentTypes');
  });

  it('renders hierarchy, filters by severity/parent/search, and shows badges', () => {
    cy.contains('h2', 'Incident Types', { timeout: 8000 }).should('exist');
    cy.contains(parent.code, { timeout: 8000 }).should('exist');
    cy.contains(child.code).should('exist');
    cy.get('.badge').contains(parent.severity).should('exist');

    // Filter severity to Minor -> only child remains
    cy.get('.filters-panel .filter').eq(1).find('select').select('Minor');
    cy.contains('.tree .node-row strong', child.code, { timeout: 8000 }).should('exist');
    cy.contains('.tree .node-row strong', parent.code).should('not.exist');

    // Reset severity to All to bring back parent for search test
    cy.get('.filters-panel .filter').eq(1).find('select').select('All');
    cy.contains('.tree .node-row strong', parent.code, { timeout: 8000 }).should('exist');

    // Search by description text
    cy.get('input[placeholder="Code, name or description"]').clear().type('root');
    cy.contains('.desc', 'Root type', { timeout: 8000 }).should('exist');

    // Filter by parent dropdown
    cy.get('.filters-panel .filter').first().find('select').select('all');
    cy.contains(parent.code).should('be.visible');
    cy.contains(child.code).should('be.visible');
  });

  it('shows error when delete parent with child', () => {
    cy.intercept('DELETE', `${apiBase}/incident-types/${parent.code}`, {
      statusCode: 409,
      body: { message: 'Cannot delete an incident type that has child types.' }
    }).as('deleteParent');

    cy.on('window:confirm', () => true);
    cy.contains('strong', parent.code)
      .parents('.node-row')
      .find('button.btn-danger')
      .click();
    cy.wait('@deleteParent');
    cy.contains('Cannot delete an incident type that has child types').should('be.visible');
  });
});
