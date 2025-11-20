import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from './auth.service';
import { OAuthService, OAuthEvent } from 'angular-oauth2-oidc';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';

class OAuthServiceStub {
  hasToken = false;
  events = new BehaviorSubject<OAuthEvent>({ type: 'token_received' } as OAuthEvent);
  initCodeFlow = jasmine.createSpy('initCodeFlow');
  loadDiscoveryDocumentAndTryLogin = jasmine.createSpy('loadDiscoveryDocumentAndTryLogin')
    .and.returnValue(Promise.resolve());
  setupAutomaticSilentRefresh = jasmine.createSpy('setupAutomaticSilentRefresh');
  configure = jasmine.createSpy('configure');
  hasValidAccessToken = () => this.hasToken;
  getAccessToken = () => (this.hasToken ? 'token' : '');
  refreshToken = jasmine.createSpy('refreshToken').and.returnValue(Promise.resolve());
  getIdToken = () => 'id-token';
}

describe('AuthService (US 3.2.1)', () => {
  let service: AuthService;
  let oauth: OAuthServiceStub;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [{ provide: OAuthService, useClass: OAuthServiceStub }]
    });

    service = TestBed.inject(AuthService);
    oauth = TestBed.inject(OAuthService) as unknown as OAuthServiceStub;
  });

  it('should emit authenticated when token_received event arrives', (done) => {
    service.isAuthenticated$.pipe(take(1)).subscribe((val) => {
      expect(val).toBeTrue();
      done();
    });
    oauth.events.next({ type: 'token_received' } as OAuthEvent);
  });

  it('initAuth should set authenticated when token is valid', async () => {
    oauth.hasToken = true;
    const ok = await service.initAuth();
    expect(ok).toBeTrue();
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('initAuth should return false when no valid token', async () => {
    oauth.hasToken = false;
    const ok = await service.initAuth();
    expect(ok).toBeFalse();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('login should call initCodeFlow', () => {
    service.login();
    expect(oauth.initCodeFlow).toHaveBeenCalled();
  });
});
