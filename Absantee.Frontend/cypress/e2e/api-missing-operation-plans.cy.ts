const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

describe('US 4.1.5 - Missing Operation Plans API Tests', () => {
  // ⚠️ IMPORTANT: These tests are currently SKIPPED because the backend API
  // is not yet implemented. Once the backend endpoints are ready, remove .skip to enable tests.

  const testVvnIds: number[] = [];

  afterEach(() => {
    // Cleanup test data
    testVvnIds.forEach((id) => {
      cy.request({
        method: 'DELETE',
        url: `${apiBase}/vessel-visit-notifications/${id}`,
        failOnStatusCode: false
      });
    });
    testVvnIds.length = 0;
  });

  // All tests in this suite are skipped until backend is implemented
  it.skip('placeholder - backend not yet implemented', () => {
    // When backend is ready, replace all it.skip with it and remove this placeholder
  });

  it.skip('should return empty list when all VVNs have operation plans', () => {
    cy.getApiToken().then((token) => {
      // Create VVN
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-VVN-001',
          vesselName: 'Test Vessel With Plan',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((vvnRes) => {
        const vvnId = vvnRes.body.id;
        testVvnIds.push(vvnId);

        // Create operation plan for this VVN
        cy.request({
          method: 'POST',
          url: `${apiBase}/operation-plans`,
          headers: { Authorization: token },
          body: {
            vvnId: vvnId,
            craneAssignment: 'CRANE-01',
            startTime: '2026-12-10T10:00:00Z',
            endTime: '2026-12-10T18:00:00Z',
            staffAssignments: ['STAFF-001', 'STAFF-002']
          }
        });

        // Get missing plans
        cy.request({
          method: 'GET',
          url: `${apiBase}/operation-plans/missing`,
          headers: { Authorization: token }
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body).to.be.an('array');
          expect(res.body).to.have.length(0);
        });
      });
    });
  });

  it.skip('should return VVNs without operation plans', () => {
    cy.getApiToken().then((token) => {
      // Create VVN with plan
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-VVN-WITH-PLAN',
          vesselName: 'Vessel With Plan',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((vvn1Res) => {
        testVvnIds.push(vvn1Res.body.id);

        cy.request({
          method: 'POST',
          url: `${apiBase}/operation-plans`,
          headers: { Authorization: token },
          body: {
            vvnId: vvn1Res.body.id,
            craneAssignment: 'CRANE-01',
            startTime: '2026-12-10T10:00:00Z',
            endTime: '2026-12-10T18:00:00Z'
          }
        });
      });

      // Create VVN without plan
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-VVN-WITHOUT-PLAN',
          vesselName: 'Vessel Without Plan',
          expectedArrival: '2026-12-10T10:00:00Z',
          expectedDeparture: '2026-12-10T22:00:00Z',
          berth: 'DOCK-2',
          status: 'Approved'
        }
      }).then((vvn2Res) => {
        testVvnIds.push(vvn2Res.body.id);

        // Get missing plans
        cy.request({
          method: 'GET',
          url: `${apiBase}/operation-plans/missing`,
          headers: { Authorization: token }
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body).to.be.an('array');
          expect(res.body).to.have.length(1);
          expect(res.body[0]).to.have.property('id', vvn2Res.body.id);
          expect(res.body[0]).to.have.property('vesselName', 'Vessel Without Plan');
        });
      });
    });
  });

  it.skip('should filter missing plans by date', () => {
    cy.getApiToken().then((token) => {
      // Create VVN for Dec 10
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-DEC-10',
          vesselName: 'December 10 Vessel',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((vvn1Res) => {
        testVvnIds.push(vvn1Res.body.id);
      });

      // Create VVN for Dec 11
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-DEC-11',
          vesselName: 'December 11 Vessel',
          expectedArrival: '2026-12-11T08:00:00Z',
          expectedDeparture: '2026-12-11T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((vvn2Res) => {
        testVvnIds.push(vvn2Res.body.id);

        // Get missing plans for Dec 10 only
        cy.request({
          method: 'GET',
          url: `${apiBase}/operation-plans/missing?date=2026-12-10`,
          headers: { Authorization: token }
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body).to.be.an('array');
          expect(res.body).to.have.length(1);
          expect(res.body[0].vesselName).to.eq('December 10 Vessel');
        });
      });
    });
  });

  it.skip('should only return approved VVNs', () => {
    cy.getApiToken().then((token) => {
      // Create pending VVN
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-PENDING',
          vesselName: 'Pending Vessel',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Pending'
        }
      }).then((vvn1Res) => {
        testVvnIds.push(vvn1Res.body.id);
      });

      // Create approved VVN
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-APPROVED',
          vesselName: 'Approved Vessel',
          expectedArrival: '2026-12-10T10:00:00Z',
          expectedDeparture: '2026-12-10T22:00:00Z',
          berth: 'DOCK-2',
          status: 'Approved'
        }
      }).then((vvn2Res) => {
        testVvnIds.push(vvn2Res.body.id);

        // Get missing plans
        cy.request({
          method: 'GET',
          url: `${apiBase}/operation-plans/missing`,
          headers: { Authorization: token }
        }).then((res) => {
          expect(res.status).to.eq(200);
          res.body.forEach((vvn: any) => {
            expect(vvn.status).to.eq('Approved');
          });
        });
      });
    });
  });

  it.skip('should return VVNs ordered by expected arrival', () => {
    cy.getApiToken().then((token) => {
      const vessels = [
        { time: '18:00:00', name: 'Late Vessel' },
        { time: '08:00:00', name: 'Early Vessel' },
        { time: '12:00:00', name: 'Mid Vessel' }
      ];

      // Create VVNs in random order
      vessels.forEach((vessel) => {
        cy.request({
          method: 'POST',
          url: `${apiBase}/vessel-visit-notifications`,
          headers: { Authorization: token },
          body: {
            vesselId: `TEST-${vessel.name.replace(' ', '-')}`,
            vesselName: vessel.name,
            expectedArrival: `2026-12-10T${vessel.time}Z`,
            expectedDeparture: `2026-12-10T23:00:00Z`,
            berth: 'DOCK-1',
            status: 'Approved'
          }
        }).then((res) => {
          testVvnIds.push(res.body.id);
        });
      });

      cy.wait(500); // Allow all to be created

      // Get missing plans
      cy.request({
        method: 'GET',
        url: `${apiBase}/operation-plans/missing`,
        headers: { Authorization: token }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.have.length(3);

        // Verify chronological order
        let previousTime = new Date(0);
        res.body.forEach((vvn: any) => {
          const arrivalTime = new Date(vvn.expectedArrival);
          expect(arrivalTime.getTime()).to.be.at.least(previousTime.getTime());
          previousTime = arrivalTime;
        });
      });
    });
  });

  it.skip('should regenerate operation plans for a day', () => {
    cy.getApiToken().then((token) => {
      // Create multiple VVNs
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-REGEN-1',
          vesselName: 'Vessel 1',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((res) => testVvnIds.push(res.body.id));

      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-REGEN-2',
          vesselName: 'Vessel 2',
          expectedArrival: '2026-12-10T12:00:00Z',
          expectedDeparture: '2026-12-10T22:00:00Z',
          berth: 'DOCK-2',
          status: 'Approved'
        }
      }).then((res) => testVvnIds.push(res.body.id));

      cy.wait(500);

      // Regenerate plans
      cy.request({
        method: 'POST',
        url: `${apiBase}/operation-plans/regenerate`,
        headers: { Authorization: token },
        body: {
          date: '2026-12-10',
          algorithm: 'FCFS',
          author: 'TestOperator',
          overwriteExisting: true
        }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.have.property('plansGenerated', 2);
        expect(res.body).to.have.property('algorithm', 'FCFS');
      });

      // Verify no missing plans now
      cy.request({
        method: 'GET',
        url: `${apiBase}/operation-plans/missing?date=2026-12-10`,
        headers: { Authorization: token }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.have.length(0);
      });
    });
  });

  it.skip('should support different scheduling algorithms', () => {
    cy.getApiToken().then((token) => {
      const algorithms = ['FCFS', 'Priority', 'ShortestJob', 'RoundRobin'];

      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-ALGO',
          vesselName: 'Algorithm Test Vessel',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((res) => {
        testVvnIds.push(res.body.id);

        algorithms.forEach((algorithm) => {
          cy.request({
            method: 'POST',
            url: `${apiBase}/operation-plans/regenerate`,
            headers: { Authorization: token },
            body: {
              date: '2026-12-10',
              algorithm: algorithm,
              author: 'TestOperator',
              overwriteExisting: true
            }
          }).then((regenRes) => {
            expect(regenRes.status).to.eq(200);
            expect(regenRes.body.algorithm).to.eq(algorithm);
          });
        });
      });
    });
  });

  it.skip('should return 409 when trying to overwrite without confirmation', () => {
    cy.getApiToken().then((token) => {
      // Create VVN
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-CONFLICT',
          vesselName: 'Conflict Test',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((vvnRes) => {
        testVvnIds.push(vvnRes.body.id);

        // Create existing plan
        cy.request({
          method: 'POST',
          url: `${apiBase}/operation-plans`,
          headers: { Authorization: token },
          body: {
            vvnId: vvnRes.body.id,
            craneAssignment: 'CRANE-01',
            startTime: '2026-12-10T10:00:00Z',
            endTime: '2026-12-10T18:00:00Z'
          }
        });

        // Try to regenerate without confirmation
        cy.request({
          method: 'POST',
          url: `${apiBase}/operation-plans/regenerate`,
          headers: { Authorization: token },
          body: {
            date: '2026-12-10',
            algorithm: 'FCFS',
            author: 'TestOperator',
            overwriteExisting: false
          },
          failOnStatusCode: false
        }).then((res) => {
          expect(res.status).to.eq(409);
          expect(res.body).to.have.property('existingPlansCount');
          expect(res.body.existingPlansCount).to.be.greaterThan(0);
          expect(res.body.message).to.include('overwrite');
        });
      });
    });
  });

  it.skip('should return 400 for invalid algorithm', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/operation-plans/regenerate`,
        headers: { Authorization: token },
        body: {
          date: '2026-12-10',
          algorithm: 'InvalidAlgorithm',
          author: 'TestOperator'
        },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.message.toLowerCase()).to.include('algorithm');
      });
    });
  });

  it.skip('should return 400 for invalid date', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'POST',
        url: `${apiBase}/operation-plans/regenerate`,
        headers: { Authorization: token },
        body: {
          date: 'invalid-date',
          algorithm: 'FCFS',
          author: 'TestOperator'
        },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.message.toLowerCase()).to.include('date');
      });
    });
  });

  it.skip('should check existing plans count for a date', () => {
    cy.getApiToken().then((token) => {
      // Create 2 VVNs with plans and 1 without
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-CHECK-1',
          vesselName: 'Vessel 1',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((res) => {
        testVvnIds.push(res.body.id);
        cy.request({
          method: 'POST',
          url: `${apiBase}/operation-plans`,
          headers: { Authorization: token },
          body: { vvnId: res.body.id, craneAssignment: 'CRANE-01', startTime: '2026-12-10T10:00:00Z', endTime: '2026-12-10T18:00:00Z' }
        });
      });

      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-CHECK-2',
          vesselName: 'Vessel 2',
          expectedArrival: '2026-12-10T12:00:00Z',
          expectedDeparture: '2026-12-10T22:00:00Z',
          berth: 'DOCK-2',
          status: 'Approved'
        }
      }).then((res) => {
        testVvnIds.push(res.body.id);
        cy.request({
          method: 'POST',
          url: `${apiBase}/operation-plans`,
          headers: { Authorization: token },
          body: { vvnId: res.body.id, craneAssignment: 'CRANE-02', startTime: '2026-12-10T10:00:00Z', endTime: '2026-12-10T18:00:00Z' }
        });
      });

      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-CHECK-3',
          vesselName: 'Vessel 3',
          expectedArrival: '2026-12-10T16:00:00Z',
          expectedDeparture: '2026-12-10T23:00:00Z',
          berth: 'DOCK-3',
          status: 'Approved'
        }
      }).then((res) => {
        testVvnIds.push(res.body.id);
      });

      cy.wait(500);

      // Check existing plans
      cy.request({
        method: 'GET',
        url: `${apiBase}/operation-plans/check-existing?date=2026-12-10`,
        headers: { Authorization: token }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.have.property('existingPlansCount', 2);
        expect(res.body).to.have.property('totalVVNsCount', 3);
        expect(res.body).to.have.property('missingPlansCount', 1);
      });
    });
  });

  it.skip('should get regeneration history', () => {
    cy.getApiToken().then((token) => {
      // Create VVN and regenerate
      cy.request({
        method: 'POST',
        url: `${apiBase}/vessel-visit-notifications`,
        headers: { Authorization: token },
        body: {
          vesselId: 'TEST-HISTORY',
          vesselName: 'History Test',
          expectedArrival: '2026-12-10T08:00:00Z',
          expectedDeparture: '2026-12-10T20:00:00Z',
          berth: 'DOCK-1',
          status: 'Approved'
        }
      }).then((res) => {
        testVvnIds.push(res.body.id);

        cy.request({
          method: 'POST',
          url: `${apiBase}/operation-plans/regenerate`,
          headers: { Authorization: token },
          body: {
            date: '2026-12-10',
            algorithm: 'FCFS',
            author: 'TestOperator'
          }
        });

        // Get history
        cy.request({
          method: 'GET',
          url: `${apiBase}/operation-plans/regeneration-history`,
          headers: { Authorization: token }
        }).then((historyRes) => {
          expect(historyRes.status).to.eq(200);
          expect(historyRes.body).to.be.an('array');
          expect(historyRes.body.length).to.be.greaterThan(0);

          const lastEntry = historyRes.body[0];
          expect(lastEntry).to.have.property('date');
          expect(lastEntry).to.have.property('algorithm');
          expect(lastEntry).to.have.property('author');
          expect(lastEntry).to.have.property('plansGenerated');
        });
      });
    });
  });
});

export {};

