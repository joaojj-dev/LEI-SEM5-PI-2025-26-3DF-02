const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

const vves = [
  {
    id: 'vve-1',
    vveId: 'VVE-1',
    vvnId: 1,
    vesselId: '1',
    vesselName: 'MSC Vessel',
    actualArrival: '2026-11-28T09:00:00.000Z',
    actualDeparture: '2026-11-28T20:05:00.000Z',
    berth: 'DOCK-1',
    createdBy: 'Admin',
    lastModifiedAt: '2026-11-28T20:10:00.000Z',
    lastModifiedBy: 'Admin',
    status: 'Completed',
    totalTurnaroundMinutes: 665,
    berthOccupancyMinutes: 600,
    waitingForBerthMinutes: 30,
    arrivalDelayMinutes: 15,
    departureDelayMinutes: 5,
    operationsDelayMinutes: 0
  },
  {
    id: 'vve-2',
    vveId: 'VVE-2',
    vvnId: 2,
    vesselId: '2',
    vesselName: 'Evergreen',
    actualArrival: '2026-11-29T10:00:00.000Z',
    actualDeparture: null,
    berth: 'DOCK-2',
    createdBy: 'Operator',
    status: 'In Progress',
    totalTurnaroundMinutes: null,
    berthOccupancyMinutes: null,
    waitingForBerthMinutes: 45,
    arrivalDelayMinutes: -5,
    departureDelayMinutes: null,
    operationsDelayMinutes: 10
  }
];

describe('UI - Vessel Visit Executions (US 4.1.10 & 4.1.11)', () => {
  beforeEach(() => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/vessel-visit-executions*`, (req) => {
      req.reply(vves);
    }).as('getVves');
    cy.visit('/dashboard/vessel-visit-executions');
    cy.wait('@getVves');
  });

  it('applies filters and renders metrics/table', () => {
    cy.contains('Vessel Visit Executions', { timeout: 8000 }).should('exist');
    cy.get('.metrics-grid .metric-card').should('have.length.greaterThan', 0);
    cy.get('.list-table tbody tr').should('have.length', 2);

    // Set filters and click Apply; assert query params hit API
    cy.intercept('GET', `${apiBase}/vessel-visit-executions*`).as('filterCall');
    cy.get('input[placeholder="Vessel"]').clear().type('msc');
    cy.get('.actions select').first().select('Completed');
    cy.get('button.search-btn').click();
    cy.wait('@filterCall').its('request.url').should('include', 'status=Completed');
  });

  it('shows Complete button for In Progress and locks it for Completed', () => {
    cy.get('.list-table tbody tr').contains('In Progress').parents('tr').within(() => {
      cy.get('button.maintenance-btn').should('exist');
    });
    cy.get('.list-table tbody tr').contains('Completed').parents('tr').within(() => {
      cy.get('button.maintenance-btn').should('not.exist');
    });
  });

  it('shows empty state when no results', () => {
    cy.intercept('GET', `${apiBase}/vessel-visit-executions*`, []).as('empty');
    cy.get('button.search-btn').click();
    cy.wait('@empty');
    cy.contains('No vessel visit executions yet.').should('be.visible');
  });
});
