const utilizationData = [
  {
    resourceType: 'crane',
    resourceId: 'CR-01',
    numberOfOperations: 3,
    totalAllocatedMinutes: 180,
    totalAllocatedHours: 3,
    operations: [
      {
        planName: 'Plan Orion',
        vesselName: 'Orion',
        operationType: 'LOAD',
        startTime: '2026-11-01T08:00:00.000Z',
        endTime: '2026-11-01T09:00:00.000Z',
        durationMinutes: 60
      }
    ]
  },
  {
    resourceType: 'dock',
    resourceId: 'D-1',
    numberOfOperations: 2,
    totalAllocatedMinutes: 120,
    totalAllocatedHours: 2,
    operations: [
      {
        planName: 'Plan Borealis',
        vesselName: 'Borealis',
        operationType: 'UNLOAD',
        startTime: '2026-11-02T10:00:00.000Z',
        endTime: '2026-11-02T11:00:00.000Z',
        durationMinutes: 60
      }
    ]
  }
];

describe('US 4.1.6 - Resource Utilization UI', () => {
  beforeEach(() => {
    cy.loginAs('LogisticsOperator', ['MANAGE_OPERATIONS']);
  });

  it('loads utilization data after search', () => {
    cy.intercept('GET', '**/api/resource-utilization*', utilizationData).as('getUtilization');

    cy.visit('/resource-utilization');
    cy.contains('button', 'Search Utilization').click();

    cy.wait('@getUtilization');

    cy.contains('Resource Details').should('be.visible');
    cy.contains('CR-01').should('be.visible');
    cy.contains('D-1').should('be.visible');
    cy.contains('.summary-card', 'Total Resources').should('contain', '2');

    cy.get('mat-expansion-panel-header').first().click();
    cy.contains('Plan Orion').should('be.visible');
  });

  it('shows empty state when no data is returned', () => {
    cy.intercept('GET', '**/api/resource-utilization*', []).as('getUtilization');

    cy.visit('/resource-utilization');
    cy.contains('button', 'Search Utilization').click();

    cy.wait('@getUtilization');
    cy.contains('No Resource Utilization Data Found').should('be.visible');
  });
});

export {};
