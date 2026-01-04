const plans = [
  {
    id: 'plan-1',
    planName: 'Plan Atlas',
    targetDate: '2026-11-28',
    createdBy: 'LogisticsOperator',
    createdAt: '2026-11-20T10:00:00.000Z',
    algorithmUsed: 'Greedy',
    operations: [
      {
        vesselId: 'V-100',
        vesselName: 'Atlas',
        dockId: '1',
        craneId: 'CR-1',
        staffId: 'ST-1',
        storageAreaId: 'SA-1',
        startTime: '2026-11-28T08:00:00.000Z',
        endTime: '2026-11-28T10:00:00.000Z',
        operationType: 'LOAD',
        delayMinutes: 15,
        numCranesUsed: 1,
        isMultiCrane: false
      }
    ]
  },
  {
    id: 'plan-2',
    planName: 'Plan Borealis',
    targetDate: '2026-11-28',
    createdBy: 'LogisticsOperator',
    createdAt: '2026-11-20T11:00:00.000Z',
    algorithmUsed: 'Optimal',
    operations: [
      {
        vesselId: 'V-200',
        vesselName: 'Borealis',
        dockId: '2',
        craneId: 'CR-2',
        staffId: 'ST-2',
        storageAreaId: 'SA-2',
        startTime: '2026-11-28T06:00:00.000Z',
        endTime: '2026-11-28T07:30:00.000Z',
        operationType: 'UNLOAD',
        delayMinutes: 0,
        numCranesUsed: 1,
        isMultiCrane: false
      }
    ]
  },
  {
    id: 'plan-3',
    planName: 'Plan Zephyr',
    targetDate: '2026-11-28',
    createdBy: 'LogisticsOperator',
    createdAt: '2026-11-20T12:00:00.000Z',
    algorithmUsed: 'Auto',
    operations: [
      {
        vesselId: 'V-300',
        vesselName: 'Zephyr',
        dockId: '1',
        craneId: 'CR-3',
        staffId: 'ST-3',
        storageAreaId: 'SA-3',
        startTime: '2026-11-28T09:00:00.000Z',
        endTime: '2026-11-28T10:30:00.000Z',
        operationType: 'LOAD',
        delayMinutes: 30,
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

const getDataRows = () => cy.get('.table .row:not(.head):not(.filters-row)');

describe('US 4.1.3 - Operation Plan Search & Listing', () => {
  beforeEach(() => {
    cy.loginAs('LogisticsOperator', ['MANAGE_OPERATIONS']);
    cy.intercept('GET', '**/api/dock*', docks).as('getDocks');
  });

  it('queries by date range and renders plan summaries', () => {
    const expectedFrom = new Date('2026-11-28').toISOString();
    const expectedTo = new Date('2026-11-30').toISOString();

    cy.intercept('GET', '**/api/operation-plans*', (req) => {
      if (req.query.from || req.query.to) {
        expect(req.query.from).to.eq(expectedFrom);
        expect(req.query.to).to.eq(expectedTo);
        req.reply(plans);
      } else {
        req.reply([]);
      }
    }).as('getPlans');

    cy.visit('/operation-plans');
    cy.wait('@getPlans');

    cy.get('input[type="date"][formcontrolname="from"]').clear().type('2026-11-28');
    cy.get('input[type="date"][formcontrolname="to"]').clear().type('2026-11-30');
    cy.contains('button', 'Search').click();
    cy.wait('@getPlans');

    getDataRows().should('have.length', 3);
    cy.contains('Atlas').should('be.visible');
    cy.contains('Dock Alpha').should('be.visible');
    cy.contains('CR-1').should('be.visible');
    cy.contains('ST-1').should('be.visible');

    getDataRows().first().find('span').eq(2).should('not.contain', '—');
    getDataRows().first().find('span').eq(3).should('not.contain', '—');
  });

  it('filters the table by vessel search input', () => {
    cy.intercept('GET', '**/api/operation-plans*', plans).as('getPlans');

    cy.visit('/operation-plans');
    cy.wait('@getPlans');

    cy.get('input[placeholder="Procurar vessel"]').clear().type('Atlas');
    getDataRows().should('have.length', 1);
    getDataRows().first().find('span').eq(4).should('contain', 'Atlas');
  });

  it('sorts results by start time, vessel, and delay', () => {
    cy.intercept('GET', '**/api/operation-plans*', plans).as('getPlans');

    cy.visit('/operation-plans');
    cy.wait('@getPlans');

    getDataRows().first().find('span').eq(4).should('contain', 'Borealis');

    cy.contains('.row.head .sortable', 'Vessels').click();
    getDataRows().first().find('span').eq(4).should('contain', 'Atlas');

    cy.contains('.row.head .sortable', 'Delay (min)').click();
    getDataRows().first().find('span').eq(4).should('contain', 'Borealis');
  });
});

export {};
