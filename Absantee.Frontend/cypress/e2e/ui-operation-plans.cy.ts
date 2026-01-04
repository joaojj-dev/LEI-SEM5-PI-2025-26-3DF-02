const plans = [
  {
    id: 'plan-1',
    planName: 'Plan Orion',
    targetDate: '2026-12-05',
    createdBy: 'LogisticsOperator',
    createdAt: '2026-12-01T09:00:00.000Z',
    algorithmUsed: 'Greedy',
    status: 'Draft',
    notes: 'Initial plan',
    operations: [
      {
        id: 'op-1',
        vesselId: 'V-1',
        vesselName: 'Orion',
        dockId: '1',
        craneId: 'CR-1',
        staffId: 'ST-1',
        storageAreaId: 'SA-1',
        startTime: '2026-12-05T08:00:00.000Z',
        endTime: '2026-12-05T10:00:00.000Z',
        operationType: 'LOAD',
        delayMinutes: 10,
        numCranesUsed: 1,
        isMultiCrane: false
      }
    ]
  },
  {
    id: 'plan-2',
    planName: 'Plan Borealis',
    targetDate: '2026-12-06',
    createdBy: 'LogisticsOperator',
    createdAt: '2026-12-02T09:00:00.000Z',
    algorithmUsed: 'Optimal',
    status: 'Active',
    operations: [
      {
        id: 'op-2',
        vesselId: 'V-2',
        vesselName: 'Borealis',
        dockId: '2',
        craneId: 'CR-2',
        staffId: 'ST-2',
        storageAreaId: 'SA-2',
        startTime: '2026-12-06T11:00:00.000Z',
        endTime: '2026-12-06T13:00:00.000Z',
        operationType: 'UNLOAD',
        delayMinutes: 0,
        numCranesUsed: 1,
        isMultiCrane: false
      }
    ]
  }
];

const docks = [
  { id: 1, name: 'Dock Alpha', location: 'Zone A', length: 100, depth: 10, maxDraft: 5 },
  { id: 2, name: 'Dock Beta', location: 'Zone B', length: 120, depth: 12, maxDraft: 6 }
];

const getDataRows = () => cy.get('.table .row').not('.head').not('.filters-row');

const stubPlansList = () => {
  cy.intercept('GET', '**/api/operation-plans*', plans).as('getPlans');
};

describe('US 4.1.4 - Update Operation Plan UI', () => {
  beforeEach(() => {
    cy.loginAs('LogisticsOperator', ['MANAGE_OPERATIONS']);
    cy.intercept('GET', '**/api/dock*', docks).as('getDocks');
  });

  it('renders plans with edit and delete actions', () => {
    stubPlansList();

    cy.visit('/operation-plans');
    cy.wait('@getPlans');
    cy.wait('@getDocks');

    getDataRows().should('have.length', 2);
    cy.contains('Plan Orion').should('be.visible');
    cy.contains('Dock Alpha').should('be.visible');
    cy.get('a.edit-link').should('have.length', 2);
    cy.get('button.delete-btn').should('have.length', 2);
  });

  it('opens edit page and saves changes with reason', () => {
    stubPlansList();
    cy.intercept('GET', '**/api/operation-plans/plan-1', plans[0]).as('getPlan');
    cy.intercept('PUT', '**/api/operation-plans/plan-1', (req) => {
      expect(req.body.planName).to.eq('Plan Orion Updated');
      expect(req.body.modificationReason).to.eq('Adjusting schedule');
      req.reply({
        statusCode: 200,
        body: {
          message: 'Plan updated successfully',
          plan: { ...plans[0], planName: 'Plan Orion Updated' },
          warnings: []
        }
      });
    }).as('updatePlan');

    cy.visit('/operation-plans');
    cy.wait('@getPlans');
    cy.wait('@getDocks');

    cy.contains('.row', 'Plan Orion').find('a.edit-link').click();
    cy.url().should('include', '/operations/plans/edit/plan-1');
    cy.wait('@getPlan');

    cy.get('#planName').clear().type('Plan Orion Updated');
    cy.get('#modificationReason').type('Adjusting schedule');
    cy.contains('button', 'Save Changes').click();

    cy.wait('@updatePlan');
    cy.contains('Plan updated successfully').should('be.visible');
  });

  it('deletes a plan after confirmation', () => {
    stubPlansList();
    cy.intercept('DELETE', '**/api/operation-plans/plan-2', { statusCode: 204, body: {} }).as('deletePlan');

    cy.visit('/operation-plans');
    cy.wait('@getPlans');
    cy.wait('@getDocks');

    cy.window().then((win) => {
      cy.stub(win, 'confirm').returns(true);
    });

    cy.contains('.row', 'Plan Borealis').find('button.delete-btn').click();
    cy.wait('@deletePlan');

    getDataRows().should('have.length', 1);
    cy.contains('Plan Borealis').should('not.exist');
  });
});

export {};
