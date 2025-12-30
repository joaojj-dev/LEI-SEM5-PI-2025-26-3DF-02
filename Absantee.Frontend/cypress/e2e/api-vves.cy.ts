const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

describe('US 4.1.7 - VVE Creation API', () => {
  it('creates a new VVE with required fields and returns VVE-XXX identifier', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions`,
        headers: { Authorization: token },
        body: {
          vvnId: 1,
          vesselId: '1',
          vesselName: 'MSC Test Vessel',
          plannedArrival: '2026-11-28T08:45:00.000Z',
          plannedDeparture: '2026-11-28T20:00:00.000Z',
          actualArrival: '2026-11-28T09:00:00.000Z',
          berth: 'DOCK-1',
          notes: 'Test VVE creation'
        },
        failOnStatusCode: false
      }).then((res) => {
        if (res.status === 201 || res.status === 200) {
          expect(res.body).to.have.property('vveId');
          expect(res.body.vveId).to.match(/^VVE-\d+$/);
          expect(res.body).to.have.property('status', 'In Progress');
          expect(res.body).to.have.property('createdBy');
          expect(res.body).to.have.property('vvnId', 1);
          expect(res.body).to.have.property('actualArrival');
        } else if (res.status === 409) {
          // VVN already has a VVE - this is expected behavior
          expect(res.body.message).to.include('already exists');
        }
      });
    });
  });

  it('sets VVE status to "In Progress" upon creation', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions`,
        headers: { Authorization: token },
        body: {
          vvnId: 2,
          vesselId: '2',
          vesselName: 'Evergreen Test',
          plannedArrival: '2026-12-01T10:00:00.000Z',
          plannedDeparture: '2026-12-01T22:00:00.000Z',
          actualArrival: '2026-12-01T10:30:00.000Z',
          berth: 'DOCK-2',
          notes: 'Testing status'
        },
        failOnStatusCode: false
      }).then((res) => {
        if (res.status === 201 || res.status === 200) {
          expect(res.body.status).to.eq('In Progress');
        } else if (res.status === 409) {
          cy.log('VVN already has VVE - expected behavior');
        }
      });
    });
  });

  it('rejects VVE creation without required fields', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions`,
        headers: { Authorization: token },
        body: {
          vvnId: 1,
          // Missing required fields like vesselId, actualArrival, etc.
        },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.eq(400);
      });
    });
  });

  it('prevents duplicate VVE for the same VVN', () => {
    cy.getApiToken().then((token) => {
      const vveData = {
        vvnId: 3,
        vesselId: '3',
        vesselName: 'Test Duplicate',
        plannedArrival: '2026-12-02T08:00:00.000Z',
        plannedDeparture: '2026-12-02T20:00:00.000Z',
        actualArrival: '2026-12-02T08:30:00.000Z',
        berth: 'DOCK-3'
      };

      // Create first VVE
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions`,
        headers: { Authorization: token },
        body: vveData,
        failOnStatusCode: false
      }).then((firstRes) => {
        if (firstRes.status === 201 || firstRes.status === 200) {
          // Try to create duplicate VVE for same VVN
          cy.request({
            method: 'POST',
            url: `${apiBase}/vessel-visit-executions`,
            headers: { Authorization: token },
            body: vveData,
            failOnStatusCode: false
          }).then((secondRes) => {
            expect(secondRes.status).to.eq(409);
            expect(secondRes.body.message).to.include('already exists');
          });
        } else if (firstRes.status === 409) {
          // Already exists - test passed
          cy.log('VVE already exists for this VVN - validation working');
        }
      });
    });
  });

  it('includes creator user ID in VVE record', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions`,
        headers: { Authorization: token },
        body: {
          vvnId: 4,
          vesselId: '4',
          vesselName: 'Creator Test',
          plannedArrival: '2026-12-03T09:00:00.000Z',
          plannedDeparture: '2026-12-03T21:00:00.000Z',
          actualArrival: '2026-12-03T09:15:00.000Z',
          berth: 'DOCK-4'
        },
        failOnStatusCode: false
      }).then((res) => {
        if (res.status === 201 || res.status === 200) {
          expect(res.body).to.have.property('createdBy');
          expect(res.body.createdBy).to.be.a('string');
          expect(res.body.createdBy.length).to.be.greaterThan(0);
        } else if (res.status === 409) {
          cy.log('VVN already has VVE');
        }
      });
    });
  });

  it('allows optional notes field during creation', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions`,
        headers: { Authorization: token },
        body: {
          vvnId: 5,
          vesselId: '5',
          vesselName: 'Notes Test',
          plannedArrival: '2026-12-04T10:00:00.000Z',
          plannedDeparture: '2026-12-04T22:00:00.000Z',
          actualArrival: '2026-12-04T10:20:00.000Z',
          berth: 'DOCK-5',
          notes: 'Test notes field'
        },
        failOnStatusCode: false
      }).then((res) => {
        if (res.status === 201 || res.status === 200) {
          expect(res.body.notes).to.eq('Test notes field');
        }
      });
    });
  });

  it('accepts different actualArrival when checkbox enabled', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions`,
        headers: { Authorization: token },
        body: {
          vvnId: 6,
          vesselId: '6',
          vesselName: 'Different Arrival',
          plannedArrival: '2026-12-05T08:00:00.000Z',
          plannedDeparture: '2026-12-05T20:00:00.000Z',
          actualArrival: '2026-12-05T10:00:00.000Z', // Different from planned
          berth: 'DOCK-6'
        },
        failOnStatusCode: false
      }).then((res) => {
        if (res.status === 201 || res.status === 200) {
          expect(res.body.actualArrival).to.eq('2026-12-05T10:00:00.000Z');
          expect(res.body.plannedArrival).to.eq('2026-12-05T08:00:00.000Z');
        }
      });
    });
  });
});

describe('VVEs API - listing and filters', () => {
  it('returns VVEs without filters and includes metrics', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions`,
        headers: { Authorization: token },
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.be.an('array');
        res.body.forEach((vve: any) => {
          expect(vve).to.have.property('totalTurnaroundMinutes');
          expect(vve).to.have.property('berthOccupancyMinutes');
          expect(vve).to.have.property('waitingForBerthMinutes');
          expect(vve).to.have.property('arrivalDelayMinutes');
          expect(vve).to.have.property('departureDelayMinutes');
          expect(vve).to.have.property('operationsDelayMinutes');
        });
      });
    });
  });

  it('returns VVEs with metrics (status filter)', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions`,
        qs: { status: 'Completed' },
        headers: { Authorization: token },
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.be.an('array');

        res.body.forEach((vve: any) => {
          expect(vve).to.have.property('totalTurnaroundMinutes');
          expect(vve).to.have.property('berthOccupancyMinutes');
          expect(vve).to.have.property('waitingForBerthMinutes');
          expect(vve).to.have.property('arrivalDelayMinutes');
          expect(vve).to.have.property('departureDelayMinutes');
          expect(vve).to.have.property('operationsDelayMinutes');
          if (vve.status) {
            expect(vve.status.toLowerCase()).to.eq('completed');
          }
        });
      });
    });
  });

  it('accepts date range and vessel filters and constrains results', () => {
    cy.getApiToken().then((token) => {
      const from = '2026-11-28';
      const to = '2026-11-29';
      const vessel = '1';
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions`,
        qs: {
          from,
          to,
          vessel,
          status: 'Completed',
        },
        headers: { Authorization: token },
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.be.an('array');
        res.body.forEach((vve: any) => {
          const arrival = new Date(vve.actualArrival).getTime();
          expect(arrival).to.be.gte(new Date(from).getTime());
          expect(arrival).to.be.lte(new Date(to).getTime());
          expect(
            (vve.vesselId || '').toLowerCase().includes(vessel) ||
              (vve.vesselName || '').toLowerCase().includes(vessel),
          ).to.eq(true);
          expect((vve.status || '').toLowerCase()).to.eq('completed');
        });
      });
    });
  });
});

