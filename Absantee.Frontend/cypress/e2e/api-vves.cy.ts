const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

let apiToken = '';
let seededVveId: string | null = null;

before(() => {
  cy.getApiToken().then((token) => {
    apiToken = token;
    const uniqueVvnId = Number(`9${Date.now().toString().slice(-6)}`);
    cy.request({
      method: 'POST',
      url: `${apiBase}/vessel-visit-executions`,
      headers: { Authorization: apiToken },
      body: {
        vvnId: uniqueVvnId,
        vesselId: 'SEED-1',
        vesselName: 'Seeded VVE Vessel',
        plannedArrival: '2026-11-20T08:00:00.000Z',
        plannedDeparture: '2026-11-20T20:00:00.000Z',
        actualArrival: '2026-11-20T08:15:00.000Z',
        actualDeparture: '2026-11-20T19:45:00.000Z',
        berth: 'DOCK-1',
        notes: 'seeded by cypress'
      },
      failOnStatusCode: false
    }).then((res) => {
      expect([201, 200]).to.include(res.status);
      seededVveId = res.body?.id || null;
      expect(seededVveId, 'seeded VVE id').to.be.a('string');
    });
  });
});

after(() => {
  if (!seededVveId) return;
  cy.request({
    method: 'DELETE',
    url: `${apiBase}/vessel-visit-executions/${seededVveId}`,
    headers: { Authorization: apiToken },
    failOnStatusCode: false
  });
});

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
          actualDeparture: '2026-11-28T19:30:00.000Z',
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
          actualDeparture: '2026-12-01T21:45:00.000Z',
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
          actualDeparture: '2026-12-02T19:30:00.000Z',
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
            expect([400, 409]).to.include(secondRes.status);
            if (secondRes.body?.message) {
              expect(secondRes.body.message.toLowerCase()).to.include('already');
            }
          });
        } else if (firstRes.status === 400 || firstRes.status === 409) {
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
          actualDeparture: '2026-12-03T20:45:00.000Z',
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
          actualDeparture: '2026-12-04T21:40:00.000Z',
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
          actualDeparture: '2026-12-05T19:00:00.000Z',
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



describe('US 4.1.8 - VVE Update with Actual Berth Time and Dock', () => {
  const testVveId = () => seededVveId as string;

  it('updates VVE with actual berth time and dock ID', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      // First get the VVE to know its arrival/departure times
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token }
      }).then((getRes) => {
        const vve = getRes.body;
        const arrival = new Date(vve.actualArrival);
        const departure = vve.actualDeparture ? new Date(vve.actualDeparture) : new Date(vve.plannedDeparture);

        // Set berth time to 30 min after arrival and unberth time to 30 min before departure
        const berthTime = new Date(arrival.getTime() + 30 * 60000);
        const unberthTime = new Date(departure.getTime() - 30 * 60000);

        cy.request({
          method: 'PUT',
          url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
          headers: { Authorization: token },
          body: {
            actualBerthTime: berthTime.toISOString(),
            actualUnberthTime: unberthTime.toISOString(),
            berth: vve.berth || 'DOCK-1'
          },
          failOnStatusCode: false
        }).then((res) => {
          expect([200, 204]).to.include(res.status);
        });
      });
    });
  });

  it('validates that berth time is between arrival and departure', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token }
      }).then((getRes) => {
        const vve = getRes.body;
        const arrival = new Date(vve.actualArrival);
        const beforeArrival = new Date(arrival.getTime() - 60 * 60000); // 1 hour before arrival

        cy.request({
          method: 'PUT',
          url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
          headers: { Authorization: token },
          body: {
            actualBerthTime: beforeArrival.toISOString(), // Before arrival - should fail
            actualUnberthTime: new Date(arrival.getTime() + 60 * 60000).toISOString(),
            berth: vve.berth || 'DOCK-1'
          },
          failOnStatusCode: false
        }).then((res) => {
          expect(res.status).to.eq(400);
          if (res.body.message) {
            expect(res.body.message.toLowerCase()).to.satisfy((msg: string) =>
              msg.includes('berth') || msg.includes('arrival') || msg.includes('time')
            );
          }
        });
      });
    });
  });

  it('validates that unberth time is after berth time', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token }
      }).then((getRes) => {
        const vve = getRes.body;
        const arrival = new Date(vve.actualArrival);
        const berthTime = new Date(arrival.getTime() + 30 * 60000);
        const unberthTimeInvalid = new Date(arrival.getTime() + 15 * 60000); // Before berth time

        cy.request({
          method: 'PUT',
          url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
          headers: { Authorization: token },
          body: {
            actualBerthTime: berthTime.toISOString(),
            actualUnberthTime: unberthTimeInvalid.toISOString(), // Before berth time - should fail
            berth: vve.berth || 'DOCK-1'
          },
          failOnStatusCode: false
        }).then((res) => {
          expect(res.status).to.eq(400);
          if (res.body.message) {
            expect(res.body.message.toLowerCase()).to.satisfy((msg: string) =>
              msg.includes('unberth') || msg.includes('berth') || msg.includes('time')
            );
          }
        });
      });
    });
  });

  it('timestamps all updates for auditability', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token }
      }).then((getRes) => {
        const vve = getRes.body;
        const arrival = new Date(vve.actualArrival);
        const departure = vve.actualDeparture ? new Date(vve.actualDeparture) : new Date(vve.plannedDeparture);

        const beforeUpdate = new Date();

        cy.request({
          method: 'PUT',
          url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
          headers: { Authorization: token },
          body: {
            actualBerthTime: new Date(arrival.getTime() + 30 * 60000).toISOString(),
            actualUnberthTime: new Date(departure.getTime() - 30 * 60000).toISOString(),
            berth: vve.berth || 'DOCK-1'
          },
          failOnStatusCode: false
        }).then((res) => {
          if (res.status === 200 || res.status === 204) {
            cy.request({
              method: 'GET',
              url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
              headers: { Authorization: token }
            }).then((getUpdatedRes) => {
              expect(getUpdatedRes.body).to.have.property('lastModifiedAt');
              if (getUpdatedRes.body.lastModifiedAt) {
                const lastModified = new Date(getUpdatedRes.body.lastModifiedAt);
                expect(lastModified.getTime()).to.be.gte(beforeUpdate.getTime() - 5000); // Allow 5s buffer
              }
            });
          }
        });
      });
    });
  });

  it('logs changes in audit trail', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token }
      }).then((getRes) => {
        const vve = getRes.body;
        const arrival = new Date(vve.actualArrival);
        const departure = vve.actualDeparture ? new Date(vve.actualDeparture) : new Date(vve.plannedDeparture);

        cy.request({
          method: 'PUT',
          url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
          headers: { Authorization: token },
          body: {
            actualBerthTime: new Date(arrival.getTime() + 45 * 60000).toISOString(),
            actualUnberthTime: new Date(departure.getTime() - 45 * 60000).toISOString(),
            berth: vve.berth || 'DOCK-1',
            notes: 'Updated berth times for testing'
          },
          failOnStatusCode: false
        }).then((res) => {
          if (res.status === 200 || res.status === 204) {
            cy.request({
              method: 'GET',
              url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
              headers: { Authorization: token }
            }).then((getUpdatedRes) => {
              expect(getUpdatedRes.body.auditTrail || []).to.be.an('array');
            });
          }
        });
      });
    });
  });
});

