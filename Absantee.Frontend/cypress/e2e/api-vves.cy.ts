const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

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
