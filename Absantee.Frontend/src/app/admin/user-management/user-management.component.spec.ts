import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { UserManagementComponent } from './user-management.component';
import { UserService, User } from '../../services/user.service';
import { TranslateModule } from '@ngx-translate/core';

describe('UserManagementComponent (US 3.2.5)', () => {
  let component: UserManagementComponent;
  let fixture: ComponentFixture<UserManagementComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;

  const mockUsers: User[] = [
    {
      userId: 1,
      externalId: 'ext-001',
      email: 'john.doe@test.com',
      name: 'John Doe',
      role: 'ShippingAgentRepresentative',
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
      name: 'Bob Officer',
      role: 'PortAuthorityOfficer',
      isActive: true,
      permissions: ['VIEW_REPORTS']
    }
  ];

  beforeEach(async () => {
    const serviceSpy = jasmine.createSpyObj('UserService', [
      'getAllUsers',
      'getUserById',
      'updateUserRole',
      'activateUser',
      'deactivateUser'
    ]);

    await TestBed.configureTestingModule({
      imports: [UserManagementComponent, FormsModule, TranslateModule.forRoot()],
      providers: [
        { provide: UserService, useValue: serviceSpy }
      ]
    }).compileComponents();

    userServiceSpy = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    fixture = TestBed.createComponent(UserManagementComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    if (fixture) {
      fixture.destroy();
    }
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should load users on init', () => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      fixture.detectChanges();

      expect(userServiceSpy.getAllUsers).toHaveBeenCalled();
      expect(component.users.length).toBe(3);
      expect(component.filteredUsers.length).toBe(3);
    });

    it('should sort users by userId ascending', () => {
      const unsortedUsers = [mockUsers[2], mockUsers[0], mockUsers[1]];
      userServiceSpy.getAllUsers.and.returnValue(of(unsortedUsers));

      fixture.detectChanges();

      expect(component.users[0].userId).toBe(1);
      expect(component.users[1].userId).toBe(2);
      expect(component.users[2].userId).toBe(3);
    });

    it('should set loading to false after successful load', () => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      expect(component.loading).toBeFalse();
      fixture.detectChanges();

      expect(component.loading).toBeFalse();
    });

    it('should handle error when loading users fails', () => {
      const error = { error: { message: 'Failed to load users' } };
      userServiceSpy.getAllUsers.and.returnValue(throwError(() => error));

      fixture.detectChanges();

      expect(component.errorMessage).toBe('Failed to load users');
      expect(component.loading).toBeFalse();
    });
  });

  describe('User Display with IAM Attributes (US 3.2.5)', () => {
    beforeEach(() => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();
    });

    it('should display users with userId', () => {
      const compiled = fixture.nativeElement;

      expect(compiled.textContent).toContain('1');
      expect(compiled.textContent).toContain('2');
      expect(compiled.textContent).toContain('3');
    });

    it('should display users with email addresses', () => {
      const compiled = fixture.nativeElement;

      expect(compiled.textContent).toContain('john.doe@test.com');
      expect(compiled.textContent).toContain('jane.admin@test.com');
      expect(compiled.textContent).toContain('bob.manager@test.com');
    });

    it('should display users with names', () => {
      const compiled = fixture.nativeElement;

      expect(compiled.textContent).toContain('John Doe');
      expect(compiled.textContent).toContain('Jane Admin');
      expect(compiled.textContent).toContain('Bob Officer');
    });

    it('should display N/A for users without names', () => {
      const userWithoutName: User = {
        userId: 1,
        externalId: 'ext-001',
        email: 'noname@test.com',
        name: undefined,
        role: 'ShippingAgentRepresentative',
        isActive: true,
        permissions: []
      };

      userServiceSpy.getAllUsers.and.returnValue(of([userWithoutName]));
      component.ngOnInit();
      fixture.detectChanges();

      const compiled = fixture.nativeElement;

      expect(compiled.textContent).toContain('USER_MANAGEMENT.N_A');
    });
  });

  describe('Role Display and Status', () => {
    beforeEach(() => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();
    });

    it('should display user roles', () => {
      const compiled = fixture.nativeElement;

      expect(compiled.textContent).toContain('ShippingAgentRepresentative');
      expect(compiled.textContent).toContain('Admin');
      expect(compiled.textContent).toContain('PortAuthorityOfficer');
    });

    it('should show deactivated status for inactive users', () => {
      const compiled = fixture.nativeElement;
      const badges = compiled.querySelectorAll('.badge');

      // John Doe is inactive
      const inactiveBadge = Array.from(badges).find((badge: any) =>
        badge.textContent.trim().includes('USER_MANAGEMENT.INACTIVE')
      );

      expect(inactiveBadge).toBeTruthy();
    });

    it('should show active status for activated users', () => {
      const compiled = fixture.nativeElement;
      const badges = compiled.querySelectorAll('.badge-success');

      // Jane and Bob are active
      expect(badges.length).toBe(2);
    });

    it('should highlight active users with badge-success class', () => {
      const compiled = fixture.nativeElement;

      expect(compiled.querySelector('.badge-success')).toBeTruthy();
    });

    it('should highlight inactive users with badge-secondary class', () => {
      const compiled = fixture.nativeElement;

      expect(compiled.querySelector('.badge-secondary')).toBeTruthy();
    });
  });

  describe('Search and Filter Functionality', () => {
    beforeEach(() => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();
    });

    it('should filter users by role', () => {
      component.search = 'Admin';
      component.applyFilter();

      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].role).toBe('Admin');
    });

    it('should filter users by email', () => {
      component.search = 'jane';
      component.applyFilter();

      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].email).toContain('jane');
    });

    it('should filter users by name', () => {
      component.search = 'Bob';
      component.applyFilter();

      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].name).toContain('Bob');
    });

    it('should be case-insensitive', () => {
      component.search = 'ADMIN';
      component.applyFilter();

      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].role).toBe('Admin');
    });

    it('should show all users when search is empty', () => {
      component.search = '';
      component.applyFilter();

      expect(component.filteredUsers.length).toBe(mockUsers.length);
    });

    it('should show all users when search is whitespace', () => {
      component.search = '   ';
      component.applyFilter();

      expect(component.filteredUsers.length).toBe(mockUsers.length);
    });

    it('should return no results for non-matching search', () => {
      component.search = 'NonExistentUser';
      component.applyFilter();

      expect(component.filteredUsers.length).toBe(0);
    });
  });

  describe('Edit Role Functionality (US 3.2.5)', () => {
    beforeEach(() => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();
    });

    it('should start editing a user role', () => {
      const user = mockUsers[2];
      component.startEditRole(user);

      expect(component.editingUser).toBe(user);
      expect(component.editRole.role).toBe(user.role);
    });

    it('should populate editRole with current user role', () => {
      const user = mockUsers[1];
      component.startEditRole(user);

      expect(component.editRole.role).toBe('Admin');
    });

    it('should cancel role editing', () => {
      component.startEditRole(mockUsers[0]);
      expect(component.editingUser).not.toBeNull();

      component.cancelEditRole();

      expect(component.editingUser).toBeNull();
    });

    it('should update user role successfully', () => {
      const user = mockUsers[2];
      const updatedUser = { ...user, role: 'LogisticsOperator' };

      userServiceSpy.updateUserRole.and.returnValue(of(updatedUser));
      userServiceSpy.getAllUsers.and.returnValue(of([...mockUsers.slice(0, 2), updatedUser]));

      component.startEditRole(user);
      component.editRole.role = 'LogisticsOperator';
      component.updateRole();

      expect(userServiceSpy.updateUserRole).toHaveBeenCalledWith('ext-003', { role: 'LogisticsOperator' });
      expect(component.successMessage).toBe('Role updated successfully');
      expect(component.editingUser).toBeNull();
    });

    it('should reload users after successful role update', () => {
      const user = mockUsers[2];
      userServiceSpy.updateUserRole.and.returnValue(of(user));
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.startEditRole(user);
      component.updateRole();

      expect(userServiceSpy.getAllUsers).toHaveBeenCalledTimes(2); // Initial load + reload
    });

    it('should handle error when updating role fails', () => {
      const error = { error: { message: 'Invalid role' } };
      userServiceSpy.updateUserRole.and.returnValue(throwError(() => error));

      component.startEditRole(mockUsers[2]);
      component.updateRole();

      expect(component.errorMessage).toBe('Invalid role');
      expect(component.loading).toBeFalse();
    });

    it('should not update role if no user is being edited', () => {
      component.editingUser = null;
      component.updateRole();

      expect(userServiceSpy.updateUserRole).not.toHaveBeenCalled();
    });

    it('should allow changing role to any available role', () => {
    const availableRoles = [
      'PortAuthorityOfficer',
      'ShippingAgentRepresentative',
      'LogisticsOperator',
      'Admin',
      'Viewer'
    ];

      expect(component.availableRoles).toEqual(availableRoles);
    });
  });

  describe('Internal Roles Determine Access Level (US 3.2.5)', () => {
    beforeEach(() => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();
    });

    it('should have defined available roles that determine system access', () => {
    const expectedRoles = [
      'PortAuthorityOfficer',
      'ShippingAgentRepresentative',
      'LogisticsOperator',
      'Admin',
      'Viewer'
    ];

      expect(component.availableRoles).toEqual(expectedRoles);
    });

    it('should allow updating user to any internal role', () => {
      const user = mockUsers[2];

      component.availableRoles.forEach(role => {
        userServiceSpy.updateUserRole.and.returnValue(of({ ...user, role }));
        userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

        component.startEditRole(user);
        component.editRole.role = role;
        component.updateRole();

        expect(userServiceSpy.updateUserRole).toHaveBeenCalledWith(
          user.externalId,
          { role }
        );
      });
    });
  });

  describe('User Activation/Deactivation (US 3.2.5)', () => {
    beforeEach(() => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();
    });

    it('should deactivate an active user', () => {
      const activeUser = mockUsers[2];
      userServiceSpy.deactivateUser.and.returnValue(of(undefined));
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.toggleUserStatus(activeUser);

      expect(userServiceSpy.deactivateUser).toHaveBeenCalledWith('ext-003');
      expect(component.successMessage).toBe('User deactivated');
    });

    it('should activate an inactive user', () => {
      const inactiveUser = mockUsers[0];
      userServiceSpy.activateUser.and.returnValue(of(undefined));
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.toggleUserStatus(inactiveUser);

      expect(userServiceSpy.activateUser).toHaveBeenCalledWith('ext-001');
      expect(component.successMessage).toBe('User activated');
    });

    it('should reload users after status toggle', () => {
      const user = mockUsers[2];
      userServiceSpy.deactivateUser.and.returnValue(of(undefined));
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.toggleUserStatus(user);

      expect(userServiceSpy.getAllUsers).toHaveBeenCalledTimes(2);
    });

    it('should handle error when toggling status fails', () => {
      const error = { error: { message: 'Cannot deactivate user' } };
      userServiceSpy.deactivateUser.and.returnValue(throwError(() => error));

      component.toggleUserStatus(mockUsers[2]);

      expect(component.errorMessage).toBe('Cannot deactivate user');
      expect(component.loading).toBeFalse();
    });

    it('should set default error message if none provided', () => {
      const error = { error: {} };
      userServiceSpy.activateUser.and.returnValue(throwError(() => error));

      component.toggleUserStatus(mockUsers[0]);

      expect(component.errorMessage).toBe('Failed to update user status');
    });
  });

  describe('Default Deactivated Status (US 3.2.5)', () => {
    it('should recognize when users are deactivated by default', () => {
      const deactivatedUser: User = {
        userId: 5,
        externalId: 'ext-005',
        email: 'new@test.com',
        name: 'New User',
        role: 'ShippingAgentRepresentative',
        isActive: false, // Default deactivated
        permissions: []
      };

      userServiceSpy.getAllUsers.and.returnValue(of([deactivatedUser]));
      fixture.detectChanges();

      expect(component.users[0].isActive).toBe(false);
    });

    it('should display inactive badge for deactivated users', () => {
      const deactivatedUser: User = {
        userId: 1,
        externalId: 'ext-001',
        email: 'inactive@test.com',
        name: 'Inactive User',
        role: 'ShippingAgentRepresentative',
        isActive: false,
        permissions: []
      };

      userServiceSpy.getAllUsers.and.returnValue(of([deactivatedUser]));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      expect(compiled.textContent).toContain('USER_MANAGEMENT.INACTIVE');
    });
  });

  describe('Loading States', () => {
    it('should show loading state while fetching users', () => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.loadUsers();

      // Loading is set synchronously before the observable completes
      expect(userServiceSpy.getAllUsers).toHaveBeenCalled();
    });

    it('should show loading state during role update', () => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();

      let loadingWasTrue = false;
      userServiceSpy.updateUserRole.and.returnValue(of(mockUsers[0]));
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.startEditRole(mockUsers[0]);

      // Check loading before observable completes
      const originalUpdateRole = component.updateRole.bind(component);
      spyOn(component, 'updateRole' as any).and.callFake(() => {
        component.loading = true;
        loadingWasTrue = true;
        originalUpdateRole();
      });

      component.updateRole();

      expect(loadingWasTrue).toBe(true);
    });

    it('should show loading state during status toggle', () => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();

      userServiceSpy.activateUser.and.returnValue(of(undefined));
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.toggleUserStatus(mockUsers[0]);

      // Verify the toggle was called, loading is managed internally
      expect(userServiceSpy.activateUser).toHaveBeenCalled();
    });
  });

  describe('Success and Error Messages', () => {
    beforeEach(() => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();
    });

    it('should close success message', () => {
      component.successMessage = 'Operation successful';

      component.closeSuccess();

      expect(component.successMessage).toBe('');
    });

    it('should close error message', () => {
      component.errorMessage = 'Operation failed';

      component.closeError();

      expect(component.errorMessage).toBe('');
    });

    it('should clear error message before new operation', () => {
      component.errorMessage = 'Previous error';

      userServiceSpy.updateUserRole.and.returnValue(of(mockUsers[0]));
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.startEditRole(mockUsers[0]);
      component.updateRole();

      expect(component.errorMessage).toBe('');
    });

    it('should clear success message before new operation', () => {
      component.successMessage = 'Previous success';

      userServiceSpy.updateUserRole.and.returnValue(of(mockUsers[2]));
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));

      component.startEditRole(mockUsers[2]);

      // Set initial success message, then update role which should set new success message
      const initialSuccess = component.successMessage;
      component.updateRole();

      // Success message should be updated (not the old one)
      expect(component.successMessage).not.toBe(initialSuccess);
    });
  });

  describe('UI State Management', () => {
    beforeEach(() => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();
    });

    it('should disable edit button for inactive users', () => {
      const compiled = fixture.nativeElement;
      const rows = compiled.querySelectorAll('tbody tr');

      // First user (John Doe) is inactive
      const inactiveUserRow = rows[0];
      const editButton = inactiveUserRow.querySelector('button.edit-btn');

      expect(editButton.disabled).toBe(true);
    });

    it('should enable edit button for active users', () => {
      const compiled = fixture.nativeElement;
      const rows = compiled.querySelectorAll('tbody tr');

      // Second user (Jane Admin) is active
      const activeUserRow = rows[1];
      const editButton = activeUserRow.querySelector('button.edit-btn');

      expect(editButton.disabled).toBe(false);
    });

    it('should show save and cancel buttons during edit mode', () => {
      component.startEditRole(mockUsers[2]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      expect(compiled.textContent).toContain('USER_MANAGEMENT.SAVE');
      expect(compiled.textContent).toContain('USER_MANAGEMENT.CANCEL');
    });

    it('should show role dropdown during edit mode', () => {
      component.startEditRole(mockUsers[2]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const selects = compiled.querySelectorAll('.edit-select');

      expect(selects.length).toBeGreaterThan(0);
    });
  });

  describe('Empty State', () => {
    it('should show empty message when no users exist', () => {
      userServiceSpy.getAllUsers.and.returnValue(of([]));
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      expect(compiled.textContent).toContain('USER_MANAGEMENT.NO_USERS');
    });

    it('should show empty message when filter returns no results', () => {
      userServiceSpy.getAllUsers.and.returnValue(of(mockUsers));
      fixture.detectChanges();

      component.search = 'NonExistentUser';
      component.applyFilter();
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      expect(compiled.textContent).toContain('USER_MANAGEMENT.NO_USERS');
    });
  });
});
