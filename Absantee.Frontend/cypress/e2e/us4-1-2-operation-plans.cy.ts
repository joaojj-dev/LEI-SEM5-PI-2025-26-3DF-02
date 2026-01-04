describe('US 4.1.2 - Operation Plan Generation', () => {
  const targetDate = '2026-11-28';

  const planningResponse = {
    status: 'ok',
    message: 'Schedule generated',
    isFeasible: true,
    totalDelayMinutes: 12,
    computationTimeSeconds: 3,
    warnings: [],
    selectionMetrics: {
      vessels: 3,
      operations: 2,
      cranes: 1,
      staff: 2,
      storageAreas: 1,
      score: 1,
      timeLimitSeconds: 10
    },
    schedule: [
      {
        taskId: 'TASK-1',
        notificationId: 101,
        vesselId: 12,
        vesselName: 'Atlas',
        dockId: 'D-1',
        craneId: 'CR-1',
        staffId: 'ST-1',
        storageAreaId: 'SA-1',
        startTime: `${targetDate}T08:00:00.000Z`,
        endTime: `${targetDate}T10:00:00.000Z`,
        operationType: 'LOAD',
        delayMinutes: 0
      },
      {
        taskId: 'TASK-2',
        notificationId: 101,
        vesselId: 12,
        vesselName: 'Atlas',
        dockId: 'D-1',
        craneId: 'CR-2',
        staffId: 'ST-2',
        storageAreaId: 'SA-1',
        startTime: `${targetDate}T10:00:00.000Z`,
        endTime: `${targetDate}T12:00:00.000Z`,
        operationType: 'UNLOAD',
        delayMinutes: 2
      }
    ]
  };

  const visitAndFill = (date = targetDate, algorithm = 'auto') => {
    cy.visit('/operations-execution');
    cy.get('input[type="date"]').clear().type(date);
    cy.get('select[formcontrolname="algorithm"]').select(algorithm);
  };

  beforeEach(() => {
    cy.loginAs('LogisticsOperator', ['MANAGE_OPERATIONS']);
  });

  it('requires a target day before generating plans', () => {
    cy.visit('/operations-execution');
    cy.contains('Generate plans').should('be.disabled');

    cy.get('input[type="date"]').clear().type(targetDate);
    cy.contains('Generate plans').should('not.be.disabled');
  });

  it('generates and previews a plan for the selected day', () => {
    cy.intercept('POST', '**/api/Planning/compute', (req) => {
      expect(req.body.algorithm).to.eq('greedy');
      expect(req.body.targetDate).to.contain(targetDate);
      req.reply(planningResponse);
    }).as('computeSchedule');

    visitAndFill(targetDate, 'greedy');
    cy.contains('Generate plans').click();

    cy.wait('@computeSchedule');

    cy.contains('Plan preview').should('be.visible');
    cy.contains('Atlas').should('exist');
    cy.contains('Algorithm:').parent().should('contain', 'FCFS Greedy');
    cy.contains('Operations:').parent().should('contain', '2');
  });

  it('includes genetic parameters when genetic algorithm is selected', () => {
    cy.intercept('POST', '**/api/Planning/compute', (req) => {
      expect(req.body.algorithm).to.eq('genetic');
      expect(req.body.geneticParameters).to.deep.equal({
        populationSize: 50,
        generations: 100,
        mutationRate: 0.2,
        crossoverRate: 0.7,
        timeBudgetSeconds: 5,
        mode: 'multi'
      });
      req.reply(planningResponse);
    }).as('computeSchedule');

    visitAndFill(targetDate, 'genetic');
    cy.get('input[formcontrolname="populationSize"]').clear().type('50');
    cy.get('input[formcontrolname="generations"]').clear().type('100');
    cy.get('input[formcontrolname="mutationRate"]').clear().type('0.2');
    cy.get('input[formcontrolname="crossoverRate"]').clear().type('0.7');
    cy.get('input[formcontrolname="timeBudgetSeconds"]').clear().type('5');
    cy.get('select[formcontrolname="mode"]').select('multi');

    cy.contains('Generate plans').click();
    cy.wait('@computeSchedule');
    cy.contains('Plan preview').should('be.visible');
  });

  it('shows a planner error when generation fails', () => {
    cy.intercept('POST', '**/api/Planning/compute', {
      statusCode: 500,
      body: { message: 'Planner unavailable' }
    }).as('computeSchedule');

    visitAndFill(targetDate, 'greedy');
    cy.contains('Generate plans').click();

    cy.wait('@computeSchedule');
    cy.contains('Planner unavailable').should('be.visible');
    cy.contains('Plan preview').should('not.exist');
  });

  it('regenerates and refreshes the preview data', () => {
    let callCount = 0;
    cy.intercept('POST', '**/api/Planning/compute', (req) => {
      callCount += 1;
      if (callCount === 1) {
        req.reply(planningResponse);
      } else {
        req.reply({
          ...planningResponse,
          schedule: [
            {
              ...planningResponse.schedule[0],
              vesselName: 'Poseidon',
              vesselId: 99
            }
          ]
        });
      }
    }).as('computeSchedule');

    visitAndFill(targetDate, 'greedy');
    cy.contains('Generate plans').click();
    cy.wait('@computeSchedule');
    cy.contains('Atlas').should('exist');

    cy.contains('Regenerate').click();
    cy.wait('@computeSchedule');
    cy.contains('Poseidon').should('exist');
    cy.contains('Atlas').should('not.exist');
  });

  it('shows planner selection reason in the preview when provided', () => {
    cy.intercept('POST', '**/api/Planning/compute', {
      ...planningResponse,
      selectionReason: 'Planner selected optimal for small fleet'
    }).as('computeSchedule');

    visitAndFill(targetDate, 'auto');
    cy.contains('Generate plans').click();
    cy.wait('@computeSchedule');

    cy.contains('Reason:').parent().should('contain', 'Planner selected optimal for small fleet');
  });

  it('saves the generated plan to the OEM module with metadata', () => {
    cy.intercept('POST', '**/api/Planning/compute', planningResponse).as('computeSchedule');
    cy.intercept('POST', '**/api/operation-plans', (req) => {
      expect(req.body.planName).to.include(targetDate);
      expect(req.body.algorithmUsed).to.be.a('string').and.not.be.empty;
      expect(req.body.createdBy).to.be.a('string').and.not.be.empty;
      expect(req.body.createdAt).to.be.a('string').and.not.be.empty;
      expect(req.body.operations).to.have.length(2);
      const op = req.body.operations[0];
      expect(op.craneId).to.eq('CR-1');
      expect(op.startTime).to.contain(`${targetDate}T08:00:00`);
      expect(op.endTime).to.contain(`${targetDate}T10:00:00`);
      req.reply({ statusCode: 201, body: { id: 'plan-1' } });
    }).as('savePlan');

    visitAndFill(targetDate, 'greedy');
    cy.contains('Generate plans').click();
    cy.wait('@computeSchedule');

    cy.contains('Save to OEM').click();
    cy.wait('@savePlan');
    cy.contains('Plan saved to OEM.').should('be.visible');
  });

  it('shows an error message when saving to OEM fails', () => {
    cy.intercept('POST', '**/api/Planning/compute', planningResponse).as('computeSchedule');
    cy.intercept('POST', '**/api/operation-plans', {
      statusCode: 500,
      body: { message: 'OEM storage failed' }
    }).as('savePlan');

    visitAndFill(targetDate, 'greedy');
    cy.contains('Generate plans').click();
    cy.wait('@computeSchedule');

    cy.contains('Save to OEM').click();
    cy.wait('@savePlan');
    cy.contains('OEM storage failed').should('be.visible');
    cy.contains('Plan saved to OEM.').should('not.exist');
  });
});

export {};
