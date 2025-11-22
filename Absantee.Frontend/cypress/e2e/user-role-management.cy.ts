/// <reference types="cypress" />

describe('User Role Management (US 3.2.5)', () => {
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
    // Mock GET all users - must be before cy.visit
    cy.intercept('GET', '**/api/user', {
      statusCode: 200,
      body: mockUsers
    }).as('getAllUsers');

    // Admin user logged in (this also does cy.visit('/'))
    cy.loginAs('Admin', ['MANAGE_USERS']);
  });

  describe('Status display', () => {
    it('should show deactivated status for users set to "deactivated" by default', () => {
      cy.visit('/dashboard/users');
      cy.wait('@getAllUsers');

      // John Doe should be inactive
      cy.contains('tr', 'john.doe@test.com').within(() => {
        cy.get('.badge').should('contain.text', 'Inactive');
      });
    });

    it('should show active status for activated users', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      // Jane Admin should be active
      cy.contains('tr', 'jane.admin@test.com').within(() => {
        cy.get('.badge.badge-success').should('contain.text', 'Active');
      });
    });
  });

  describe('Role Assignment and Updates', () => {
    it('should allow Admin to update user role', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      // Mock the update role endpoint
      cy.intercept('PUT', '**/api/user/ext-003/role', {
        statusCode: 200,
        body: {
          ...mockUsers[2],
          role: 'HR'
        }
      }).as('updateRole');

      // Click Edit Role for Bob Manager
      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.get('.edit-btn').click();
      });

      // Select new role (now outside the tr because of re-render)
      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.get('.edit-select').select('HR');
        cy.get('.save-btn').click();
      });

      cy.wait('@updateRole');

      // Should show success message
      cy.get('.alert-success').should('contain.text', 'Role updated successfully');
    });

    it('should cancel role editing without making changes', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.get('.edit-btn').click();
      });

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        // Change role in dropdown
        cy.get('.edit-select').select('Admin');

        // Click Cancel
        cy.get('.cancel-btn').click();
      });

      // Should still show original role
      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.contains('td', 'Manager').should('be.visible');
      });
    });

    it('should display available internal roles in dropdown', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.get('.edit-btn').click();
      });

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        // Check that all roles are available
        cy.get('.edit-select option').should('have.length', 5);
        cy.get('.edit-select option').should('contain', 'Admin');
        cy.get('.edit-select option').should('contain', 'Manager');
        cy.get('.edit-select option').should('contain', 'HR');
        cy.get('.edit-select option').should('contain', 'Employee');
        cy.get('.edit-select option').should('contain', 'Viewer');
      });
    });

    it('should disable Edit Role button for inactive users', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.contains('tr', 'john.doe@test.com').within(() => {
        cy.get('.edit-btn').should('be.disabled');
      });
    });

    it('should handle role update errors gracefully', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.intercept('PUT', '**/api/user/ext-003/role', {
        statusCode: 400,
        body: { message: 'Invalid role specified' }
      }).as('updateRoleFail');

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.get('.edit-btn').click();
      });

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.get('.edit-select').select('HR');
        cy.get('.save-btn').click();
      });

      cy.wait('@updateRoleFail');

      cy.get('.alert-danger').should('contain', 'Invalid role specified');
    });
  });

  describe('Activation toggles', () => {
    it('should allow Admin to activate a deactivated user', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.intercept('PATCH', '**/api/user/ext-001/activate', {
        statusCode: 200
      }).as('activateUser');

      cy.contains('tr', 'john.doe@test.com').within(() => {
        cy.contains('button', 'Activate').click();
      });

      cy.wait('@activateUser');

      cy.get('.alert-success').should('contain', 'User activated');
    });

    it('should allow Admin to deactivate an active user', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.intercept('PATCH', '**/api/user/ext-003/deactivate', {
        statusCode: 200
      }).as('deactivateUser');

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.contains('button', 'Deactivate').click();
      });

      cy.wait('@deactivateUser');

      cy.get('.alert-success').should('contain', 'User deactivated');
    });
  });

  describe('Search and Filter', () => {
    it('should filter users by role', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      // Search for Admin role
      cy.get('input[placeholder="Search"]').clear().type('Admin');

      // Should only show Jane Admin
      cy.contains('td', 'jane.admin@test.com').should('be.visible');
      cy.contains('td', 'john.doe@test.com').should('not.exist');
      cy.contains('td', 'bob.manager@test.com').should('not.exist');
    });

    it('should filter users by email', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.get('input[placeholder="Search"]').clear().type('jane');

      cy.contains('td', 'jane.admin@test.com').should('be.visible');
      cy.get('tbody tr').should('have.length', 1);
    });

    it('should filter users by name', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.get('input[placeholder="Search"]').clear().type('Bob');

      cy.contains('td', 'Bob Manager').should('be.visible');
      cy.get('tbody tr').should('have.length', 1);
    });

    it('should show all users when search is cleared', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      cy.get('input[placeholder="Search"]').type('Admin');
      cy.get('tbody tr').should('have.length', 1);

      cy.get('input[placeholder="Search"]').clear();
      cy.get('tbody tr').should('have.length', mockUsers.length);
    });
  });

  describe('Internal Role Determines System Access', () => {
    it('should show that different roles have different permissions', () => {
      // This test verifies that the role information is displayed
      // The actual permission enforcement is tested in rbac-auth.cy.ts
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      // Verify Admin has appropriate role
      cy.contains('tr', 'jane.admin@test.com').within(() => {
        cy.contains('td', 'Admin').should('be.visible');
        cy.get('.badge-success').should('exist'); // Active
      });

      // Verify Employee has appropriate role
      cy.contains('tr', 'john.doe@test.com').within(() => {
        cy.contains('td', 'Employee').should('be.visible');
        cy.contains('.badge', 'Inactive').should('exist');
      });
    });

    it('should update user role which determines their access level', () => {
      cy.visit('/admin/user-management');
      cy.wait('@getAllUsers');

      // Promote user from Employee to Manager
      cy.intercept('PUT', '**/api/user/ext-003/role', {
        statusCode: 200,
        body: {
          ...mockUsers[2],
          role: 'Admin'
        }
      }).as('promoteToAdmin');

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.get('.edit-btn').click();
      });

      cy.contains('tr', 'bob.manager@test.com').within(() => {
        cy.get('.edit-select').select('Admin');
        cy.get('.save-btn').click();
      });

      cy.wait('@promoteToAdmin');

      // Verify the role change was successful
      cy.get('.alert-success').should('be.visible');
    });
  });

  describe('Empty state', () => {
    it('should show empty state when no users found', () => {
      cy.intercept('GET', '**/api/user', {
        statusCode: 200,
        body: []
      }).as('getNoUsers');

      cy.visit('/dashboard/users');
      cy.wait('@getNoUsers');

      cy.get('.empty').should('contain', 'No users found');
    });
  });
});
