const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

const mockResourceData = {
  resourceType: 'crane',
  resourceId: 'CRANE-01',
  totalAllocatedTime: 156.5,
  operationCount: 23,
  utilizationRate: 78.25,
  period: {
    startDate: '2026-12-01T00:00:00Z',
    endDate: '2026-12-31T23:59:59Z'
  },
  unit: 'hours'
};

const mockSummaryData = [
  {
    resourceId: 'CRANE-01',
    totalAllocatedTime: 156.5,
    operationCount: 23,
    utilizationRate: 78.25,
    workloadStatus: 'Normal'
  },
  {
    resourceId: 'CRANE-02',
    totalAllocatedTime: 198.2,
    operationCount: 31,
    utilizationRate: 92.10,
    workloadStatus: 'Overloaded'
  },
  {
    resourceId: 'CRANE-03',
    totalAllocatedTime: 45.8,
    operationCount: 8,
    utilizationRate: 21.28,
    workloadStatus: 'Underutilized'
  }
];

describe('US 4.1.6 - Resource Allocation UI Tests', () => {
  it.skip('placeholder - UI component not yet implemented', () => {
    // When UI is ready, remove .skip from tests
  });

  it.skip('should display Resource Utilization section', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', []).as('getSummary');

    cy.visit('/dashboard');
    cy.contains('Resource Utilization').should('be.visible');
    cy.contains('Resource Utilization').click();
    cy.url().should('include', '/resource-utilization');
  });

  it.skip('should show resource type selector', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').should('be.visible');
    cy.get('[data-cy=resource-type-select]').click();
    cy.contains('Cranes').should('be.visible');
    cy.contains('Docks').should('be.visible');
    cy.contains('Staff').should('be.visible');
  });

  it.skip('should show date range picker', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=start-date]').should('be.visible');
    cy.get('[data-cy=end-date]').should('be.visible');
    cy.get('[data-cy=start-date]').should('have.attr', 'type', 'date');
    cy.get('[data-cy=end-date]').should('have.attr', 'type', 'date');
  });

  it.skip('should display summary table for cranes', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=resource-table]').should('be.visible');
    cy.contains('th', 'Resource ID').should('be.visible');
    cy.contains('th', 'Allocated Time').should('be.visible');
    cy.contains('th', 'Operations').should('be.visible');
    cy.contains('th', 'Utilization').should('be.visible');
    cy.contains('th', 'Status').should('be.visible');
  });

  it.skip('should display all cranes in summary table', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.contains('CRANE-01').should('be.visible');
    cy.contains('CRANE-02').should('be.visible');
    cy.contains('CRANE-03').should('be.visible');
  });

  it.skip('should display allocated time in hours', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.contains('156.5 hours').should('be.visible');
    cy.contains('198.2 hours').should('be.visible');
    cy.contains('45.8 hours').should('be.visible');
  });

  it.skip('should display operation count', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=resource-row-0]').within(() => {
      cy.contains('23').should('be.visible');
    });
  });

  it.skip('should display utilization rate as percentage', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.contains('78.25%').should('be.visible');
    cy.contains('92.10%').should('be.visible');
    cy.contains('21.28%').should('be.visible');
  });

  it.skip('should show workload status badges', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=status-badge-normal]').should('be.visible');
    cy.get('[data-cy=status-badge-overloaded]').should('be.visible');
    cy.get('[data-cy=status-badge-underutilized]').should('be.visible');
  });

  it.skip('should highlight overloaded resources in red', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=resource-row-1]').should('have.class', 'overloaded');
    cy.get('[data-cy=status-badge-overloaded]').should('have.class', 'badge-danger');
  });

  it.skip('should highlight underutilized resources in yellow', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=resource-row-2]').should('have.class', 'underutilized');
    cy.get('[data-cy=status-badge-underutilized]').should('have.class', 'badge-warning');
  });

  it.skip('should allow viewing details for specific resource', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');
    cy.intercept('GET', apiBase + '/resources/allocation?*', mockResourceData).as('getDetails');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=view-details-CRANE-01]').click();
    cy.wait('@getDetails');

    cy.get('[data-cy=resource-details]').should('be.visible');
    cy.contains('CRANE-01 Details').should('be.visible');
  });

  it.skip('should filter by date range', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=start-date]').type('2026-12-01');
    cy.get('[data-cy=end-date]').type('2026-12-15');
    cy.get('[data-cy=apply-filter]').click();

    cy.wait('@getSummary').its('request.url').should('include', 'startDate=2026-12-01');
  });

  it.skip('should validate date range', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=start-date]').type('2026-12-31');
    cy.get('[data-cy=end-date]').type('2026-12-01');
    cy.get('[data-cy=apply-filter]').click();

    cy.get('[data-cy=date-error]').should('be.visible');
    cy.contains('End date must be after start date').should('be.visible');
  });

  it.skip('should show utilization chart', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=utilization-chart]').should('be.visible');
  });

  it.skip('should toggle between table and chart view', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=view-chart]').click();
    cy.get('[data-cy=utilization-chart]').should('be.visible');
    cy.get('[data-cy=resource-table]').should('not.be.visible');

    cy.get('[data-cy=view-table]').click();
    cy.get('[data-cy=resource-table]').should('be.visible');
    cy.get('[data-cy=utilization-chart]').should('not.be.visible');
  });

  it.skip('should support export to CSV', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');
    cy.intercept('GET', apiBase + '/resources/allocation/export*', 'resource,time\nCRANE-01,156.5').as('exportData');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=export-csv]').click();
    cy.wait('@exportData');
  });

  it.skip('should support export to PDF', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=export-pdf]').click();
  });

  it.skip('should show breakdown by VVN in details view', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');
    cy.intercept('GET', apiBase + '/resources/allocation?*includeBreakdown=true*', {
      ...mockResourceData,
      breakdown: [
        { vvnId: 1, vesselName: 'MSC Mediterranean', allocatedTime: 45.5 },
        { vvnId: 2, vesselName: 'Maersk Explorer', allocatedTime: 62.3 },
        { vvnId: 3, vesselName: 'CMA CGM Atlantic', allocatedTime: 48.7 }
      ]
    }).as('getDetailsWithBreakdown');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=view-details-CRANE-01]').click();
    cy.wait('@getDetailsWithBreakdown');

    cy.get('[data-cy=breakdown-table]').should('be.visible');
    cy.contains('MSC Mediterranean').should('be.visible');
    cy.contains('45.5 hours').should('be.visible');
  });

  it.skip('should show empty state when no data', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', []).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.contains('No data available').should('be.visible');
    cy.contains('No resources have been allocated in this period').should('be.visible');
  });

  it.skip('should handle loading state', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', {
      delay: 2000,
      statusCode: 200,
      body: mockSummaryData
    }).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');

    cy.get('[data-cy=loading-spinner]').should('be.visible');
    cy.wait('@getSummary');
    cy.get('[data-cy=loading-spinner]').should('not.exist');
  });

  it.skip('should handle API errors gracefully', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', {
      statusCode: 500,
      body: { message: 'Internal server error' }
    }).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=error-alert]').should('be.visible');
    cy.contains('Failed to load resource data').should('be.visible');
  });

  it.skip('should refresh data when clicking refresh button', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', apiBase + '/resources/allocation/summary*', mockSummaryData).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.wait('@getSummary');

    cy.get('[data-cy=refresh-data]').click();
    cy.wait('@getSummary');

    cy.contains('Data refreshed').should('be.visible');
  });

  it.skip('should show comparison with previous period', () => {
    cy.loginAs('LogisticsOperator');
    const dataWithComparison = mockSummaryData.map((item, index) => ({
      ...item,
      previousPeriodTime: index === 0 ? 140.2 : index === 1 ? 185.5 : 52.3,
      changePercentage: index === 0 ? 11.6 : index === 1 ? 6.8 : -12.4
    }));

    cy.intercept('GET', apiBase + '/resources/allocation/summary*', dataWithComparison).as('getSummary');

    cy.visit('/dashboard/resource-utilization');
    cy.get('[data-cy=resource-type-select]').select('Cranes');
    cy.get('[data-cy=compare-with-previous]').check();
    cy.wait('@getSummary');

    cy.get('[data-cy=change-indicator-positive]').should('be.visible');
    cy.get('[data-cy=change-indicator-negative]').should('be.visible');
    cy.contains('+11.6%').should('be.visible');
  });
});

export {};

