import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HomeComponent } from './home.component';
import { AuthService } from '../auth/auth.service';
import { AuthorizationService, UserRole } from '../auth/authorization.service';
import { MenuService } from '../services/menu.service';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';

const adminRole: UserRole = {
  userId: 1,
  externalId: 'ext',
  email: 'admin@test.com',
  role: 'Admin',
  isActive: true,
  permissions: ['MANAGE_USERS']
};

const userRole: UserRole = {
  userId: 2,
  externalId: 'ext2',
  email: 'user@test.com',
  role: 'User',
  isActive: true,
  permissions: ['VIEW_ONLY']
};

class AuthServiceStub {
  isAuthenticatedVal = true;
  isAuthenticated() { return this.isAuthenticatedVal; }
  getUserExternalId() { return 'ext'; }
  login() {}
  logout() {}
}

class AuthorizationServiceStub {
  constructor(private role: UserRole | null) {}
  loadUserRole() { return of(this.role); }
  clearUserRole() {}
}

class MenuServiceStub {
  menuItems$;
  constructor(items: any[]) {
    this.menuItems$ = of(items);
  }
  clearMenu() {}
}

describe('HomeComponent (RBAC dashboard shortcuts)', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;

  it('should expose dashboard options only for Admin', () => {
    TestBed.configureTestingModule({
      imports: [HomeComponent, RouterTestingModule, TranslateModule.forRoot()],
      providers: [
        { provide: AuthService, useClass: AuthServiceStub },
        { provide: AuthorizationService, useValue: new AuthorizationServiceStub(adminRole) },
        {
          provide: MenuService,
          useValue: new MenuServiceStub([
            { label: 'User Management', route: '/dashboard/users' },
            { label: 'Vessels', route: '/dashboard/vessels' }
          ])
        }
      ]
    });

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.dashboardOptions.length).toBeGreaterThan(0);
  });

  it('should hide dashboard options for non-admin', () => {
    TestBed.configureTestingModule({
      imports: [HomeComponent, RouterTestingModule, TranslateModule.forRoot()],
      providers: [
        { provide: AuthService, useClass: AuthServiceStub },
        { provide: AuthorizationService, useValue: new AuthorizationServiceStub(userRole) },
        { provide: MenuService, useValue: new MenuServiceStub([]) }
      ]
    });

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.dashboardOptions.length).toBe(0);
  });
});
