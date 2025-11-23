/// <reference types="cypress" />

describe('User Management Component', () => {
  const mockUsers = [
    {
      userId: 1,
      externalId: 'ext-001',
      email: 'john.doe@test.com',
      name: 'John Doe',
      role: 'PortAuthorityOfficer',
      isActive: false,
      permissions: []
    },
    {
      userId: 2,
      externalId: 'ext-002',
      email: 'jane.admin@test.com',
      name: 'Jane Admin',
      role: 'Admin',
      isActive: true,
      permissions: ['MANAGE_USERS']
    },
    {
      userId: 3,
      externalId: 'ext-003',
      email: 'bob.manager@test.com',
      name: 'Bob Manager',
      role: 'LogisticsOperator',
      isActive: true,
      permissions: ['VIEW_REPORTS']
    }
  ];
  const usersPath = '/dashboard/users';
  let currentUsers = [...mockUsers];

  const extractExternalId = (url: string, marker: string): string | null => {
    const parts = url.split('/');
    const index = parts.indexOf(marker);
    return index > 0 ? parts[index - 1] : null;
  };

  const interceptUserApis = () => {
    cy.intercept('GET', '**/api/user', (req) => {
      req.reply({ statusCode: 200, body: currentUsers });
    }).as('getAllUsers');

    cy.intercept('PUT', '**/api/user/*/role', (req) => {
      const externalId = extractExternalId(req.url, 'role');
      const newRole = req.body?.role;

      if (externalId) {
        currentUsers = currentUsers.map((user) =>
          user.externalId === externalId ? { ...user, role: newRole } : user
        );
        req.reply({ statusCode: 200, body: currentUsers.find((u) => u.externalId === externalId) });
      } else {
        req.reply({ statusCode: 400, body: { message: 'Invalid user' } });
      }
    }).as('updateRole');

    cy.intercept('PATCH', '**/api/user/*/activate', (req) => {
      const externalId = extractExternalId(req.url, 'activate');
      if (externalId) {
        currentUsers = currentUsers.map((user) =>
          user.externalId === externalId ? { ...user, isActive: true } : user
        );
      }
      req.reply({ statusCode: 200 });
    }).as('activateUser');

    cy.intercept('PATCH', '**/api/user/*/deactivate', (req) => {
      const externalId = extractExternalId(req.url, 'deactivate');
      if (externalId) {
        currentUsers = currentUsers.map((user) =>
          user.externalId === externalId ? { ...user, isActive: false } : user
        );
      }
      req.reply({ statusCode: 200 });
    }).as('deactivateUser');
  };

  const visitUserManagement = (alias = '@getAllUsers') => {
    cy.visit(usersPath);
    if (alias) {
      cy.wait(alias);
    }
  };

  beforeEach(() => {
    currentUsers = [...mockUsers];
    cy.loginAs('Admin', ['MANAGE_USERS']);
    interceptUserApis();
  });

  it('lists all users returned by the API', () => {
    visitUserManagement();

    cy.get('tbody tr', { timeout: 10000 }).should('have.length', 3);
    cy.contains('td', 'john.doe@test.com').should('be.visible');
    cy.contains('td', 'jane.admin@test.com').should('be.visible');
    cy.contains('td', 'bob.manager@test.com').should('be.visible');
  });

  it('filters users by search input', () => {
    visitUserManagement();
    cy.get('tbody tr', { timeout: 10000 }).should('have.length', 3);

    cy.get('.controls input')
      .clear()
      .type('jane');

    cy.contains('td', 'jane.admin@test.com').should('be.visible');
    cy.get('tbody tr').should('have.length', 1);
  });
});
