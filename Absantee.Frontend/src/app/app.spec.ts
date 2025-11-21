import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { OAuthService } from 'angular-oauth2-oidc';
import { HttpClientTestingModule } from '@angular/common/http/testing';

const oauthMock = {
  hasValidAccessToken: () => false,
  loadDiscoveryDocumentAndTryLogin: () => Promise.resolve(),
  setupAutomaticSilentRefresh: () => {},
  configure: () => {},
  events: { subscribe: () => ({ unsubscribe() {} }) }
};

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent, HttpClientTestingModule],
      providers: [{ provide: OAuthService, useValue: oauthMock }]
    }).compileComponents();
  });

  it('should create the root component', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
