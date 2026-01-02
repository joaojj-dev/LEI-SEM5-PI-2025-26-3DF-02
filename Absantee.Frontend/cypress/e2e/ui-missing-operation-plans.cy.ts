const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

const mockMissingVVNs = [
  {
    id: 1,
    vesselId: 'VVN-001',
    vesselName: 'MSC Mediterranean',
    expectedArrival: '2026-12-10T08:00:00Z',
    expectedDeparture: '2026-12-10T20:00:00Z',
    berth: 'DOCK-1',
    status: 'Approved'
  },
  {
    id: 2,
    vesselId: 'VVN-002',
    vesselName: 'Maersk Explorer',
    expectedArrival: '2026-12-10T12:00:00Z',
    expectedDeparture: '2026-12-10T22:00:00Z',
    berth: 'DOCK-2',
    status: 'Approved'
  }
];

describe('US 4.1.5 - Missing Operation Plans UI Tests', () => {
  // ⚠️ IMPORTANT: These tests are currently SKIPPED because the UI component
  // is not yet implemented. Once the frontend is ready, remove .skip to enable tests.

  it.skip('placeholder - UI component not yet implemented', () => {
    // When UI is ready, replace all it.skip with it and remove this placeholder
  });

  it.skip('should display Missing Plans section in navigation', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, []).as('getMissingPlans');

    cy.visit('/dashboard');

    // Verify Missing Plans menu item exists
    cy.contains('Missing Plans').should('be.visible');
    cy.contains('Missing Plans').click();

    cy.url().should('include', '/missing-plans');
  });

  it.skip('should show empty state when no missing plans', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, []).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.contains('No missing operation plans').should('be.visible');
    cy.contains('All VVNs have operation plans').should('be.visible');
  });

  it.skip('should display list of VVNs without operation plans', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    // Verify table/list is displayed
    cy.get('[data-cy=missing-plans-list]').should('be.visible');

    // Verify both VVNs are shown
    cy.contains('MSC Mediterranean').should('be.visible');
    cy.contains('Maersk Explorer').should('be.visible');

    // Verify key fields are displayed
    cy.contains('VVN-001').should('be.visible');
    cy.contains('DOCK-1').should('be.visible');
  });

  it.skip('should display VVN details in table format', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    // Verify table headers
    cy.contains('th', 'Vessel ID').should('be.visible');
    cy.contains('th', 'Vessel Name').should('be.visible');
    cy.contains('th', 'Expected Arrival').should('be.visible');
    cy.contains('th', 'Berth').should('be.visible');
    cy.contains('th', 'Actions').should('be.visible');
  });

  it.skip('should filter missing plans by date', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    // Use date filter
    cy.get('[data-cy=date-filter]').type('2026-12-10');

    cy.wait('@getMissingPlans').its('request.url').should('include', 'date=2026-12-10');
  });

  it.skip('should show count of missing plans', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    // Verify count badge/indicator
    cy.get('[data-cy=missing-plans-count]').should('contain', '2');
    cy.contains('2 VVNs without operation plans').should('be.visible');
  });

  it.skip('should show Regenerate Plans button', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    // Verify regenerate button exists
    cy.get('[data-cy=regenerate-plans-btn]').should('be.visible');
    cy.get('[data-cy=regenerate-plans-btn]').should('contain', 'Regenerate Plans');
  });

  it.skip('should open regenerate dialog when button clicked', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();

    // Verify dialog is displayed
    cy.get('[data-cy=regenerate-dialog]').should('be.visible');
    cy.contains('Regenerate Operation Plans').should('be.visible');
  });

  it.skip('should show algorithm selection in regenerate dialog', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();

    // Verify algorithm dropdown
    cy.get('[data-cy=algorithm-select]').should('be.visible');
    cy.get('[data-cy=algorithm-select]').click();

    // Verify algorithm options
    cy.contains('FCFS').should('be.visible');
    cy.contains('Priority').should('be.visible');
    cy.contains('Shortest Job').should('be.visible');
    cy.contains('Round Robin').should('be.visible');
  });

  it.skip('should show date selector in regenerate dialog', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();

    // Verify date picker
    cy.get('[data-cy=regenerate-date]').should('be.visible');
    cy.get('[data-cy=regenerate-date]').should('have.attr', 'type', 'date');
  });

  it.skip('should check for existing plans before regenerating', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('GET', `${apiBase}/operation-plans/check-existing?date=2026-12-10`, {
      existingPlansCount: 3,
      totalVVNsCount: 5,
      missingPlansCount: 2
    }).as('checkExisting');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();
    cy.get('[data-cy=regenerate-date]').type('2026-12-10');

    cy.wait('@checkExisting');

    // Should show warning about existing plans
    cy.contains('3 existing plans will be overwritten').should('be.visible');
  });

  it.skip('should show warning about overwriting existing plans', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('GET', `${apiBase}/operation-plans/check-existing*`, {
      existingPlansCount: 2,
      totalVVNsCount: 2,
      missingPlansCount: 0
    }).as('checkExisting');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();
    cy.get('[data-cy=regenerate-date]').type('2026-12-10');

    cy.wait('@checkExisting');

    // Verify warning message
    cy.get('[data-cy=overwrite-warning]').should('be.visible');
    cy.contains('This will overwrite all existing operation plans for this date').should('be.visible');

    // Verify confirmation checkbox
    cy.get('[data-cy=confirm-overwrite]').should('be.visible');
    cy.get('[data-cy=confirm-overwrite]').should('not.be.checked');
  });

  it.skip('should require confirmation checkbox for overwrite', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('GET', `${apiBase}/operation-plans/check-existing*`, {
      existingPlansCount: 2,
      totalVVNsCount: 2,
      missingPlansCount: 0
    }).as('checkExisting');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();
    cy.get('[data-cy=regenerate-date]').type('2026-12-10');
    cy.get('[data-cy=algorithm-select]').select('FCFS');

    cy.wait('@checkExisting');

    // Try to submit without confirmation
    cy.get('[data-cy=confirm-regenerate-btn]').should('be.disabled');

    // Check confirmation
    cy.get('[data-cy=confirm-overwrite]').check();
    cy.get('[data-cy=confirm-regenerate-btn]').should('not.be.disabled');
  });

  it.skip('should successfully regenerate plans', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('POST', `${apiBase}/operation-plans/regenerate`, {
      plansGenerated: 2,
      algorithm: 'FCFS',
      regenerationDate: '2026-12-10T00:00:00Z',
      warnings: []
    }).as('regeneratePlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();
    cy.get('[data-cy=regenerate-date]').type('2026-12-10');
    cy.get('[data-cy=algorithm-select]').select('FCFS');
    cy.get('[data-cy=confirm-regenerate-btn]').click();

    cy.wait('@regeneratePlans').its('request.body').should('deep.include', {
      date: '2026-12-10',
      algorithm: 'FCFS',
      overwriteExisting: false
    });

    // Verify success message
    cy.contains('Operation plans generated successfully').should('be.visible');
    cy.contains('2 plans created').should('be.visible');
  });

  it.skip('should show loading state during regeneration', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('POST', `${apiBase}/operation-plans/regenerate`, {
      delay: 2000,
      statusCode: 200,
      body: { plansGenerated: 2, algorithm: 'FCFS' }
    }).as('regeneratePlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();
    cy.get('[data-cy=regenerate-date]').type('2026-12-10');
    cy.get('[data-cy=algorithm-select]').select('FCFS');
    cy.get('[data-cy=confirm-regenerate-btn]').click();

    // Verify loading indicator
    cy.get('[data-cy=regenerate-loading]').should('be.visible');
    cy.contains('Generating plans...').should('be.visible');

    // Button should be disabled
    cy.get('[data-cy=confirm-regenerate-btn]').should('be.disabled');
  });

  it.skip('should refresh missing plans list after regeneration', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('POST', `${apiBase}/operation-plans/regenerate`, {
      plansGenerated: 2,
      algorithm: 'FCFS'
    }).as('regeneratePlans');

    // After regeneration, return empty list
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, []).as('getMissingPlansAfter');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();
    cy.get('[data-cy=regenerate-date]').type('2026-12-10');
    cy.get('[data-cy=algorithm-select]').select('FCFS');
    cy.get('[data-cy=confirm-regenerate-btn]').click();

    cy.wait('@regeneratePlans');
    cy.wait('@getMissingPlansAfter');

    // Verify empty state is now shown
    cy.contains('No missing operation plans').should('be.visible');
  });

  it.skip('should handle regeneration errors gracefully', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('POST', `${apiBase}/operation-plans/regenerate`, {
      statusCode: 400,
      body: { message: 'Invalid algorithm selected' }
    }).as('regeneratePlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();
    cy.get('[data-cy=regenerate-date]').type('2026-12-10');
    cy.get('[data-cy=algorithm-select]').select('FCFS');
    cy.get('[data-cy=confirm-regenerate-btn]').click();

    cy.wait('@regeneratePlans');

    // Verify error message
    cy.get('[data-cy=error-alert]').should('be.visible');
    cy.contains('Invalid algorithm selected').should('be.visible');
  });

  it.skip('should show individual generate plan button for each VVN', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    // Verify individual action buttons
    cy.get('[data-cy=vvn-row-1]').within(() => {
      cy.get('[data-cy=generate-single-plan]').should('be.visible');
      cy.get('[data-cy=generate-single-plan]').should('contain', 'Generate Plan');
    });
  });

  it.skip('should allow generating plan for single VVN', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('POST', `${apiBase}/operation-plans`, {
      statusCode: 201,
      body: { id: 'op-123', vvnId: 1 }
    }).as('createPlan');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=vvn-row-1]').within(() => {
      cy.get('[data-cy=generate-single-plan]').click();
    });

    // Should open single plan dialog
    cy.get('[data-cy=single-plan-dialog]').should('be.visible');
    cy.contains('Generate Plan for MSC Mediterranean').should('be.visible');
  });

  it.skip('should display metadata after regeneration', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');
    cy.intercept('POST', `${apiBase}/operation-plans/regenerate`, {
      plansGenerated: 2,
      algorithm: 'FCFS',
      regenerationDate: '2026-12-10T10:30:00Z',
      author: 'LogisticsOperator'
    }).as('regeneratePlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    cy.get('[data-cy=regenerate-plans-btn]').click();
    cy.get('[data-cy=regenerate-date]').type('2026-12-10');
    cy.get('[data-cy=algorithm-select]').select('FCFS');
    cy.get('[data-cy=confirm-regenerate-btn]').click();

    cy.wait('@regeneratePlans');

    // Verify metadata is displayed
    cy.contains('Algorithm: FCFS').should('be.visible');
    cy.contains('Generated by: LogisticsOperator').should('be.visible');
    cy.contains('Date: 2026-12-10').should('be.visible');
  });

  it.skip('should support exporting missing plans list', () => {
    cy.loginAs('LogisticsOperator');
    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, mockMissingVVNs).as('getMissingPlans');

    cy.visit('/dashboard/missing-plans');
    cy.wait('@getMissingPlans');

    // Verify export button
    cy.get('[data-cy=export-missing-plans]').should('be.visible');
    cy.get('[data-cy=export-missing-plans]').click();

    // Verify export format options
    cy.contains('Export as CSV').should('be.visible');
    cy.contains('Export as PDF').should('be.visible');
  });
});

export {};

