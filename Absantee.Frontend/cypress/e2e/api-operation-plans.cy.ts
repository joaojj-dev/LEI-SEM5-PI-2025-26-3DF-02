const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

describe('US 4.1.4 - Operation Plans API', () => {
  let apiToken = '';
  let createdPlanId: string | null = null;

  const targetDate = '2026-12-05';
  const planName = `Cypress Plan ${Date.now()}`;
  const vesselId = 'VESSEL-TEST-01';
  const planPayload = {
    planName,
    targetDate,
    status: 'Confirmed',
    createdBy: 'cypress',
    notes: 'seeded by cypress',
    operations: [
      {
        taskId: 'TASK-001',
        notificationId: 'TEST-VVN-001',
        vesselId,
        vesselName: 'Cypress Vessel',
        dockId: 'DOCK-1',
        craneId: 'CRANE-01',
        staffId: 'STAFF-01',
        startTime: '2026-12-05T10:00:00.000Z',
        endTime: '2026-12-05T12:00:00.000Z',
        operationType: 'LOAD',
        delayMinutes: 5
      }
    ]
  };

  before(() => {
    cy.getApiToken().then((token) => {
      apiToken = token;
      cy.request({
        method: 'POST',
        url: `${apiBase}/operation-plans`,
        headers: { Authorization: apiToken },
        body: planPayload,
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.eq(201);
        createdPlanId = res.body?.id || res.body?._id || null;
        expect(createdPlanId, 'created plan id').to.be.a('string');
      });
    });
  });

  after(() => {
    if (!createdPlanId) return;
    cy.request({
      method: 'DELETE',
      url: `${apiBase}/operation-plans/${createdPlanId}`,
      headers: { Authorization: apiToken },
      failOnStatusCode: false
    });
  });

  it('creates and retrieves an operation plan', () => {
    expect(createdPlanId).to.be.a('string');

    cy.request({
      method: 'GET',
      url: `${apiBase}/operation-plans/${createdPlanId}`,
      headers: { Authorization: apiToken }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.property('planName', planName);
      expect(res.body).to.have.property('targetDate', targetDate);
    });
  });

  it('lists plans filtered by date and vessel', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/operation-plans`,
      headers: { Authorization: apiToken },
      qs: {
        from: '2026-12-01',
        to: '2026-12-10',
        vesselId
      }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an('array');
      const match = res.body.find((plan: any) => plan.id === createdPlanId);
      expect(match, 'filtered list includes created plan').to.exist;
    });
  });

  it('updates a plan with modification reason', () => {
    cy.request({
      method: 'PUT',
      url: `${apiBase}/operation-plans/${createdPlanId}`,
      headers: { Authorization: apiToken },
      body: {
        planName: `${planName} Updated`,
        status: 'Active',
        modificationReason: 'Cypress update',
        modifiedBy: 'cypress'
      }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.property('message');
      expect(res.body.plan).to.have.property('planName', `${planName} Updated`);
      expect(res.body.plan).to.have.property('status', 'Active');
      expect(res.body.plan).to.have.property('lastModificationReason', 'Cypress update');
    });
  });

  it('rejects update without modification reason', () => {
    cy.request({
      method: 'PUT',
      url: `${apiBase}/operation-plans/${createdPlanId}`,
      headers: { Authorization: apiToken },
      body: {
        planName: 'Invalid Update'
      },
      failOnStatusCode: false
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body?.message || '').to.include('Validation failed');
    });
  });

  it('deletes a plan', () => {
    cy.request({
      method: 'DELETE',
      url: `${apiBase}/operation-plans/${createdPlanId}`,
      headers: { Authorization: apiToken },
      failOnStatusCode: false
    }).then((res) => {
      expect(res.status).to.eq(204);
      createdPlanId = null;
    });
  });
});

export {};
