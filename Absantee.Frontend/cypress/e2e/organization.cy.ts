/// <reference types="cypress" />

describe('Organization Management Component', () => {
  const mockOrganizations = [
    {
      id: 1,
      legalName: 'Acme Corporation',
      alternateName: 'Acme Corp',
      taxNumber: '123456789',
      idSao: 'SAO-001',
      representatives: [
        {
          id: 1,
          name: 'John Doe',
          citizenId: 'CC123456',
          nationality: 'Portuguese',
          email: 'john.doe@acme.com',
          phone: '+351912345678',
          organizationId: 1,
          isActive: true
        }
      ],
      staff: [],
      createdTime: '2024-01-15T10:00:00Z',
      updatedTime: '2024-01-15T10:00:00Z'
    },
    {
      id: 2,
      legalName: 'Tech Solutions Ltd',
      alternateName: 'TechSol',
      taxNumber: '987654321',
      idSao: 'SAO-002',
      representatives: [
        {
          id: 2,
          name: 'Jane Smith',
          citizenId: 'CC654321',
          nationality: 'Spanish',
          email: 'jane.smith@techsol.com',
          phone: '+351923456789',
          organizationId: 2,
          isActive: true
        }
      ],
      staff: [],
      createdTime: '2024-02-10T14:30:00Z',
      updatedTime: '2024-02-10T14:30:00Z'
    },
    {
      id: 3,
      legalName: 'Global Shipping Inc',
      alternateName: 'GlobalShip',
      taxNumber: '555123789',
      idSao: 'SAO-003',
      representatives: [],
      staff: [],
      createdTime: '2024-03-05T09:15:00Z',
      updatedTime: '2024-03-05T09:15:00Z'
    }
  ];

  beforeEach(() => {
    cy.loginAs('Admin', ['manage_organizations', 'edit_all']);

    let currentOrganizations = [...mockOrganizations];

    cy.intercept('GET', '**/api/organization', (req) => {
      req.reply({ statusCode: 200, body: currentOrganizations });
    }).as('getAllOrganizations');

    cy.intercept('GET', '**/api/organization/*', (req) => {
      const id = parseInt(req.url.split('/').pop() || '0', 10);
      const org = currentOrganizations.find(o => o.id === id);
      if (org) {
        req.reply({ statusCode: 200, body: org });
      } else {
        req.reply({ statusCode: 404, body: { error: 'Organization not found' } });
      }
    }).as('getOrganization');

    cy.intercept('POST', '**/api/organization', (req) => {
      const newId = Math.max(...currentOrganizations.map(o => o.id || 0)) + 1;
      const newOrg = {
        ...req.body,
        id: newId,
        createdTime: new Date().toISOString(),
        updatedTime: new Date().toISOString(),
        staff: []
      };
      currentOrganizations.push(newOrg);
      req.reply({ statusCode: 201, body: newOrg });
    }).as('createOrganization');

    cy.intercept('PUT', '**/api/organization/*/update', (req) => {
      const id = parseInt(req.url.split('/').slice(-2, -1)[0] || '0', 10);
      const index = currentOrganizations.findIndex(o => o.id === id);
      if (index !== -1) {
        currentOrganizations[index] = {
          ...currentOrganizations[index],
          ...req.body,
          updatedTime: new Date().toISOString()
        };
        req.reply({ statusCode: 200, body: currentOrganizations[index] });
      } else {
        req.reply({ statusCode: 404, body: { error: 'Organization not found' } });
      }
    }).as('updateOrganization');

    cy.intercept('DELETE', '**/api/organization/*', (req) => {
      const id = parseInt(req.url.split('/').pop() || '0', 10);
      const index = currentOrganizations.findIndex(o => o.id === id);
      if (index !== -1) {
        currentOrganizations.splice(index, 1);
        req.reply({ statusCode: 200 });
      } else {
        req.reply({ statusCode: 404, body: { error: 'Organization not found' } });
      }
    }).as('deleteOrganization');

    cy.wrap({ setOrganizations: (orgs: any[]) => { currentOrganizations = orgs; } }).as('orgsController');
  });

  describe('Organization List', () => {
    it('displays all organizations from the API', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      cy.get('tbody tr').should('have.length.at.least', 3);
      cy.contains('td', 'Acme Corporation').should('be.visible');
      cy.contains('td', 'Tech Solutions Ltd').should('be.visible');
      cy.contains('td', 'Global Shipping Inc').should('be.visible');
    });

    it('displays organization details correctly', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      cy.contains('tr', 'Acme Corporation').within(() => {
        cy.contains('td', '1').should('be.visible');
        cy.contains('td', 'Acme Corporation').should('be.visible');
        cy.contains('td', '123456789').should('be.visible');
        cy.contains('td', 'Acme Corp').should('be.visible');
      });
    });

    it('navigates to edit form when clicking Edit button', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      cy.contains('tr', 'Acme Corporation').within(() => {
        cy.contains('button', 'Edit').click();
      });

      cy.url().should('include', '/dashboard/organizations/1/edit');
    });

    it('displays error message when API fails to load organizations', () => {
      cy.intercept('GET', '**/api/organization', {
        statusCode: 500,
        body: { error: 'Internal server error' }
      }).as('failedLoad');

      cy.visit('/dashboard/organizations');
      cy.wait('@failedLoad');

      cy.get('.error').should('contain', 'Erro ao carregar');
    });

    it('displays loading indicator while fetching organizations', () => {
      cy.intercept('GET', '**/api/organization', (req) => {
        req.reply({ delay: 1000, statusCode: 200, body: mockOrganizations });
      }).as('slowLoad');

      cy.visit('/dashboard/organizations');
      cy.contains('Loading').should('be.visible');

      cy.wait('@slowLoad');
      cy.contains('Loading').should('not.exist');
    });
  });

  describe('Organization Form - Create', () => {
    it('displays empty form for creating new organization', () => {
      cy.visit('/dashboard/organizations/new');

      cy.contains('h2', 'Create Organization').should('be.visible');
      cy.get('input[formControlName="legalName"]').should('have.value', '');
      cy.get('input[formControlName="alternateName"]').should('have.value', '');
      cy.get('input[formControlName="taxNumber"]').should('have.value', '');
      cy.get('input[formControlName="idSao"]').should('have.value', '');
    });

    it('creates a new organization with valid data', () => {
      cy.visit('/dashboard/organizations/new');

      cy.get('input[formControlName="legalName"]').type('New Company Ltd');
      cy.get('input[formControlName="alternateName"]').type('NewCo');
      cy.get('input[formControlName="taxNumber"]').type('111222333');
      cy.get('input[formControlName="idSao"]').type('SAO-004');

      cy.get('input[formControlName="name"]').first().type('Alice Brown');
      cy.get('input[formControlName="citizenId"]').first().type('CC999888');
      cy.get('input[formControlName="nationality"]').first().type('Portuguese');
      cy.get('input[formControlName="email"]').first().type('alice@newco.com');
      cy.get('input[formControlName="phone"]').first().type('+351911111111');

      cy.contains('button', 'Save').click();

      cy.wait('@createOrganization');

      cy.url().should('include', '/dashboard/organizations');
    });

    it('allows adding multiple representatives', () => {
      cy.visit('/dashboard/organizations/new');

      cy.get('input[formControlName="legalName"]').type('Multi Rep Company');
      cy.get('input[formControlName="alternateName"]').type('MRC');
      cy.get('input[formControlName="taxNumber"]').type('444555666');
      cy.get('input[formControlName="idSao"]').type('SAO-005');

      cy.get('input[formControlName="name"]').first().type('Rep One');
      cy.get('input[formControlName="email"]').first().type('rep1@mrc.com');

      cy.contains('button', 'Add Representative').click();
      cy.get('input[formControlName="name"]').last().type('Rep Two');
      cy.get('input[formControlName="email"]').last().type('rep2@mrc.com');

      cy.get('input[formControlName="name"]').should('have.length', 2);
    });

    it('allows removing representatives', () => {
      cy.visit('/dashboard/organizations/new');

      cy.contains('button', 'Add Representative').click();
      cy.get('input[formControlName="name"]').should('have.length', 2);

      cy.contains('button', 'Remove').last().click();
      cy.get('input[formControlName="name"]').should('have.length', 1);
    });

    it('cancels creation and returns to list', () => {
      cy.visit('/dashboard/organizations/new');

      cy.get('input[formControlName="legalName"]').type('Cancelled Company');

      cy.contains('button', 'Cancel').click();

      cy.url().should('include', '/dashboard/organizations');
      cy.url().should('not.include', '/new');
    });
  });

  describe('Organization Form - Edit', () => {
    it('loads existing organization data for editing', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      cy.contains('h2', 'Edit Organization').should('be.visible');
      cy.get('input[formControlName="legalName"]').should('have.value', 'Acme Corporation');
      cy.get('input[formControlName="alternateName"]').should('have.value', 'Acme Corp');
      cy.get('input[formControlName="taxNumber"]').should('have.value', '123456789');
      cy.get('input[formControlName="idSao"]').should('have.value', 'SAO-001');

      cy.get('input[formControlName="name"]').should('have.value', 'John Doe');
      cy.get('input[formControlName="email"]').should('have.value', 'john.doe@acme.com');
    });

    it('updates organization with modified data', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      cy.get('input[formControlName="alternateName"]').clear().type('Acme Updated');
      cy.get('input[formControlName="idSao"]').clear().type('SAO-001-UPDATED');

      cy.contains('button', 'Save').click();

      cy.wait('@updateOrganization').its('request.body').should('deep.include', {
        legalName: 'Acme Corporation',
        alternateName: 'Acme Updated',
        taxNumber: '123456789',
        idSao: 'SAO-001-UPDATED'
      });

      cy.url().should('include', '/dashboard/organizations');
      cy.url().should('not.include', '/edit');
    });

    it('cancels editing and returns to list', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      cy.get('input[formControlName="alternateName"]').clear().type('Modified Name');

      cy.contains('button', 'Cancel').click();

      cy.url().should('include', '/dashboard/organizations');
      cy.url().should('not.include', '/edit');
    });

    it('preserves existing representatives when editing', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      cy.get('input[formControlName="name"]').should('have.length', 1);
      cy.get('input[formControlName="name"]').first().should('have.value', 'John Doe');
      cy.get('input[formControlName="email"]').first().should('have.value', 'john.doe@acme.com');
    });

    it('allows editing representative information', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      cy.get('input[formControlName="name"]').first().clear().type('John Doe Updated');
      cy.get('input[formControlName="phone"]').first().clear().type('+351999999999');

      cy.contains('button', 'Save').click();
      cy.wait('@updateOrganization');
    });
  });
});
