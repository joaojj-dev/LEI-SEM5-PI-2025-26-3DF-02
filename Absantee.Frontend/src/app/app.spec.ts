import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { OAuthService } from 'angular-oauth2-oidc';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { AuthService } from './auth/auth.service';
import { AuthorizationService } from './auth/authorization.service';
import { UserService } from './services/user.service';
import { MenuService } from './services/menu.service';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from './services/language.service';

const oauthMock = {
  hasValidAccessToken: () => false,
  loadDiscoveryDocumentAndTryLogin: () => Promise.resolve(),
  setupAutomaticSilentRefresh: () => {},
  configure: () => {},
  events: { subscribe: () => ({ unsubscribe() {} }) }
};

class AuthServiceStub {
  isAuthenticated$ = of(false);
  isAuthenticated() { return false; }
  logout() {}
  login() {}
}

class AuthorizationServiceStub {
  setUserRole() {}
  hasRole() { return false; }
  clearUserRole() {}
}

class UserServiceStub {
  getCurrentUserRole() { return of({ permissions: [], role: 'Viewer' }); }
}

class MenuServiceStub {
  menuItems$ = of([]);
  buildMenu() {}
  clearMenu() {}
}

class LanguageServiceStub {
  getCurrentLanguage() { return 'en'; }
  getAvailableLanguages() { return []; }
  changeLanguage() {}
}

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent, HttpClientTestingModule, RouterTestingModule, TranslateModule.forRoot()],
      providers: [
        { provide: OAuthService, useValue: oauthMock },
        { provide: AuthService, useClass: AuthServiceStub },
        { provide: AuthorizationService, useClass: AuthorizationServiceStub },
        { provide: UserService, useClass: UserServiceStub },
        { provide: MenuService, useClass: MenuServiceStub },
        { provide: LanguageService, useClass: LanguageServiceStub }
      ]
    }).compileComponents();
  });

  it('should create the root component', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