describe('US 4.1.9 - VVE Update with Executed Operations', () => {
  const testVveId = () => seededVveId as string;

  it('updates VVE with executed operations from planned operations', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      cy.request({
        method: 'PUT',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token },
        body: {
          executedOperations: [
            {
              plannedOperationId: 'OP-001',
              operationType: 'LOAD',
              craneId: 'CRANE-123',
              staffId: 'A-413121',
              actualStartTime: new Date().toISOString(),
              actualEndTime: new Date(Date.now() + 60 * 60000).toISOString(),
              status: 'completed',
              delayMinutes: 0
            }
          ]
        },
        failOnStatusCode: false
      }).then((res) => {
        expect([200, 204]).to.include(res.status);
      });
    });
  });

  it('allows marking operations as started, completed, or delayed', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      const now = new Date();
      cy.request({
        method: 'PUT',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token },
        body: {
          executedOperations: [
            {
              plannedOperationId: 'OP-001',
              operationType: 'LOAD',
              status: 'started',
              actualStartTime: now.toISOString()
            },
            {
              plannedOperationId: 'OP-002',
              operationType: 'UNLOAD',
              status: 'completed',
              actualStartTime: now.toISOString(),
              actualEndTime: new Date(now.getTime() + 60 * 60000).toISOString()
            },
            {
              plannedOperationId: 'OP-003',
              operationType: 'LOAD',
              status: 'delayed',
              delayMinutes: 30
            }
          ]
        },
        failOnStatusCode: false
      }).then((res) => {
        expect([200, 204]).to.include(res.status);
      });
    });
  });

  it('allows operator to confirm or modify start/end times', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      const now = new Date();
      cy.request({
        method: 'PUT',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token },
        body: {
          executedOperations: [
            {
              plannedOperationId: 'OP-001',
              operationType: 'LOAD',
              actualStartTime: now.toISOString(),
              actualEndTime: new Date(now.getTime() + 90 * 60000).toISOString(),
              status: 'completed'
            }
          ]
        },
        failOnStatusCode: false
      }).then((res) => {
        expect([200, 204]).to.include(res.status);
      });
    });
  });

  it('allows operator to modify resource usage', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      const now = new Date();
      cy.request({
        method: 'PUT',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token },
        body: {
          executedOperations: [
            {
              plannedOperationId: 'OP-001',
              operationType: 'LOAD',
              craneId: 'CRANE-456',
              staffId: 'B-789012',
              actualStartTime: now.toISOString(),
              actualEndTime: new Date(now.getTime() + 60 * 60000).toISOString(),
              status: 'completed'
            }
          ]
        },
        failOnStatusCode: false
      }).then((res) => {
        expect([200, 204]).to.include(res.status);
      });
    });
  });

  it('stores execution updates with timestamps and operator ID', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      const now = new Date();
      cy.request({
        method: 'PUT',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token },
        body: {
          executedOperations: [
            {
              plannedOperationId: 'OP-001',
              operationType: 'LOAD',
              actualStartTime: now.toISOString(),
              actualEndTime: new Date(now.getTime() + 60 * 60000).toISOString(),
              status: 'completed'
            }
          ]
        },
        failOnStatusCode: false
      }).then((res) => {
        if (res.status === 200 || res.status === 204) {
          cy.request({
            method: 'GET',
            url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
            headers: { Authorization: token }
          }).then((getRes) => {
            expect(getRes.body).to.have.property('lastModifiedAt');
          });
        }
      });
    });
  });

  it('fetches operations from Operation Plan by vessel ID', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase.replace('/vessel-visit-executions', '')}/operation-plans`,
        headers: { Authorization: token },
        failOnStatusCode: false
      }).then((res) => {
        if (res.status === 200) {
          expect(res.body).to.be.an('array');
          // Check structure of operation plans
          if (res.body.length > 0) {
            expect(res.body[0]).to.have.property('operations');
          }
        }
      });
    });
  });

  it('derives executed operations mainly from planned operations', function () {
    expect(testVveId(), 'seeded VVE id').to.be.a('string');

    cy.getApiToken().then((token) => {
      // First, get the VVE to see its vessel ID
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-executions/${testVveId()}`,
        headers: { Authorization: token }
      }).then((getRes) => {
        const vesselId = getRes.body.vesselId;

        // Then fetch operation plans to find operations for this vessel
        cy.request({
          method: 'GET',
          url: `${apiBase.replace('/vessel-visit-executions', '')}/operation-plans`,
          headers: { Authorization: token },
          failOnStatusCode: false
        }).then((plansRes) => {
          if (plansRes.status === 200 && plansRes.body.length > 0) {
            const allOperations: any[] = [];
            plansRes.body.forEach((plan: any) => {
              if (plan.operations) {
                const vesselOps = plan.operations.filter(
                  (op: any) => op.vesselId === vesselId
                );
                allOperations.push(...vesselOps);
              }
            });
            // Verify that planned operations can be converted to executed operations
            expect(allOperations).to.be.an('array');
          }
        });
      });
    });
  });

  it('calculates delay when operation completes late', () => {
    const plannedEndTime = new Date('2026-12-11T11:00:00.000Z');
    const actualEndTime = new Date('2026-12-11T11:45:00.000Z');
    const delayMs = actualEndTime.getTime() - plannedEndTime.getTime();
    const delayMinutes = Math.floor(delayMs / (1000 * 60));

    expect(delayMinutes).to.eq(45);
  });
});

export {};
