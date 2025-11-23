import { Component } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HasPermissionDirective } from './has-permission.directive';
import { AuthorizationService, UserRole } from './authorization.service';
import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';

class MockAuthorizationService {
  private roleSubject = new BehaviorSubject<UserRole | null>({
    userId: 1,
    externalId: 'ext',
    email: 'user@test',
    role: 'Admin',
    isActive: true,
    permissions: ['manage_users']
  });

  userRole$ = this.roleSubject.asObservable();

  setPermissions(perms: string[]) {
    const current = this.roleSubject.value;
    if (current) {
      // also drop admin role so permission check is meaningful
      this.roleSubject.next({ ...current, role: 'User', permissions: perms });
    }
  }

  hasPermission = (permission: string) => {
    const current = this.roleSubject.value;
    return !!current && current.permissions.includes(permission);
  };
}

@Component({
  standalone: true,
  imports: [CommonModule, HasPermissionDirective],
  template: `<div *hasPermission="'manage_users'" id="secret">Visible</div>`
})
class HostComponent {}

describe('HasPermissionDirective (US 3.2.4)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let authz: MockAuthorizationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        { provide: AuthorizationService, useClass: MockAuthorizationService }
      ]
    }).compileComponents();

    authz = TestBed.inject(AuthorizationService) as unknown as MockAuthorizationService;
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('should render content when permission is present', () => {
    const secret = fixture.nativeElement.querySelector('#secret');
    expect(secret).toBeTruthy();
  });

  it('should hide content when permission is revoked', () => {
    authz.setPermissions([]);
    fixture.detectChanges();

    const secret = fixture.nativeElement.querySelector('#secret');
    expect(secret).toBeFalsy();
  });
});
