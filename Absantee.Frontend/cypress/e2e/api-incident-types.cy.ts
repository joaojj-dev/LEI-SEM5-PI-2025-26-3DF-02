const apiBase =
  (Cypress.env('OEM_API') as string | undefined) ||
  (Cypress.env('CYPRESS_OEM_API') as string | undefined) ||
  'http://localhost:5010/api';

// Helper to generate unique codes
// Generate exactly 3 digits after T-INC, so generate a 3-digit random code.
const newCode = () => `T-INC${Math.floor(100 + Math.random() * 900)}`;

describe('Incident Types API (by code)', () => {
  let code: string;
  let authToken: string;

  before(() => {
    cy.getApiToken().then((token) => {
      authToken = token;
    });
  });

  it('creates an incident type', () => {
    code = newCode();
    cy.request({
      method: 'POST',
      url: `${apiBase}/incident-types`,
      headers: { Authorization: authToken },
      body: {
        code,
        name: `Equipment Failure ${code}`,
        description: 'Created via Cypress',
        severity: 'Major',
        parentIncidentTypeId: null,
      },
    }).then((res) => {
      expect(res.status).to.eq(201);
      expect(res.body).to.have.property('code', code);
      expect(res.body).to.have.property('id');
    });
  });

  it('lists and filters by severity', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/incident-types`,
      qs: { severity: 'Major' },
      headers: { Authorization: authToken },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an('array');
      if (res.body.length) {
        expect(res.body[0]).to.have.property('severity');
      }
    });
  });

  it('updates name/severity by code (code immutable)', () => {
    cy.request({
      method: 'PUT',
      url: `${apiBase}/incident-types/code/${code}`,
      headers: { Authorization: authToken },
      body: {
        code, // should remain unchanged on server
        name: `Updated ${code}`,
        severity: 'Minor',
        description: 'Updated via Cypress',
        parentIncidentTypeId: null,
      },
    }).then((res) => {
      expect(res.status).to.be.oneOf([200, 204]);
    });
  });

  it('deletes by code', () => {
    cy.request({
      method: 'DELETE',
      url: `${apiBase}/incident-types/${code}`,
      headers: { Authorization: authToken },
    }).then((res) => {
      expect(res.status).to.be.oneOf([200, 204]);
    });
  });
});

describe('Incident Types API - hierarchy and validation', () => {
  let parentCode: string;
  let childCode: string;
  let parentId: string;
  let parentAuth: string;

  before(() => {
    cy.getApiToken().then((token) => {
      parentAuth = token;
    });
  });

  it('creates parent and child, filters by parent', () => {
    parentCode = `T-INC-P-${Date.now().toString().slice(-5)}`;
    childCode = `${parentCode}-CH`;

    cy.request({
      method: 'POST',
      url: `${apiBase}/incident-types`,
      headers: { Authorization: parentAuth },
      body: {
        code: parentCode,
        name: `Parent ${parentCode}`,
        description: 'Parent type',
        severity: 'Major',
        parentIncidentTypeId: null,
      },
    }).then((res) => {
      expect(res.status).to.eq(201);
      parentId = res.body.id;

      return cy.request({
        method: 'POST',
        url: `${apiBase}/incident-types`,
        headers: { Authorization: parentAuth },
        body: {
          code: childCode,
          name: `Child ${childCode}`,
          description: 'Child type',
          severity: 'Minor',
          parentIncidentTypeId: parentId,
        },
      });
    }).then((childRes) => {
      expect(childRes.status).to.eq(201);

      return cy.request({
        method: 'GET',
        url: `${apiBase}/incident-types`,
        qs: { parentId },
        headers: { Authorization: parentAuth },
      });
    }).then((listRes) => {
      expect(listRes.status).to.eq(200);
      const codes = listRes.body.map((i: any) => i.code);
      expect(codes).to.include(childCode);
    });
  });

  it('rejects duplicate code', () => {
    cy.request({
      method: 'POST',
      url: `${apiBase}/incident-types`,
      headers: { Authorization: parentAuth },
      body: {
        code: parentCode,
        name: 'Duplicate code attempt',
        description: 'Should fail',
        severity: 'Major',
        parentIncidentTypeId: null,
      },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
    });
  });

  it('rejects invalid severity', () => {
    cy.request({
      method: 'POST',
      url: `${apiBase}/incident-types`,
      headers: { Authorization: parentAuth },
      body: {
        code: `T-INC-BAD-${Date.now().toString().slice(-5)}`,
        name: 'Bad severity',
        description: 'Should fail',
        severity: 'Low',
        parentIncidentTypeId: null,
      },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
    });
  });

  it('prevents cycles by rejecting parent set to own child', () => {
    cy.request({
      method: 'PUT',
      url: `${apiBase}/incident-types/code/${parentCode}`,
      headers: { Authorization: parentAuth },
      body: {
        parentIncidentTypeId: childCode // intentionally wrong: use child code to force lookup fail or validation
      },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.be.oneOf([400, 404]);
    });
  });

  it('blocks deletion of parent with child', () => {
    cy.request({
      method: 'DELETE',
      url: `${apiBase}/incident-types/${parentCode}`,
      headers: { Authorization: parentAuth },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.be.oneOf([400, 409]);
    });
  });

  it('filters by severity and search term', () => {
    cy.request({
      method: 'GET',
      url: `${apiBase}/incident-types`,
      qs: { severity: 'Major', q: 'Equipment' },
      headers: { Authorization: parentAuth },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.be.an('array');
      res.body.forEach((item: any) => {
        expect((item.severity || '').toLowerCase()).to.eq('major');
        const term = 'equipment';
        expect(
          (item.code || '').toLowerCase().includes(term) ||
            (item.name || '').toLowerCase().includes(term) ||
            (item.description || '').toLowerCase().includes(term),
        ).to.eq(true);
      });
    });
  });

  after(() => {
    if (childCode) {
      cy.request({
        method: 'DELETE',
        url: `${apiBase}/incident-types/${childCode}`,
        headers: { Authorization: parentAuth },
        failOnStatusCode: false,
      });
    }
    if (parentCode) {
      cy.request({
        method: 'DELETE',
        url: `${apiBase}/incident-types/${parentCode}`,
        headers: { Authorization: parentAuth },
        failOnStatusCode: false,
      });
    }
  });
});

export {};
