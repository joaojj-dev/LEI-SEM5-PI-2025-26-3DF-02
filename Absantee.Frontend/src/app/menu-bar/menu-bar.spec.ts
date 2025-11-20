import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OAuthService } from 'angular-oauth2-oidc';
import { MenuBar } from './menu-bar';
import { HttpClientTestingModule } from '@angular/common/http/testing';

const oauthMock = {
  hasValidAccessToken: () => false,
  loadDiscoveryDocumentAndTryLogin: () => Promise.resolve(),
  setupAutomaticSilentRefresh: () => {},
  configure: () => {},
  events: { subscribe: () => ({ unsubscribe() {} }) }
};

describe('MenuBar', () => {
  let component: MenuBar;
  let fixture: ComponentFixture<MenuBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuBar, HttpClientTestingModule],
      providers: [{ provide: OAuthService, useValue: oauthMock }]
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
