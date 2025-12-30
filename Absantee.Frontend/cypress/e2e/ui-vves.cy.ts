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

const mockVVNs = [
  {
    id: 3,
    vesselId: '3',
    vesselName: 'Maersk Line',
    estimatedArrival: '2026-12-01T08:00:00.000Z',
    estimatedDeparture: '2026-12-01T20:00:00.000Z',
    assignedDockId: 'DOCK-3',
    status: 'Approved'
  },
  {
    id: 4,
    vesselId: '4',
    vesselName: 'CMA CGM',
    estimatedArrival: '2026-12-02T09:00:00.000Z',
    estimatedDeparture: '2026-12-02T21:00:00.000Z',
    assignedDockId: 'DOCK-4',
    status: 'Approved'
  }
];

describe('US 4.1.7 - VVE Creation UI', () => {
  beforeEach(() => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/vessel-visit-executions*`, []).as('getVves');
    cy.intercept('GET', '**/api/VesselVisitNotification/approved', [
      {
        id: 3,
        vesselId: 'VSL-003',
        vesselName: 'Maersk Line',
        berth: 'DOCK-3',
        expectedArrival: '2025-12-30T08:00:00Z',
        expectedDeparture: '2025-12-30T20:00:00Z'
      },
      {
        id: 4,
        vesselId: 'VSL-004',
        vesselName: 'CMA CGM',
        berth: 'DOCK-4',
        expectedArrival: '2025-12-31T09:00:00Z',
        expectedDeparture: '2025-12-31T21:00:00Z'
      }
    ]).as('getApprovedVVNs');
    cy.visit('/dashboard/vessel-visit-executions');
    cy.wait('@getVves');
  });

  it('shows Create VVE button and opens form', () => {
    cy.contains('Vessel Visit Executions', { timeout: 8000 }).should('exist');
    cy.get('button.create-toggle').contains('Create New VVE').click();
    cy.get('.vve-inline-form').should('be.visible');
    cy.get('select#vvnSelect').should('exist');
  });

  it('shows notes field as optional', () => {
    cy.get('button.create-toggle').contains('Create New VVE').click();

    cy.get('textarea[formControlName="notes"]').should('exist');
    cy.get('label').contains('Notes').should('not.contain', '*');
  });
});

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

export {};

