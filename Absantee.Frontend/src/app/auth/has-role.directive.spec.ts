import { Component } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HasRoleDirective } from './has-role.directive';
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
    permissions: []
  });

  userRole$ = this.roleSubject.asObservable();

  setRole(role: string) {
    const current = this.roleSubject.value;
    if (current) {
      this.roleSubject.next({ ...current, role });
    }
  }

  hasAnyRole = (roles: string[]) => {
    const current = this.roleSubject.value;
    return !!current && roles.map(r => r.toLowerCase()).includes(current.role.toLowerCase());
  };
}

@Component({
  standalone: true,
  imports: [CommonModule, HasRoleDirective],
  template: `
    <div *hasRole="'Admin'" id="adminOnly">Admin Content</div>
    <div *hasRole="['PortAuthorityOfficer', 'LogisticsOperator']" id="multiRole">Shared Content</div>
  `
})
class HostComponent {}

describe('HasRoleDirective (US 3.2.4)', () => {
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

  it('should render content for allowed single role', () => {
    expect(fixture.nativeElement.querySelector('#adminOnly')).toBeTruthy();
  });

  it('should hide single-role content when role changes', () => {
    authz.setRole('User');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#adminOnly')).toBeFalsy();
  });

  it('should render multi-role content when role matches any', () => {
    authz.setRole('PortAuthorityOfficer');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#multiRole')).toBeTruthy();
  });
});
