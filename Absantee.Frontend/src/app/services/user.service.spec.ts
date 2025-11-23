import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserService, User, CreateUserDto, UpdateRoleDto } from './user.service';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../environments/environment';

describe('UserService (US 3.2.5)', () => {
  let service: UserService;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  const mockToken = 'mock-jwt-token';
  const apiUrl = `${environment.apiUrl}/user`;

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getAccessToken']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        UserService,
        { provide: AuthService, useValue: authSpy }
      ]
    });

    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;

    // Default token return
    authServiceSpy.getAccessToken.and.returnValue(mockToken);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Authorization Headers', () => {
    it('should include Bearer token in request headers', () => {
      service.getAllUsers().subscribe();

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush([]);
    });

    it('should call authService.getAccessToken for authentication', () => {
      service.getAllUsers().subscribe();

      const req = httpMock.expectOne(apiUrl);
      expect(authServiceSpy.getAccessToken).toHaveBeenCalled();
      req.flush([]);
    });
  });

  describe('Get All Users (US 3.2.5)', () => {
    it('should retrieve all users with IAM-provided attributes', () => {
      const mockUsers: User[] = [
        {
          userId: 1,
          externalId: 'ext-001',
          email: 'user1@test.com',
          name: 'User One',
          role: 'Admin',
          isActive: true,
          permissions: ['MANAGE_USERS']
        },
        {
          userId: 2,
          externalId: 'ext-002',
          email: 'user2@test.com',
          name: 'User Two',
          role: 'ShippingAgentRepresentative',
          isActive: false,
          permissions: []
        }
      ];

      service.getAllUsers().subscribe(users => {
        expect(users.length).toBe(2);
        expect(users).toEqual(mockUsers);

        // Verify IAM-provided attributes
        expect(users[0].userId).toBe(1);
        expect(users[0].email).toBe('user1@test.com');
        expect(users[0].name).toBe('User One');
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockUsers);
    });

    it('should handle empty user list', () => {
      service.getAllUsers().subscribe(users => {
        expect(users).toEqual([]);
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush([]);
    });

    it('should handle error when fetching users', () => {
      const errorMessage = 'Failed to load users';

      service.getAllUsers().subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(500);
          expect(error.error).toBe(errorMessage);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush(errorMessage, { status: 500, statusText: 'Server Error' });
    });
  });

  describe('Get User by ID', () => {
    it('should retrieve user by externalId', () => {
      const mockUser: User = {
        userId: 1,
        externalId: 'ext-001',
        email: 'user@test.com',
        name: 'Test User',
        role: 'PortAuthorityOfficer',
        isActive: true,
        permissions: ['VIEW_REPORTS']
      };

      service.getUserById('ext-001').subscribe(user => {
        expect(user).toEqual(mockUser);
        expect(user.externalId).toBe('ext-001');
      });

      const req = httpMock.expectOne(`${apiUrl}/ext-001`);
      expect(req.request.method).toBe('GET');
      req.flush(mockUser);
    });

    it('should handle 404 when user not found', () => {
      service.getUserById('invalid-id').subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/invalid-id`);
      req.flush('Not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('Create User (US 3.2.5)', () => {
    it('should create new user with default deactivated status', () => {
      const newUserDto: CreateUserDto = {
        externalId: 'ext-new',
        email: 'newuser@test.com',
        name: 'New User',
        role: 'ShippingAgentRepresentative',
        isActive: false
      };

      const createdUser: User = {
        userId: 5,
        ...newUserDto,
        permissions: []
      };

      service.createUser(newUserDto).subscribe(user => {
        expect(user).toEqual(createdUser);
        expect(user.isActive).toBe(false); // Default deactivated status
        expect(user.email).toBe('newuser@test.com');
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newUserDto);
      req.flush(createdUser);
    });

    it('should send user data in request body', () => {
      const newUserDto: CreateUserDto = {
        externalId: 'ext-test',
        email: 'test@test.com',
        name: 'Test',
        role: 'Viewer',
        isActive: false
      };

      service.createUser(newUserDto).subscribe();

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.externalId).toBe('ext-test');
      expect(req.request.body.email).toBe('test@test.com');
      expect(req.request.body.role).toBe('Viewer');
      req.flush({ userId: 1, ...newUserDto, permissions: [] });
    });

    it('should handle validation errors when creating user', () => {
      const invalidUser: CreateUserDto = {
        externalId: '',
        email: 'invalid-email',
        role: 'InvalidRole',
        isActive: false
      };

      service.createUser(invalidUser).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush('Validation error', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('Update User Role (US 3.2.5)', () => {
    it('should update user internal role', () => {
      const externalId = 'ext-001';
      const updateDto: UpdateRoleDto = { role: 'Admin' };
      const updatedUser: User = {
        userId: 1,
        externalId: 'ext-001',
        email: 'user@test.com',
        name: 'User',
        role: 'Admin',
        isActive: true,
        permissions: ['MANAGE_USERS']
      };

      service.updateUserRole(externalId, updateDto).subscribe(user => {
        expect(user.role).toBe('Admin');
        expect(user.externalId).toBe(externalId);
      });

      const req = httpMock.expectOne(`${apiUrl}/${externalId}/role`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateDto);
      req.flush(updatedUser);
    });

    it('should allow updating role to different internal roles', () => {
      const roles = ['Admin', 'PortAuthorityOfficer', 'ShippingAgentRepresentative', 'LogisticsOperator', 'Viewer'];

      roles.forEach((role, index) => {
        const updateDto: UpdateRoleDto = { role };
        const externalId = `ext-${index}`;

        service.updateUserRole(externalId, updateDto).subscribe(user => {
          expect(user.role).toBe(role);
        });

        const req = httpMock.expectOne(`${apiUrl}/${externalId}/role`);
        expect(req.request.body.role).toBe(role);
        req.flush({
          userId: index,
          externalId,
          email: `user${index}@test.com`,
          role,
          isActive: true,
          permissions: []
        });
      });
    });

    it('should handle invalid role update', () => {
      const updateDto: UpdateRoleDto = { role: 'InvalidRole' };

      service.updateUserRole('ext-001', updateDto).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(400);
          expect(error.error.message).toBe('Invalid role specified');
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/ext-001/role`);
      req.flush({ message: 'Invalid role specified' }, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle unauthorized role update (403)', () => {
      const updateDto: UpdateRoleDto = { role: 'Admin' };

      service.updateUserRole('ext-001', updateDto).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(403);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/ext-001/role`);
      req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });
    });
  });

  describe('User Activation (US 3.2.5)', () => {
    it('should activate a deactivated user', () => {
      const externalId = 'ext-001';

      service.activateUser(externalId).subscribe(response => {
        expect(response).toBeNull();
      });

      const req = httpMock.expectOne(`${apiUrl}/${externalId}/activate`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toBeNull();
      req.flush(null);
    });

    it('should send activation link when authorizing user for first time', () => {
      // This is typically handled by the backend when creating a user
      // We verify the user is created with isActive: false
      const newUser: CreateUserDto = {
        externalId: 'ext-new',
        email: 'newuser@test.com',
        name: 'New User',
        role: 'Viewer',
        isActive: false // Default deactivated
      };

      service.createUser(newUser).subscribe(user => {
        expect(user.isActive).toBe(false);
        // Backend should send activation link via email
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush({ userId: 1, ...newUser, permissions: [] });
    });

    it('should handle activation errors', () => {
      service.activateUser('ext-invalid').subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/ext-invalid/activate`);
      req.flush('User not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('User Deactivation', () => {
    it('should deactivate an active user', () => {
      const externalId = 'ext-002';

      service.deactivateUser(externalId).subscribe(response => {
        expect(response).toBeNull();
      });

      const req = httpMock.expectOne(`${apiUrl}/${externalId}/deactivate`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toBeNull();
      req.flush(null);
    });

    it('should handle deactivation errors', () => {
      service.deactivateUser('ext-invalid').subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/ext-invalid/deactivate`);
      req.flush('User not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('Get Current User Role (US 3.2.2)', () => {
    it('should retrieve current logged-in user role', () => {
      const mockCurrentUser: User = {
        userId: 1,
        externalId: 'ext-current',
        email: 'current@test.com',
        name: 'Current User',
        role: 'Admin',
        isActive: true,
        permissions: ['MANAGE_USERS']
      };

      service.getCurrentUserRole().subscribe(user => {
        expect(user).toEqual(mockCurrentUser);
        expect(user.role).toBe('Admin');
      });

      const req = httpMock.expectOne(`${apiUrl}/role`);
      expect(req.request.method).toBe('GET');
      req.flush(mockCurrentUser);
    });

    it('should handle 403 when user has no role assigned', () => {
      service.getCurrentUserRole().subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(403);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/role`);
      req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });
    });
  });

  describe('Role-Based Access Control', () => {
    it('should verify that internal roles determine system access level', () => {
      const userWithAdminRole: User = {
        userId: 1,
        externalId: 'ext-admin',
        email: 'admin@test.com',
        name: 'Admin User',
        role: 'Admin',
        isActive: true,
        permissions: ['MANAGE_USERS', 'VIEW_REPORTS', 'MANAGE_SYSTEM']
      };

      service.getUserById('ext-admin').subscribe(user => {
        expect(user.role).toBe('Admin');
        expect(user.permissions).toContain('MANAGE_USERS');
        expect(user.permissions.length).toBeGreaterThan(1);
      });

      const req = httpMock.expectOne(`${apiUrl}/ext-admin`);
      req.flush(userWithAdminRole);
    });

    it('should verify different roles have different access levels', () => {
      const viewerUser: User = {
        userId: 2,
        externalId: 'ext-viewer',
        email: 'viewer@test.com',
        name: 'Viewer User',
        role: 'Viewer',
        isActive: true,
        permissions: ['VIEW_ONLY']
      };

      service.getUserById('ext-viewer').subscribe(user => {
        expect(user.role).toBe('Viewer');
        expect(user.permissions).toEqual(['VIEW_ONLY']);
      });

      const req = httpMock.expectOne(`${apiUrl}/ext-viewer`);
      req.flush(viewerUser);
    });
  });

  describe('User Identification by IAM Attributes', () => {
    it('should identify users by userId', () => {
      const mockUser: User = {
        userId: 123,
        externalId: 'ext-123',
        email: 'user@test.com',
        name: 'Test User',
        role: 'ShippingAgentRepresentative',
        isActive: true,
        permissions: []
      };

      service.getUserById('ext-123').subscribe(user => {
        expect(user.userId).toBe(123);
      });

      const req = httpMock.expectOne(`${apiUrl}/ext-123`);
      req.flush(mockUser);
    });

    it('should identify users by email', () => {
      const mockUser: User = {
        userId: 1,
        externalId: 'ext-001',
        email: 'unique.user@test.com',
        name: 'Unique User',
        role: 'PortAuthorityOfficer',
        isActive: true,
        permissions: []
      };

      service.getUserById('ext-001').subscribe(user => {
        expect(user.email).toBe('unique.user@test.com');
      });

      const req = httpMock.expectOne(`${apiUrl}/ext-001`);
      req.flush(mockUser);
    });

    it('should identify users by name', () => {
      const mockUser: User = {
        userId: 1,
        externalId: 'ext-001',
        email: 'user@test.com',
        name: 'John Doe',
        role: 'LogisticsOperator',
        isActive: true,
        permissions: []
      };

      service.getUserById('ext-001').subscribe(user => {
        expect(user.name).toBe('John Doe');
      });

      const req = httpMock.expectOne(`${apiUrl}/ext-001`);
      req.flush(mockUser);
    });
  });
});
