const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

const runId = Date.now().toString(36);
const vesselId = `V-${runId}`;

const dates = {
  inRangeOne: '2099-01-01',
  inRangeTwo: '2099-01-02',
  outOfRange: '2099-02-01'
};

const planNames = {
  inRangeOne: `US4.1.3 Cypress ${runId}-A`,
  inRangeTwo: `US4.1.3 Cypress ${runId}-B`,
  outOfRange: `US4.1.3 Cypress ${runId}-C`
};

const buildPlanPayload = (planName: string, targetDate: string) => ({
  planName,
  targetDate,
  createdBy: 'Cypress',
  algorithmUsed: 'Greedy',
  operations: [
    {
      vesselId,
      vesselName: `Vessel ${runId}`,
      dockId: 'D-1',
      craneId: `CR-${runId}`,
      staffId: `ST-${runId}`,
      storageAreaId: `SA-${runId}`,
      startTime: `${targetDate}T06:00:00.000Z`,
      endTime: `${targetDate}T08:00:00.000Z`,
      operationType: 'LOAD',
      delayMinutes: 5,
      numCranesUsed: 1,
      isMultiCrane: false
    }
  ]
});

describe('US 4.1.3 - Operation Plan Search API', () => {
  let authToken: string;
  const planIds: string[] = [];

  const createPlan = (token: string, payload: any) =>
    cy.request({
      method: 'POST',
      url: `${apiBase}/operation-plans`,
      headers: { Authorization: token },
      body: payload
    });

  before(() => {
    cy.getApiToken().then((token) => {
      authToken = token;
      return createPlan(token, buildPlanPayload(planNames.inRangeOne, dates.inRangeOne))
        .then((res) => {
          expect(res.status).to.eq(201);
          planIds.push(res.body.id);
        })
        .then(() => createPlan(token, buildPlanPayload(planNames.inRangeTwo, dates.inRangeTwo)))
        .then((res) => {
          expect(res.status).to.eq(201);
          planIds.push(res.body.id);
        })
        .then(() => createPlan(token, buildPlanPayload(planNames.outOfRange, dates.outOfRange)))
        .then((res) => {
          expect(res.status).to.eq(201);
          planIds.push(res.body.id);
        });
    });
  });

  after(() => {
    if (!planIds.length) return;
    cy.wrap(planIds).each((id) => {
      cy.request({
        method: 'DELETE',
        url: `${apiBase}/operation-plans/${id}`,
        headers: { Authorization: authToken },
        failOnStatusCode: false
      });
    });
  });

  it('filters operation plans by date range', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/operation-plans`,
      headers: { Authorization: authToken },
      qs: {
        from: dates.inRangeOne,
        to: '2099-01-05'
      }
    }).then((res) => {
      expect(res.status).to.eq(200);
      const names = (res.body || []).map((plan: any) => plan.planName);
      expect(names).to.include(planNames.inRangeOne);
      expect(names).to.include(planNames.inRangeTwo);
      expect(names).not.to.include(planNames.outOfRange);
    });
  });

  it('filters operation plans by vessel identifier', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/operation-plans`,
      headers: { Authorization: authToken },
      qs: { vesselId }
    }).then((res) => {
      expect(res.status).to.eq(200);
      const names = (res.body || []).map((plan: any) => plan.planName);
      expect(names).to.include(planNames.inRangeOne);
      expect(names).to.include(planNames.inRangeTwo);
      expect(names).to.include(planNames.outOfRange);

      const matchingPlans = (res.body || []).filter((plan: any) => (plan.planName || '').includes(runId));
      expect(matchingPlans).to.have.length(3);
      matchingPlans.forEach((plan: any) => {
        const hasVessel = (plan.operations || []).some((op: any) => String(op.vesselId) === vesselId);
        expect(hasVessel).to.eq(true);
      });
    });
  });
});

export {};
