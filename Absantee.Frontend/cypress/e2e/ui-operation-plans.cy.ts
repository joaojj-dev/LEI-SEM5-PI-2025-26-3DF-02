// Operation Plans UI tests
// Note: apiBase is configured in api tests file, reusing same configuration

const mockOperationPlan = {
  id: 'op-1',
  vvnId: 123,
  vesselName: 'MSC Test Vessel',
  craneAssignment: 'CRANE-01',
  startTime: '2026-12-05T10:00:00.000Z',
  endTime: '2026-12-05T18:00:00.000Z',
  staffAssignments: ['STAFF-001', 'STAFF-002'],
  status: 'Active',
  version: 1,
  operations: [
    {
      operationId: 'op-1-1',
      operationType: 'UNLOAD',
      containerId: 'CONT-001',
      scheduledStartTime: '2026-12-05T10:30:00.000Z',
      scheduledEndTime: '2026-12-05T12:00:00.000Z',
      status: 'Scheduled'
    }
  ],
  changeLogs: [
    {
      timestamp: '2026-12-01T10:00:00.000Z',
      author: 'Admin',
      reasonForChange: 'Initial plan creation',
      changedFields: ['all']
    }
  ]
};

describe('US 4.1.4 - Update Operation Plan UI', () => {
  // ⚠️ IMPORTANT: These tests are currently SKIPPED because the Operation Plans UI component
  // is not yet implemented. Once the frontend component is ready, remove .skip to enable tests.

  const apiBase =
    (Cypress.env('OEM_API') as string | undefined) ||
    (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
    'http://localhost:5010/api';

  it.skip('placeholder - UI component not yet implemented', () => {
    // When UI is ready, replace all it.skip with it and remove this placeholder
  });

  it.skip('displays Operation Plans list with edit option', () => {
    cy.contains('Operation Plans', { timeout: 8000 }).should('exist');
    cy.contains('MSC Test Vessel').should('be.visible');
    cy.get('button[title="Edit Operation Plan"]').should('exist');
  });

  it.skip('opens edit form when clicking edit button', () => {
    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('.operation-plan-edit-form').should('be.visible');
    cy.get('select#craneAssignment').should('exist');
    cy.get('input#startTime').should('exist');
    cy.get('input#endTime').should('exist');
    cy.get('textarea#reasonForChange').should('exist');
  });

  it.skip('populates form fields with current plan data', () => {
    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.wait('@getOperationPlan');
    cy.get('select#craneAssignment').should('have.value', 'CRANE-01');
    cy.get('input#startTime').should('not.be.empty');
    cy.get('input#endTime').should('not.be.empty');
  });

  it.skip('allows editing crane assignment field', () => {
    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 200,
      body: { ...mockOperationPlan, craneAssignment: 'CRANE-02' }
    }).as('updatePlan');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('CRANE-02');
    cy.get('textarea#reasonForChange').type('Crane maintenance required');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.wait('@updatePlan').its('request.body').should((body) => {
      expect(body.craneAssignment).to.eq('CRANE-02');
      expect(body.reasonForChange).to.include('Crane maintenance');
    });

    cy.contains('Operation Plan updated successfully').should('be.visible');
  });

  it.skip('allows editing start and end time fields', () => {
    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 200,
      body: {
        ...mockOperationPlan,
        startTime: '2026-12-05T11:00:00.000Z',
        endTime: '2026-12-05T19:00:00.000Z'
      }
    }).as('updatePlan');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('input#startTime').clear().type('2026-12-05T11:00');
    cy.get('input#endTime').clear().type('2026-12-05T19:00');
    cy.get('textarea#reasonForChange').type('Delayed vessel arrival');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.wait('@updatePlan').its('request.body').should((body) => {
      expect(body.startTime).to.include('11:00');
      expect(body.endTime).to.include('19:00');
    });
  });

  it.skip('allows editing staff assignments', () => {
    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 200,
      body: { ...mockOperationPlan, staffAssignments: ['STAFF-003', 'STAFF-004'] }
    }).as('updatePlan');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('button[title="Manage Staff"]').click();
    cy.get('select[multiple]#staffAssignments').select(['STAFF-003', 'STAFF-004']);
    cy.get('textarea#reasonForChange').type('Staff reassignment');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.wait('@updatePlan').its('request.body').should((body) => {
      expect(body.staffAssignments).to.include('STAFF-003');
      expect(body.staffAssignments).to.include('STAFF-004');
    });
  });

  it.skip('requires reason for change before submitting', () => {
    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('CRANE-03');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.get('textarea#reasonForChange:invalid').should('exist');
    cy.contains('Reason for change is required').should('be.visible');
  });

  it.skip('validates that end time is after start time', () => {
    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('input#startTime').clear().type('2026-12-05T18:00');
    cy.get('input#endTime').clear().type('2026-12-05T12:00'); // Before start
    cy.get('textarea#reasonForChange').type('Testing validation');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.contains('End time must be after start time').should('be.visible');
    cy.get('button[type="submit"]').should('be.disabled');
  });

  it.skip('displays warning dialog when conflicts are detected', () => {
    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 409,
      body: {
        inconsistencies: [
          {
            type: 'RESOURCE_CONFLICT',
            description: 'CRANE-02 is already assigned to another VVN during this time slot',
            affectedResources: ['CRANE-02'],
            relatedVVNs: ['VVN-456']
          }
        ],
        canProceedWithForce: true
      }
    }).as('updatePlanConflict');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('CRANE-02');
    cy.get('textarea#reasonForChange').type('Need this crane urgently');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.wait('@updatePlanConflict');

    cy.get('.conflict-warning-dialog').should('be.visible');
    cy.contains('Resource Conflicts Detected').should('be.visible');
    cy.contains('CRANE-02 is already assigned').should('be.visible');
    cy.contains('VVN-456').should('be.visible');
  });

  it.skip('allows proceeding with update after acknowledging conflicts', () => {
    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 409,
      body: {
        inconsistencies: [
          {
            type: 'STAFF_CONFLICT',
            description: 'STAFF-003 is assigned to overlapping operations',
            affectedResources: ['STAFF-003']
          }
        ],
        canProceedWithForce: true
      }
    }).as('updatePlanConflict');

    cy.intercept('PUT', `${apiBase}/operation-plans/123?force=true`, {
      statusCode: 200,
      body: { ...mockOperationPlan, staffAssignments: ['STAFF-003'] }
    }).as('forceUpdatePlan');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('button[title="Manage Staff"]').click();
    cy.get('select[multiple]#staffAssignments').select(['STAFF-003']);
    cy.get('textarea#reasonForChange').type('Override conflict - urgent');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.wait('@updatePlanConflict');

    cy.get('.conflict-warning-dialog').should('be.visible');
    cy.get('button').contains('Proceed Anyway').click();

    cy.wait('@forceUpdatePlan');
    cy.contains('Operation Plan updated successfully').should('be.visible');
  });

  it.skip('displays change log after successful update', () => {
    const updatedPlan = {
      ...mockOperationPlan,
      craneAssignment: 'CRANE-04',
      version: 2,
      changeLogs: [
        ...mockOperationPlan.changeLogs,
        {
          timestamp: new Date().toISOString(),
          author: 'LogisticsOperator',
          reasonForChange: 'Updated crane assignment',
          changedFields: ['craneAssignment']
        }
      ]
    };

    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 200,
      body: updatedPlan
    }).as('updatePlan');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('CRANE-04');
    cy.get('textarea#reasonForChange').type('Updated crane assignment');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.wait('@updatePlan');

    cy.get('button[title="View Change Log"]').click();
    cy.get('.change-log-panel').should('be.visible');
    cy.contains('Updated crane assignment').should('be.visible');
    cy.contains('LogisticsOperator').should('be.visible');
    cy.contains('craneAssignment').should('be.visible');
  });

  it.skip('shows version number increment after update', () => {
    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 200,
      body: { ...mockOperationPlan, version: 2 }
    }).as('updatePlan');

    cy.contains('Version: 1').should('be.visible');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('CRANE-05');
    cy.get('textarea#reasonForChange').type('Testing version');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.wait('@updatePlan');
    cy.contains('Version: 2').should('be.visible');
  });

  it.skip('allows canceling edit without saving changes', () => {
    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('CRANE-99');
    cy.get('button').contains('Cancel').click();

    cy.get('.operation-plan-edit-form').should('not.exist');
    cy.contains('MSC Test Vessel').should('be.visible');
  });

  it.skip('displays validation errors for invalid input', () => {
    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('');
    cy.get('textarea#reasonForChange').type('Testing validation');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.contains('Crane assignment is required').should('be.visible');
  });

  it.skip('shows loading indicator during update', () => {
    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 200,
      body: mockOperationPlan,
      delay: 1000
    }).as('updatePlan');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('CRANE-06');
    cy.get('textarea#reasonForChange').type('Testing loading');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.get('.loading-spinner').should('be.visible');
    cy.get('button[type="submit"]').should('be.disabled');

    cy.wait('@updatePlan');
    cy.get('.loading-spinner').should('not.exist');
  });

  it.skip('displays error message on update failure', () => {
    cy.intercept('PUT', `${apiBase}/operation-plans/123`, {
      statusCode: 500,
      body: { message: 'Internal server error' }
    }).as('updatePlanError');

    cy.get('button[title="Edit Operation Plan"]').first().click();
    cy.get('select#craneAssignment').select('CRANE-07');
    cy.get('textarea#reasonForChange').type('Testing error');
    cy.get('button[type="submit"]').contains('Update Plan').click();

    cy.wait('@updatePlanError');
    cy.contains('Failed to update Operation Plan').should('be.visible');
    cy.contains('Internal server error').should('be.visible');
  });
});

