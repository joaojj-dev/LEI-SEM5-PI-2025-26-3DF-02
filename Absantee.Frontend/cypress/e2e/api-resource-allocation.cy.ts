const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

describe('US 4.1.6 - Resource Allocation API Tests', () => {
  // ⚠️ IMPORTANT: These tests are currently SKIPPED because the backend API
  // is not yet implemented. Once the backend endpoints are ready, remove .skip to enable tests.

  it.skip('placeholder - backend not yet implemented', () => {
    // When backend is ready, replace all it.skip with it and remove this placeholder
  });

  it.skip('should get allocation time for a crane', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'CRANE-01',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.have.property('resourceType', 'crane');
        expect(res.body).to.have.property('resourceId', 'CRANE-01');
        expect(res.body).to.have.property('totalAllocatedTime');
        expect(res.body).to.have.property('operationCount');
        expect(res.body.totalAllocatedTime).to.be.a('number');
        expect(res.body.operationCount).to.be.a('number');
      });
    });
  });

  it.skip('should get allocation time for a dock', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'dock',
          id: 'DOCK-1',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.resourceType).to.eq('dock');
        expect(res.body.resourceId).to.eq('DOCK-1');
      });
    });
  });

  it.skip('should get allocation time for staff', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'staff',
          id: 'STAFF-001',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.resourceType).to.eq('staff');
        expect(res.body.resourceId).to.eq('STAFF-001');
      });
    });
  });

  it.skip('should include total allocated time in response', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'CRANE-01',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.totalAllocatedTime).to.be.at.least(0);
        // Should be in hours
        expect(res.body).to.have.property('unit', 'hours');
      });
    });
  });

  it.skip('should include operation count in response', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'CRANE-01',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.operationCount).to.be.at.least(0);
        expect(res.body.operationCount).to.be.a('number');
      });
    });
  });

  it.skip('should filter by date range', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'CRANE-01',
          startDate: '2026-12-01',
          endDate: '2026-12-10'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.period).to.have.property('startDate');
        expect(res.body.period).to.have.property('endDate');
        expect(res.body.period.startDate).to.include('2026-12-01');
        expect(res.body.period.endDate).to.include('2026-12-10');
      });
    });
  });

  it.skip('should only include saved operation plans', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'CRANE-01',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.onlySavedPlans).to.be.true;
      });
    });
  });

  it.skip('should return 400 for invalid resource type', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'invalid-type',
          id: 'TEST-001',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.message.toLowerCase()).to.include('resource type');
      });
    });
  });

  it.skip('should return 400 for invalid date range', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'CRANE-01',
          startDate: '2026-12-31',
          endDate: '2026-12-01' // End before start
        },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.message.toLowerCase()).to.include('date');
      });
    });
  });

  it.skip('should return 404 for non-existent resource', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'NON-EXISTENT-CRANE',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.eq(404);
      });
    });
  });

  it.skip('should get summary for all cranes', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation/summary`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.be.an('array');

        if (res.body.length > 0) {
          const firstItem = res.body[0];
          expect(firstItem).to.have.property('resourceId');
          expect(firstItem).to.have.property('totalAllocatedTime');
          expect(firstItem).to.have.property('operationCount');
          expect(firstItem).to.have.property('utilizationRate');
        }
      });
    });
  });

  it.skip('should include utilization rate in summary', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation/summary`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);

        if (res.body.length > 0) {
          const firstItem = res.body[0];
          expect(firstItem.utilizationRate).to.be.at.least(0);
          expect(firstItem.utilizationRate).to.be.at.most(100);
        }
      });
    });
  });

  it.skip('should support summary for multiple resource types', () => {
    cy.getApiToken().then((token) => {
      // Test cranes
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation/summary`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
      });

      // Test docks
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation/summary`,
        headers: { Authorization: token },
        qs: {
          type: 'dock',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
      });

      // Test staff
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation/summary`,
        headers: { Authorization: token },
        qs: {
          type: 'staff',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
      });
    });
  });

  it.skip('should include workload distribution status', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation/summary`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);

        if (res.body.length > 0) {
          const firstItem = res.body[0];
          expect(firstItem).to.have.property('workloadStatus');
          // Status: Normal, Overloaded, Underutilized
          expect(['Normal', 'Overloaded', 'Underutilized']).to.include(firstItem.workloadStatus);
        }
      });
    });
  });

  it.skip('should support breakdown by VVN', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'CRANE-01',
          startDate: '2026-12-01',
          endDate: '2026-12-31',
          includeBreakdown: true
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.have.property('breakdown');
        expect(res.body.breakdown).to.be.an('array');

        if (res.body.breakdown.length > 0) {
          const firstBreakdown = res.body.breakdown[0];
          expect(firstBreakdown).to.have.property('vvnId');
          expect(firstBreakdown).to.have.property('vesselName');
          expect(firstBreakdown).to.have.property('allocatedTime');
        }
      });
    });
  });

  it.skip('should return zero values when no operations', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'UNUSED-CRANE',
          startDate: '2026-12-01',
          endDate: '2026-12-31'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.totalAllocatedTime).to.eq(0);
        expect(res.body.operationCount).to.eq(0);
      });
    });
  });

  it.skip('should handle same day date range', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          id: 'CRANE-01',
          startDate: '2026-12-15',
          endDate: '2026-12-15'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
      });
    });
  });

  it.skip('should support export to CSV', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/resources/allocation/export`,
        headers: { Authorization: token },
        qs: {
          type: 'crane',
          startDate: '2026-12-01',
          endDate: '2026-12-31',
          format: 'csv'
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.headers['content-type']).to.include('csv');
      });
    });
  });
});

export {};

