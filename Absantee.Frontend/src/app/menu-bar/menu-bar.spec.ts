import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OAuthService } from 'angular-oauth2-oidc';
import { MenuBar } from './menu-bar';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { AuthorizationService } from '../auth/authorization.service';
import { MenuService } from '../services/menu.service';
import { LanguageService } from '../services/language.service';
import { TranslateModule } from '@ngx-translate/core';

const oauthMock = {
  hasValidAccessToken: () => false,
  loadDiscoveryDocumentAndTryLogin: () => Promise.resolve(),
  setupAutomaticSilentRefresh: () => {},
  configure: () => {},
  events: { subscribe: () => ({ unsubscribe() {} }) }
};

class AuthServiceStub {
  isAuthenticated$ = of(false);
  logout() {}
  login() {}
}

class AuthorizationServiceStub {
  userRole$ = of(null);
}

class MenuServiceStub {
  menuItems$ = of([]);
}

class LanguageServiceStub {
  getCurrentLanguage() { return 'en'; }
  getAvailableLanguages() { return []; }
  changeLanguage() {}
}

describe('MenuBar', () => {
  let component: MenuBar;
  let fixture: ComponentFixture<MenuBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuBar, HttpClientTestingModule, RouterTestingModule, TranslateModule.forRoot()],
      providers: [
        { provide: OAuthService, useValue: oauthMock },
        { provide: AuthService, useClass: AuthServiceStub },
        { provide: AuthorizationService, useClass: AuthorizationServiceStub },
        { provide: MenuService, useClass: MenuServiceStub },
        { provide: LanguageService, useClass: LanguageServiceStub }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MenuBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
