const missingVvns = [
  {
    vvnId: 101,
    vesselId: 11,
    vesselName: 'Atlas',
    estimatedArrival: '2026-12-01T08:00:00.000Z',
    estimatedDeparture: '2026-12-01T18:00:00.000Z',
    targetDate: '2026-12-01',
    status: 'Approved',
    preferredDockId: 1
  },
  {
    vvnId: 102,
    vesselId: 12,
    vesselName: 'Borealis',
    estimatedArrival: '2026-12-01T09:00:00.000Z',
    estimatedDeparture: '2026-12-01T19:00:00.000Z',
    targetDate: '2026-12-01',
    status: 'Approved',
    preferredDockId: 2
  }
];

const stubBaseLoads = () => {
  cy.intercept('GET', '**/api/operation-plans*', []).as('getPlans');
  cy.intercept('GET', '**/api/dock*', []).as('getDocks');
};

const stubMissingPlans = (data: typeof missingVvns) => {
  cy.intercept('GET', '**/api/vessel-visit-notifications/missing-plans*', data).as('getMissingPlans');
};

describe('US 4.1.5 - Missing Operation Plans UI', () => {
  beforeEach(() => {
    cy.loginAs('LogisticsOperator', ['MANAGE_OPERATIONS']);
  });

  it('shows empty state when no missing plans exist', () => {
    stubBaseLoads();
    stubMissingPlans([]);

    cy.visit('/operation-plans');
    cy.wait('@getPlans');
    cy.wait('@getDocks');

    cy.contains('button', 'Missing Plans').click();
    cy.wait('@getMissingPlans');

    cy.contains('All approved vessel visit notifications have operation plans!').should('be.visible');
  });

  it('renders missing VVNs grouped by date', () => {
    stubBaseLoads();
    stubMissingPlans(missingVvns);

    cy.visit('/operation-plans');
    cy.wait('@getPlans');
    cy.wait('@getDocks');

    cy.contains('button', 'Missing Plans').click();
    cy.wait('@getMissingPlans');

    cy.contains('Vessel Visit Notifications Without Operation Plans').should('be.visible');
    cy.contains('VVN-101').should('be.visible');
    cy.contains('Atlas').should('be.visible');
    cy.contains('Dock 1').should('be.visible');
  });

  it('submits regeneration request for a selected date', () => {
    stubBaseLoads();
    stubMissingPlans(missingVvns);

    cy.intercept('POST', '**/api/operation-plans/regenerate-for-date', (req) => {
      expect(req.body.targetDate).to.eq('2026-12-01');
      expect(req.body.algorithm).to.eq('auto');
      req.reply({
        statusCode: 200,
        body: {
          message: 'Regenerated plans for 2026-12-01',
          deletedCount: 2,
          plan: { id: 'plan-regen' }
        }
      });
    }).as('regeneratePlans');

    cy.visit('/operation-plans');
    cy.wait('@getPlans');
    cy.wait('@getDocks');

    cy.contains('button', 'Missing Plans').click();
    cy.wait('@getMissingPlans');

    cy.get('button.regenerate-btn').first().click();
    cy.contains('Regenerate Operation Plans').should('be.visible');

    cy.contains('button', 'Confirm & Regenerate').click();

    cy.wait('@regeneratePlans');
    cy.contains('Regenerated plans for 2026-12-01').should('be.visible');
  });
});

export {};
