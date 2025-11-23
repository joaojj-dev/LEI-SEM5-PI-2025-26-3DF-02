/// <reference types="cypress" />

describe('User Management Component', () => {
  const mockUsers = [
    {
      userId: 1,
      externalId: 'ext-001',
      email: 'john.doe@test.com',
      name: 'John Doe',
      role: 'Employee',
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
      role: 'Manager',
      isActive: true,
      permissions: ['VIEW_REPORTS']
    }
  ];

  beforeEach(() => {
    // allow tests to run as an Admin user
    cy.loginAs('Admin', ['MANAGE_USERS']);

    // dynamic in-memory response so tests can mutate returned users
    let currentUsers = [...mockUsers];

    cy.intercept('GET', '**/api/user', (req) => {
      req.reply({ statusCode: 200, body: currentUsers });
    }).as('getAllUsers');

    // handle role updates - update currentUsers so subsequent GETs reflect the change
    cy.intercept('PUT', '**/api/user/*/role', (req) => {
      const externalId = req.url.split('/').slice(-2, -1)[0] || req.url.split('/').pop();
      const newRole = req.body?.role;
      currentUsers = currentUsers.map(u => u.externalId === externalId ? { ...u, role: newRole } : u);
      req.reply({ statusCode: 200, body: currentUsers.find(u => u.externalId === externalId) });
    }).as('updateRole');

    // handle activate/deactivate
    cy.intercept('PATCH', '**/api/user/*/activate', (req) => {
      const externalId = req.url.split('/').slice(-2, -1)[0] || req.url.split('/').pop();
      currentUsers = currentUsers.map(u => u.externalId === externalId ? { ...u, isActive: true } : u);
      req.reply({ statusCode: 200 });
    }).as('activateUser');

    cy.intercept('PATCH', '**/api/user/*/deactivate', (req) => {
      const externalId = req.url.split('/').slice(-2, -1)[0] || req.url.split('/').pop();
      currentUsers = currentUsers.map(u => u.externalId === externalId ? { ...u, isActive: false } : u);
      req.reply({ statusCode: 200 });
    }).as('deactivateUser');

    // expose setter for tests that need to change the whole list
    cy.wrap({ setUsers: (users: any[]) => { currentUsers = users; } }).as('usersController');
  });

  it('lists all users returned by the API', () => {
    cy.visit('/admin/user-management');
    cy.wait('@getAllUsers');

    // expect three rows (tbody tr) and specific emails shown
    cy.get('tbody tr').should('have.length.at.least', 3);
    cy.contains('td', 'john.doe@test.com').should('be.visible');
    cy.contains('td', 'jane.admin@test.com').should('be.visible');
    cy.contains('td', 'bob.manager@test.com').should('be.visible');
  });

  it('allows editing a role and shows success message', () => {
    cy.visit('/admin/user-management');
    cy.wait('@getAllUsers');

    // Open edit for Bob
    cy.contains('tr', 'bob.manager@test.com').within(() => {
      cy.contains('button', 'Edit Role').click();
      cy.get('.edit-select').select('HR');
      cy.contains('button', 'Save').click();
    });

    cy.wait('@updateRole');

    // component sets successMessage on next -> show alert-success
    cy.get('.alert-success').should('contain', 'Role updated successfully');

    // After update, the table should reflect the role change
    cy.wait('@getAllUsers');
    cy.contains('tr', 'bob.manager@test.com').within(() => {
      cy.contains('td', 'HR').should('be.visible');
    });
  });

  it('cancels editing role without persisting changes', () => {
    cy.visit('/admin/user-management');
    cy.wait('@getAllUsers');

    cy.contains('tr', 'bob.manager@test.com').within(() => {
      cy.contains('button', 'Edit Role').click();
      cy.get('.edit-select').select('Admin');
      cy.contains('button', 'Cancel').click();
      // original role remains
      cy.contains('td', 'Manager').should('be.visible');
    });
  });

  it('disables Edit Role button for inactive users', () => {
    cy.visit('/admin/user-management');
    cy.wait('@getAllUsers');

    cy.contains('tr', 'john.doe@test.com').within(() => {
      cy.contains('button', 'Edit Role').should('be.disabled');
    });
  });

  it('activates and deactivates a user', () => {
    cy.visit('/admin/user-management');
    cy.wait('@getAllUsers');

    // Activate John (currently inactive)
    cy.contains('tr', 'john.doe@test.com').within(() => {
      cy.contains('button', 'Activate').click();
    });
    cy.wait('@activateUser');
    cy.wait('@getAllUsers');
    cy.get('.alert-success').should('contain', 'User activated');

    // Deactivate Bob
    cy.contains('tr', 'bob.manager@test.com').within(() => {
      cy.contains('button', 'Deactivate').click();
    });
    cy.wait('@deactivateUser');
    cy.wait('@getAllUsers');
    cy.get('.alert-success').should('contain', 'User deactivated');
  });

  it('filters users by search input', () => {
    cy.visit('/admin/user-management');
    cy.wait('@getAllUsers');

    cy.get('input[placeholder="Search"]').clear().type('jane');
    cy.contains('td', 'jane.admin@test.com').should('be.visible');
    cy.get('tbody tr').should('have.length', 1);
  });

  it('shows empty state when no users returned', function () {
    // set the users to empty via the controller created in beforeEach
    // cast to any to satisfy TS that this alias contains our controller object
    cy.get('@usersController').then((ctrl: any) => {
      ctrl.setUsers([]);
    });
9
    cy.visit('/admin/user-management');
    cy.wait('@getAllUsers');

    cy.get('.empty').should('contain', 'No users found');
  });

  it('shows error on failed role update', () => {
    // override the PUT handler to return 400 for this test
    cy.intercept('PUT', '**/api/user/*/role', {
      statusCode: 400,
      body: { message: 'Invalid role specified' }
    }).as('updateRoleFail');

    cy.visit('/admin/user-management');
    cy.wait('@getAllUsers');

    cy.contains('tr', 'bob.manager@test.com').within(() => {
      cy.contains('button', 'Edit Role').click();
      cy.get('.edit-select').select('HR');
      cy.contains('button', 'Save').click();
    });

    cy.wait('@updateRoleFail');
    cy.get('.alert-danger').should('contain', 'Invalid role specified');
  });
});
