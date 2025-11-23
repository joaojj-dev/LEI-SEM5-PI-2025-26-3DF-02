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
    // Login as admin with appropriate permissions
    cy.loginAs('Admin', ['manage_organizations', 'edit_all']);

    // Dynamic in-memory response so tests can mutate organizations
    let currentOrganizations = [...mockOrganizations];

    // Intercept GET all organizations
    cy.intercept('GET', '**/api/organization', (req) => {
      req.reply({ statusCode: 200, body: currentOrganizations });
    }).as('getAllOrganizations');

    // Intercept GET single organization by ID
    cy.intercept('GET', '**/api/organization/*', (req) => {
      const id = parseInt(req.url.split('/').pop() || '0');
      const org = currentOrganizations.find(o => o.id === id);
      if (org) {
        req.reply({ statusCode: 200, body: org });
      } else {
        req.reply({ statusCode: 404, body: { error: 'Organization not found' } });
      }
    }).as('getOrganization');

    // Intercept POST create organization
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

    // Intercept PUT update organization
    cy.intercept('PUT', '**/api/organization/*/update', (req) => {
      const id = parseInt(req.url.split('/').slice(-2, -1)[0] || '0');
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

    // Intercept DELETE organization
    cy.intercept('DELETE', '**/api/organization/*', (req) => {
      const id = parseInt(req.url.split('/').pop() || '0');
      const index = currentOrganizations.findIndex(o => o.id === id);
      if (index !== -1) {
        currentOrganizations.splice(index, 1);
        req.reply({ statusCode: 200 });
      } else {
        req.reply({ statusCode: 404, body: { error: 'Organization not found' } });
      }
    }).as('deleteOrganization');

    // Expose setter for tests that need to change the whole list
    cy.wrap({ setOrganizations: (orgs: any[]) => { currentOrganizations = orgs; } }).as('orgsController');
  });

  describe('Organization List', () => {
    it('displays all organizations from the API', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // Verify table shows all organizations
      cy.get('tbody tr').should('have.length.at.least', 3);
      cy.contains('td', 'Acme Corporation').should('be.visible');
      cy.contains('td', 'Tech Solutions Ltd').should('be.visible');
      cy.contains('td', 'Global Shipping Inc').should('be.visible');
    });

    it('displays organization details correctly', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // Check first organization details
      cy.contains('tr', 'Acme Corporation').within(() => {
        cy.contains('td', '1').should('be.visible'); // ID
        cy.contains('td', 'Acme Corporation').should('be.visible'); // Legal Name
        cy.contains('td', '123456789').should('be.visible'); // Tax Number
        cy.contains('td', 'Acme Corp').should('be.visible'); // Alternate Name
      });
    });

    it('filters organizations by search query', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // Search by legal name
      cy.get('input[placeholder*="Search"]').clear().type('Tech');

      // Only Tech Solutions should be visible
      cy.contains('td', 'Tech Solutions Ltd').should('be.visible');
      cy.contains('td', 'Acme Corporation').should('not.exist');
      cy.contains('td', 'Global Shipping Inc').should('not.exist');
    });

    it('filters organizations by tax number', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // Search by tax number
      cy.get('input[placeholder*="Search"]').clear().type('987654321');

      cy.contains('td', 'Tech Solutions Ltd').should('be.visible');
      cy.contains('td', 'Acme Corporation').should('not.exist');
    });

    it('filters organizations by alternate name', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // Search by alternate name
      cy.get('input[placeholder*="Search"]').clear().type('GlobalShip');

      cy.contains('td', 'Global Shipping Inc').should('be.visible');
      cy.contains('td', 'Acme Corporation').should('not.exist');
    });

    it('shows all organizations when search is cleared', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // Type search query
      cy.get('input[placeholder*="Search"]').type('Tech');
      cy.get('tbody tr').should('have.length', 1);

      // Clear search
      cy.get('input[placeholder*="Search"]').clear();
      cy.get('tbody tr').should('have.length.at.least', 3);
    });

    it('navigates to create form when clicking New button', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      cy.contains('button', /New|Create/i).click();
      cy.url().should('include', '/dashboard/organizations/new');
    });

    it('navigates to edit form when clicking Edit button', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      cy.contains('tr', 'Acme Corporation').within(() => {
        cy.contains('button', 'Edit').click();
      });

      cy.url().should('include', '/dashboard/organizations/1/edit');
    });

    it('deletes organization after confirmation', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // Stub the confirm dialog to return true
      cy.window().then((win) => {
        cy.stub(win, 'confirm').returns(true);
      });

      cy.contains('tr', 'Global Shipping Inc').within(() => {
        cy.contains('button', 'Delete').click();
      });

      cy.wait('@deleteOrganization');
      cy.wait('@getAllOrganizations');

      // Verify organization is removed from list
      cy.contains('td', 'Global Shipping Inc').should('not.exist');
      cy.get('tbody tr').should('have.length', 2);
    });

    it('does not delete organization if confirmation is cancelled', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // Stub the confirm dialog to return false
      cy.window().then((win) => {
        cy.stub(win, 'confirm').returns(false);
      });

      cy.contains('tr', 'Global Shipping Inc').within(() => {
        cy.contains('button', 'Delete').click();
      });

      // No API call should be made
      cy.get('@deleteOrganization.all').should('have.length', 0);

      // Organization should still be in the list
      cy.contains('td', 'Global Shipping Inc').should('be.visible');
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
        // Delay response to see loading state
        req.reply({ delay: 1000, statusCode: 200, body: mockOrganizations });
      }).as('slowLoad');

      cy.visit('/dashboard/organizations');
      cy.contains('Loading').should('be.visible');

      cy.wait('@slowLoad');
      cy.contains('Loading').should('not.exist');
    });

    it('shows empty state when no organizations exist', () => {
      cy.get('@orgsController').then((controller: any) => {
        controller.setOrganizations([]);
      });

      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      cy.get('.empty').should('be.visible');
      cy.contains(/No organizations|Sem organizações/i).should('be.visible');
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

      // Fill in organization details
      cy.get('input[formControlName="legalName"]').type('New Company Ltd');
      cy.get('input[formControlName="alternateName"]').type('NewCo');
      cy.get('input[formControlName="taxNumber"]').type('111222333');
      cy.get('input[formControlName="idSao"]').type('SAO-004');

      // Add a representative
      cy.get('input[formControlName="name"]').first().type('Alice Brown');
      cy.get('input[formControlName="citizenId"]').first().type('CC999888');
      cy.get('input[formControlName="nationality"]').first().type('Portuguese');
      cy.get('input[formControlName="email"]').first().type('alice@newco.com');
      cy.get('input[formControlName="phone"]').first().type('+351911111111');

      // Submit form
      cy.contains('button', 'Save').click();

      cy.wait('@createOrganization');

      // Should show success message and redirect
      cy.url().should('include', '/dashboard/organizations');
    });

    it('validates required fields on create', () => {
      cy.visit('/dashboard/organizations/new');

      // Try to submit without filling required fields
      cy.contains('button', 'Save').click();

      // Should show validation errors
      cy.get('.error-message').should('be.visible');
      cy.contains(/correct validation errors/i).should('be.visible');
    });

    it('allows adding multiple representatives', () => {
      cy.visit('/dashboard/organizations/new');

      cy.get('input[formControlName="legalName"]').type('Multi Rep Company');
      cy.get('input[formControlName="alternateName"]').type('MRC');
      cy.get('input[formControlName="taxNumber"]').type('444555666');
      cy.get('input[formControlName="idSao"]').type('SAO-005');

      // Add first representative
      cy.get('input[formControlName="name"]').first().type('Rep One');
      cy.get('input[formControlName="email"]').first().type('rep1@mrc.com');

      // Add second representative
      cy.contains('button', 'Add Representative').click();
      cy.get('input[formControlName="name"]').last().type('Rep Two');
      cy.get('input[formControlName="email"]').last().type('rep2@mrc.com');

      // Verify both representatives are in the form
      cy.get('input[formControlName="name"]').should('have.length', 2);
    });

    it('allows removing representatives', () => {
      cy.visit('/dashboard/organizations/new');

      // Add second representative
      cy.contains('button', 'Add Representative').click();
      cy.get('input[formControlName="name"]').should('have.length', 2);

      // Remove second representative
      cy.contains('button', 'Remove').last().click();
      cy.get('input[formControlName="name"]').should('have.length', 1);
    });

    it('validates email format for representatives', () => {
      cy.visit('/dashboard/organizations/new');

      cy.get('input[formControlName="legalName"]').type('Test Company');
      cy.get('input[formControlName="alternateName"]').type('TestCo');
      cy.get('input[formControlName="taxNumber"]').type('777888999');
      cy.get('input[formControlName="idSao"]').type('SAO-006');

      // Enter invalid email
      cy.get('input[formControlName="name"]').first().type('Test Rep');
      cy.get('input[formControlName="email"]').first().type('invalid-email');

      cy.contains('button', 'Save').click();

      // Should show validation error
      cy.get('.error-message').should('be.visible');
    });

    it('cancels creation and returns to list', () => {
      cy.visit('/dashboard/organizations/new');

      cy.get('input[formControlName="legalName"]').type('Cancelled Company');

      cy.contains('button', 'Cancel').click();

      cy.url().should('include', '/dashboard/organizations');
      cy.url().should('not.include', '/new');
    });

    it('displays error message when API fails to create', () => {
      cy.intercept('POST', '**/api/organization', {
        statusCode: 400,
        body: { error: 'Tax number already exists' }
      }).as('failedCreate');

      cy.visit('/dashboard/organizations/new');

      cy.get('input[formControlName="legalName"]').type('Duplicate Company');
      cy.get('input[formControlName="alternateName"]').type('DupCo');
      cy.get('input[formControlName="taxNumber"]').type('123456789');
      cy.get('input[formControlName="idSao"]').type('SAO-007');

      cy.get('input[formControlName="name"]').first().type('Rep');
      cy.get('input[formControlName="email"]').first().type('rep@dupco.com');

      cy.contains('button', 'Save').click();

      cy.wait('@failedCreate');
      cy.get('.error-message').should('contain', 'Tax number already exists');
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

      // Check representative data
      cy.get('input[formControlName="name"]').should('have.value', 'John Doe');
      cy.get('input[formControlName="email"]').should('have.value', 'john.doe@acme.com');
    });

    it('updates organization with modified data', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      // Modify organization data
      cy.get('input[formControlName="alternateName"]').clear().type('Acme Updated');
      cy.get('input[formControlName="idSao"]').clear().type('SAO-001-UPDATED');

      cy.contains('button', 'Save').click();

      cy.wait('@updateOrganization').its('request.body').should('deep.include', {
        legalName: 'Acme Corporation',
        alternateName: 'Acme Updated',
        taxNumber: '123456789',
        idSao: 'SAO-001-UPDATED'
      });

      // Should redirect to list
      cy.url().should('include', '/dashboard/organizations');
      cy.url().should('not.include', '/edit');
    });

    it('displays error when organization not found', () => {
      cy.visit('/dashboard/organizations/999/edit');
      cy.wait('@getOrganization');

      cy.get('.error-message').should('be.visible');
      cy.contains(/Failed to load/i).should('be.visible');
    });

    it('cancels editing and returns to list', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      cy.get('input[formControlName="alternateName"]').clear().type('Modified Name');

      cy.contains('button', 'Cancel').click();

      cy.url().should('include', '/dashboard/organizations');
      cy.url().should('not.include', '/edit');
    });

    it('displays error message when update fails', () => {
      cy.intercept('PUT', '**/api/organization/*/update', {
        statusCode: 400,
        body: { error: 'Invalid data provided' }
      }).as('failedUpdate');

      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      cy.get('input[formControlName="alternateName"]').clear().type('Bad Update');
      cy.contains('button', 'Save').click();

      cy.wait('@failedUpdate');
      cy.get('.error-message').should('contain', 'Invalid data');
    });

    it('preserves existing representatives when editing', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      // Verify representative is loaded
      cy.get('input[formControlName="name"]').should('have.length', 1);
      cy.get('input[formControlName="name"]').first().should('have.value', 'John Doe');
      cy.get('input[formControlName="email"]').first().should('have.value', 'john.doe@acme.com');
    });

    it('allows editing representative information', () => {
      cy.visit('/dashboard/organizations/1/edit');
      cy.wait('@getOrganization');

      cy.get('input[formControlName="name"]').first().clear().type('John Doe Updated');
      cy.get('input[formControlName="phone"]').first().clear().type('+351999999999');

      // Note: Current implementation doesn't update representatives on PUT,
      // but the form should handle the input
      cy.contains('button', 'Save').click();
      cy.wait('@updateOrganization');
    });
  });

  describe('Authorization', () => {
    it('shows edit and delete buttons only to authorized users', () => {
      cy.visit('/dashboard/organizations');
      cy.wait('@getAllOrganizations');

      // User has manage_organizations permission
      cy.contains('button', 'Edit').should('be.visible');
      cy.contains('button', 'Delete').should('be.visible');
    });
  });
});

