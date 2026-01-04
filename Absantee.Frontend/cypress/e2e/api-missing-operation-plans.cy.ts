const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

describe('US 4.1.5 - Missing Operation Plans API Tests', () => {
  it('returns VVNs without operation plans (array response)', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-notifications/missing-plans`,
        headers: { Authorization: token }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.be.an('array');
      });
    });
  });

  it('supports date range filters', () => {
    cy.getApiToken().then((token) => {
      const from = '2026-01-01';
      const to = '2026-12-31';
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-notifications/missing-plans`,
        headers: { Authorization: token },
        qs: { from, to }
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body).to.be.an('array');
        if (res.body.length) {
          res.body.forEach((vvn: any) => {
            const arrival = new Date(vvn.estimatedArrival || vvn.targetDate);
            expect(arrival.getTime()).to.be.at.least(new Date(from).getTime());
            expect(arrival.getTime()).to.be.at.most(new Date(to).getTime());
          });
        }
      });
    });
  });

  it('returns expected fields when results exist', () => {
    cy.getApiToken().then((token) => {
      cy.request({
        method: 'GET',
        url: `${apiBase}/vessel-visit-notifications/missing-plans`,
        headers: { Authorization: token }
      }).then((res) => {
        expect(res.status).to.eq(200);
        if (res.body.length) {
          const vvn = res.body[0];
          expect(vvn).to.have.property('vvnId');
          expect(vvn).to.have.property('vesselId');
          expect(vvn).to.have.property('vesselName');
          expect(vvn).to.have.property('estimatedArrival');
          expect(vvn).to.have.property('estimatedDeparture');
          expect(vvn).to.have.property('targetDate');
          expect(vvn).to.have.property('status');
          expect(vvn).to.have.property('preferredDockId');
        }
      });
    });
  });
});

export {};

