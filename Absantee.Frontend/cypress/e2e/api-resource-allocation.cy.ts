const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

describe('US 4.1.6 - Resource Allocation API Tests', () => {
  let apiToken = '';
  let createdPlanId: string | null = null;

  const targetDate = '2026-12-10';

  before(() => {
    cy.getApiToken().then((token) => {
      apiToken = token;
      cy.request({
        method: 'POST',
        url: `${apiBase}/operation-plans`,
        headers: { Authorization: apiToken },
        body: {
          planName: `Cypress Utilization Plan ${Date.now()}`,
          targetDate,
          status: 'Confirmed',
          createdBy: 'cypress',
          operations: [
            {
              vesselId: 'VESSEL-UTIL',
              vesselName: 'Util Vessel',
              dockId: 'DOCK-1',
              craneId: 'CRANE-01',
              staffId: 'STAFF-01',
              startTime: '2026-12-10T08:00:00.000Z',
              endTime: '2026-12-10T10:00:00.000Z',
              operationType: 'LOAD'
            }
          ]
        },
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

  it('returns utilization data for a crane', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/resource-utilization`,
      headers: { Authorization: apiToken },
      qs: {
        fromDate: '2026-12-01',
        toDate: '2026-12-31',
        resourceType: 'crane'
      }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an('array');
      const crane = res.body.find((r: any) => r.resourceType === 'crane' && r.resourceId === 'CRANE-01');
      expect(crane, 'crane entry').to.exist;
      expect(crane.totalAllocatedMinutes).to.be.greaterThan(0);
      expect(crane.numberOfOperations).to.be.greaterThan(0);
    });
  });

  it('returns utilization data for a dock', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/resource-utilization`,
      headers: { Authorization: apiToken },
      qs: {
        fromDate: '2026-12-01',
        toDate: '2026-12-31',
        resourceType: 'dock'
      }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an('array');
      const dock = res.body.find((r: any) => r.resourceType === 'dock' && r.resourceId === 'DOCK-1');
      expect(dock, 'dock entry').to.exist;
    });
  });

  it('filters by resource id', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/resource-utilization`,
      headers: { Authorization: apiToken },
      qs: {
        fromDate: '2026-12-01',
        toDate: '2026-12-31',
        resourceType: 'staff',
        resourceId: 'STAFF-01'
      }
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an('array');
      res.body.forEach((entry: any) => {
        expect(entry.resourceType).to.eq('staff');
        expect(entry.resourceId).to.eq('STAFF-01');
      });
    });
  });

  it('returns 400 when date range is missing', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/resource-utilization`,
      headers: { Authorization: apiToken },
      failOnStatusCode: false
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body?.message || '').to.include('fromDate');
    });
  });
});

export {};

