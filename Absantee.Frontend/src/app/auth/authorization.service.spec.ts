import { TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthorizationService, UserRole } from './authorization.service';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

const mockRole: UserRole = {
  userId: 1,
  externalId: 'ext',
  email: 'user@test',
  role: 'Admin',
  isActive: true,
  permissions: ['MANAGE_USERS']
};

class AuthServiceStub {
  isAuthenticatedValue = true;
  token = 'jwt-token';
  refreshResult = true;

  isAuthenticated() {
    return this.isAuthenticatedValue;
  }
  getAccessToken() {
    return this.token;
  }
  tryRefresh() {
    return Promise.resolve(this.refreshResult);
  }
}

describe('AuthorizationService (US 3.2.2)', () => {
  let service: AuthorizationService;
  let httpMock: HttpTestingController;
  let authStub: AuthServiceStub;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthorizationService,
        { provide: AuthService, useClass: AuthServiceStub }
      ]
    });

    service = TestBed.inject(AuthorizationService);
    httpMock = TestBed.inject(HttpTestingController);
    authStub = TestBed.inject(AuthService) as unknown as AuthServiceStub;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load user role when authenticated', () => {
    let result: UserRole | null = null;
    service.loadUserRole().subscribe((r) => (result = r));

    const req = httpMock.expectOne(`${environment.apiUrl}/user/role`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    req.flush(mockRole);

    expect(result!.role).toBe('Admin');
    expect(service.getUserRole()?.permissions).toContain('MANAGE_USERS');
    expect(service.hasRole('admin')).toBeTrue();
    expect(service.hasPermission('ANYTHING')).toBeTrue(); // admin short-circuit
  });

  it('should attempt refresh on 401 and retry once', fakeAsync(() => {
    const res: Array<UserRole | null> = [];
    service.loadUserRole().subscribe(r => res.push(r));

    const first = httpMock.expectOne(`${environment.apiUrl}/user/role`);
    first.flush('unauthorized', { status: 401, statusText: 'Unauthorized' });

    flushMicrotasks();

    const retry = httpMock.expectOne(`${environment.apiUrl}/user/role`);
    retry.flush(mockRole);

    flushMicrotasks();

    expect(res.pop()?.role).toBe('Admin');
  }));

  it('should return null on 403 (no role)', () => {
    let result: UserRole | null = mockRole;
    service.loadUserRole().subscribe(r => (result = r));

    const req = httpMock.expectOne(`${environment.apiUrl}/user/role`);
    req.flush('forbidden', { status: 403, statusText: 'Forbidden' });

    expect(result).toBeNull();
    expect(service.getUserRole()).toBeNull();
  });

  it('should not call backend when not authenticated', () => {
    authStub.isAuthenticatedValue = false;
    let result: UserRole | null = mockRole;

    service.loadUserRole().subscribe(r => (result = r));

    httpMock.expectNone(`${environment.apiUrl}/user/role`);
    expect(result).toBeNull();
    expect(service.getUserRole()).toBeNull();
  });

  it('should set role to null when refresh fails after 401', fakeAsync(() => {
    authStub.refreshResult = false;
    const results: Array<UserRole | null> = [];

    service.loadUserRole().subscribe(r => results.push(r));

    const first = httpMock.expectOne(`${environment.apiUrl}/user/role`);
    first.flush('unauthorized', { status: 401, statusText: 'Unauthorized' });

    flushMicrotasks();

    httpMock.expectNone(`${environment.apiUrl}/user/role`);
    expect(results.pop()).toBeNull();
    expect(service.getUserRole()).toBeNull();
  }));

  it('hasPermission should honor explicit permissions for non-admin', () => {
    (service as any).userRoleSubject.next({
      ...mockRole,
      role: 'User',
      permissions: ['VIEW_THING'],
      isActive: true
    });

    expect(service.hasPermission('VIEW_THING')).toBeTrue();
    expect(service.hasPermission('MANAGE_USERS')).toBeFalse();
    expect(service.hasRole('user')).toBeTrue();
  });
});
