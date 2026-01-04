const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

const apiRoot = apiBase.replace(/\/api\/?$/, '');
const runId = Date.now().toString(36);
const targetDate = new Date().toISOString().slice(0, 10);
const craneId = `CR-${runId}`;

const planPayload = {
  planName: `Cypress Plan ${runId}`,
  targetDate,
  status: 'Confirmed',
  notes: 'Created via Cypress',
  operations: [
    {
      vesselId: `V-${runId}`,
      vesselName: `Vessel ${runId}`,
      dockId: `DOCK-${runId}`,
      craneId,
      staffId: `ST-${runId}`,
      storageAreaId: `SA-${runId}`,
      startTime: `${targetDate}T08:00:00.000Z`,
      endTime: `${targetDate}T10:00:00.000Z`,
      operationType: 'Load',
      delayMinutes: 0,
      numCranesUsed: 1,
      isMultiCrane: false
    }
  ]
};

describe('US 4.1.1 - OEM module API surface', () => {
  let authToken: string;
  let planId: string;

  before(() => {
    cy.getApiToken().then((token) => {
      authToken = token;
    });
  });

  it('exposes a health endpoint for the standalone OEM service', () => {
    cy.request(`${apiRoot}/health`).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.property('service');
    });
  });

  it('rejects unauthenticated access to protected endpoints', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/operation-plans`,
      failOnStatusCode: false
    }).then((res) => {
      expect(res.status).to.eq(401);
    });
  });

  it('creates an operation plan via REST API', () => {
    cy.request({
      method: 'POST',
      url: `${apiBase}/operation-plans`,
      headers: { Authorization: authToken },
      body: planPayload
    }).then((res) => {
      expect(res.status).to.eq(201);
      expect(res.body).to.have.property('id');
      expect(res.body.planName).to.eq(planPayload.planName);
      planId = res.body.id;
    });
  });

  it('reads the operation plan by id', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/operation-plans/${planId}`,
      headers: { Authorization: authToken }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.id).to.eq(planId);
    });
  });

  it('updates the plan with a modification reason', () => {
    const updatedName = `${planPayload.planName} Updated`;
    cy.request({
      method: 'PUT',
      url: `${apiBase}/operation-plans/${planId}`,
      headers: { Authorization: authToken },
      body: {
        planName: updatedName,
        status: 'Confirmed',
        modificationReason: 'Cypress update',
        notes: 'Updated via Cypress'
      }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.property('plan');
      expect(res.body.plan.planName).to.eq(updatedName);
    });
  });

  it('returns resource utilization for confirmed plans', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/resource-utilization`,
      headers: { Authorization: authToken },
      qs: {
        fromDate: targetDate,
        toDate: targetDate,
        resourceType: 'crane',
        resourceId: craneId
      }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an('array');
      const match = res.body.find((item: any) => item.resourceId === craneId);
      expect(match).to.exist;
      if (match) {
        expect(match.resourceType).to.eq('crane');
        expect(match.numberOfOperations).to.be.greaterThan(0);
      }
    });
  });

  after(() => {
    if (!planId) return;
    cy.request({
      method: 'DELETE',
      url: `${apiBase}/operation-plans/${planId}`,
      headers: { Authorization: authToken },
      failOnStatusCode: false
    });
  });
});

export {};
