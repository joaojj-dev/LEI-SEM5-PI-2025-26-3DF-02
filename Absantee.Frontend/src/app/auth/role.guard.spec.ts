import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { roleGuard } from './role.guard';
import { AuthorizationService, UserRole } from './authorization.service';
import { RouterTestingModule } from '@angular/router/testing';
import { runInInjectionContext } from '@angular/core';

class MockAuthorizationService {
  private role: UserRole | null = {
    userId: 1,
    externalId: 'x',
    email: 'user@test',
    role: 'Admin',
    isActive: true,
    permissions: []
  };

  getUserRole() {
    return this.role;
  }

  setUserRole(role: Partial<UserRole> | null) {
    this.role = role as UserRole | null;
  }
}

describe('roleGuard (US 3.2.4)', () => {
  let router: Router;
  let authz: MockAuthorizationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [{ provide: AuthorizationService, useClass: MockAuthorizationService }]
    });

    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    authz = TestBed.inject(AuthorizationService) as unknown as MockAuthorizationService;
  });

  it('should allow navigation when role is allowed and active', () => {
    const guard = roleGuard(['Admin']);
    const result = TestBed.runInInjectionContext(() => guard({} as any, { url: '/dashboard' } as any));
    expect(result).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should block and redirect when no role found', () => {
    authz.setUserRole(null);
    const guard = roleGuard(['Admin']);
    const result = TestBed.runInInjectionContext(() => guard({} as any, { url: '/dashboard' } as any));
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/access-denied'], jasmine.any(Object));
  });

  it('should block and redirect when role is inactive', () => {
    authz.setUserRole({
      userId: 1,
      externalId: 'x',
      email: 'user@test',
      role: 'Admin',
      isActive: false,
      permissions: []
    });

    const guard = roleGuard(['Admin']);
    const result = TestBed.runInInjectionContext(() => guard({} as any, { url: '/dashboard' } as any));
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalled();
  });

  it('should block when role not in allowed list', () => {
    authz.setUserRole({
      userId: 1,
      externalId: 'x',
      email: 'user@test',
      role: 'User',
      isActive: true,
      permissions: []
    });

    const guard = roleGuard(['Admin']);
    const result = TestBed.runInInjectionContext(() => guard({} as any, { url: '/dashboard' } as any));
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalled();
  });
});
