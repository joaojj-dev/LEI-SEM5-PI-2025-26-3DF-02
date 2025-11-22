import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ActivateComponent } from './activate.component';
import { AuthService } from '../auth/auth.service';

class MockAuthService {
  private authenticated = false;
  public login = jasmine.createSpy('login');
  isAuthenticated() { return this.authenticated; }
  setAuthenticated(v: boolean) { this.authenticated = v; }
  getAccessToken() { return this.authenticated ? 'dummy-access' : ''; }
}

function makeActivatedRoute(token: string | null) {
  return {
    snapshot: {
      queryParamMap: {
        get: (_k: string) => token
      }
    }
  } as any;
}

describe('ActivateComponent (US 3.2.6)', () => {
  let component: ActivateComponent;
  let fixture: any;
  let auth: MockAuthService;
  let http: HttpClient;

  const mockAuthInstance = new MockAuthService();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, HttpClientTestingModule],
      providers: [
        { provide: 'window', useValue: window },
        { provide: AuthService, useValue: mockAuthInstance }
      ]
    }).compileComponents();
    // Ensure no leftover activation token from other tests
    try { sessionStorage.removeItem('activation_token'); } catch { /* ignore */ }
    try { localStorage.removeItem('activation_token'); } catch { /* ignore */ }
  });

  it('should show invalid link message when no token provided', async () => {
    // Manually instantiate component to avoid DI/provider interference and ensure clean storage
    const route = makeActivatedRoute(null) as any;
    const router = { navigate: jasmine.createSpy('navigate') } as any;
    const http = { post: jasmine.createSpy('post') } as any;
    // ensure no activation token is present
    try { sessionStorage.removeItem('activation_token'); } catch {}
    try { localStorage.removeItem('activation_token'); } catch {}

    const mockAuth = new MockAuthService();
    mockAuth.setAuthenticated(false);

    component = new ActivateComponent(route, router, http as any, mockAuth as any);

    await component.ngOnInit();

    expect(component.errorMessage).toContain('Link de ativação inválido');
    expect(component.loading).toBeFalse();
  });

  it('should store token and redirect to login when not authenticated', async () => {
    const route = makeActivatedRoute('abc-123');
    TestBed.overrideProvider(ActivatedRoute, { useValue: route });

    fixture = TestBed.createComponent(ActivateComponent);
    component = fixture.componentInstance;

    auth = TestBed.inject(AuthService) as unknown as MockAuthService;
    auth.setAuthenticated(false);

    // clear sessionStorage before
    sessionStorage.removeItem('activation_token');

    await component.ngOnInit();

    expect(sessionStorage.getItem('activation_token')).toBe('abc-123');
    expect(auth.login).toHaveBeenCalled();
    expect(component.statusMessage).toContain('Redirecionando');
  });

  it('should complete activation when authenticated and backend returns success', async () => {
    const route = makeActivatedRoute('tkn-xyz');
    TestBed.overrideProvider(ActivatedRoute, { useValue: route });

    fixture = TestBed.createComponent(ActivateComponent);
    component = fixture.componentInstance;

    auth = TestBed.inject(AuthService) as unknown as MockAuthService;
    auth.setAuthenticated(true);

    http = TestBed.inject(HttpClient);

    const mockResponse = {
      success: true,
      message: 'Ativado com sucesso',
      user: { name: 'Test User', email: 't@test.com', role: 'User' }
    };

    spyOn(http, 'post').and.returnValue({ toPromise: () => Promise.resolve(mockResponse) } as any);

    // ensure sessionStorage has token to cover both paths
    sessionStorage.setItem('activation_token', 'tkn-xyz');

    await component.ngOnInit();

    // give microtasks a tick
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(component.success).toBeTrue();
    expect(component.activatedUser).toBeTruthy();
    expect(component.activatedUser.email).toBe('t@test.com');
    expect(sessionStorage.getItem('activation_token')).toBeNull();
  });

  it('should display expired-token error when backend returns 400 with details.isExpired', async () => {
    const route = makeActivatedRoute('expired-1');
    TestBed.overrideProvider(ActivatedRoute, { useValue: route });

    fixture = TestBed.createComponent(ActivateComponent);
    component = fixture.componentInstance;

    auth = TestBed.inject(AuthService) as unknown as MockAuthService;
    auth.setAuthenticated(true);

    http = TestBed.inject(HttpClient);

    const err = { status: 400, error: { message: 'Token inválido', details: { isExpired: true } } };

    spyOn(http, 'post').and.returnValue({ toPromise: () => Promise.reject(err) } as any);

    await component.ngOnInit();

    // wait for promises
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(component.success).toBeFalse();
    // backend returns a message 'Token inválido' so the component should surface it
    expect(component.errorMessage).toContain('Token inválido');
    expect(component.errorDetails).toContain('expirou');
  });

});