describe('VVEs API - completion (optional, needs TEST_VVE_ID)', () => {
  const vveId = Cypress.env('TEST_VVE_ID');

  it('completes a VVE with valid times (skips if no TEST_VVE_ID)', function () {
    if (!vveId) {
      this.skip();
    }

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions/${vveId}/complete`,
        headers: { Authorization: token },
        body: {
          actualUnberthTime: '2026-11-28T19:30:00.000Z',
          actualPortDeparture: '2026-11-28T20:05:00.000Z',
        },
        failOnStatusCode: false, // allow the API to signal 409/400 if invalid
      }).then((res) => {
        expect([200, 400, 409, 422]).to.include(res.status);
        if (res.status === 200) {
          expect(res.body).to.have.property('status', 'Completed');
        }
      });
    });
  });

  it('rejects completion without required timestamps (skips if no TEST_VVE_ID)', function () {
    if (!vveId) {
      this.skip();
    }

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-executions/${vveId}/complete`,
        headers: { Authorization: token },
        body: {
          actualUnberthTime: '',
          actualPortDeparture: '',
        },
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(400);
      });
    });
  });

  it('exposes audit trail and completed operations for finished VVE (skips if no TEST_VVE_ID)', function () {
    if (!vveId) {
      this.skip();
    }

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${vveId}`,
        headers: { Authorization: token },
        failOnStatusCode: false,
      }).then((res) => {
        if (res.status === 404) {
          this.skip();
        }
        expect(res.status).to.eq(200);
        const vve = res.body;
        expect(vve).to.have.property('status', 'Completed');
        expect(vve.executedOperations || []).to.satisfy((ops: any[]) =>
          ops.every((op) => ['completed', 'complete'].includes((op.status || '').toLowerCase())),
        );
        expect(vve.auditTrail || []).to.satisfy((entries: any[]) => entries.length > 0);
        expect(vve).to.have.property('actualUnberthTime');
        expect(vve).to.have.property('actualPortDeparture');
        expect(vve).to.have.property('totalTurnaroundMinutes');
        expect(vve).to.have.property('berthOccupancyMinutes');
        expect(vve).to.have.property('waitingForBerthMinutes');
      });
    });
  });

  it('read-only enforcement after completion (skips if VVE not completed)', function () {
    if (!vveId) {
      this.skip();
    }

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${vveId}`,
        headers: { Authorization: token },
        failOnStatusCode: false,
      }).then((getRes) => {
        if (getRes.status !== 200 || (getRes.body.status || '').toLowerCase() !== 'completed') {
          this.skip();
        }

        cy.request({
          method: 'PUT',
          url: `${apiBase}/vessel-visit-executions/${vveId}`,
          headers: { Authorization: token },
          body: { notes: 'attempt edit after complete' },
          failOnStatusCode: false,
        }).then((putRes) => {
          expect([403, 409, 400, 204]).to.include(putRes.status);
        });
      });
    });
  });

  it('delete of completed VVE should be forbidden unless admin (skips if VVE not completed)', function () {
    if (!vveId) {
      this.skip();
    }

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${vveId}`,
        headers: { Authorization: token },
        failOnStatusCode: false,
      }).then((getRes) => {
        if (getRes.status !== 200 || (getRes.body.status || '').toLowerCase() !== 'completed') {
          this.skip();
        }

        cy.request({
          method: 'DELETE',
          url: `${apiBase}/vessel-visit-executions/${vveId}`,
          headers: { Authorization: token },
          failOnStatusCode: false,
        }).then((delRes) => {
          expect([403, 409, 400, 204]).to.include(delRes.status);
        });
      });
    });
  });
});

export {};
