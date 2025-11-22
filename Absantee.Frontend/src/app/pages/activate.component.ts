import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';

/**
 * US 3.2.6: Activation component
 * Handles secure user activation via IAM (Keycloak)
 *
 * Flow:
 * 1. User clicks email link → /activate?token=xyz
 * 2. If not authenticated → redirect to Keycloak
 * 3. After authentication → call backend /api/activate/complete with JWT + token
 * 4. Backend validates identity matches → activate account
 */
@Component({
  selector: 'app-activate',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="activation-container">
      <div class="activation-card">
        <div *ngIf="loading" class="loading-state">
          <div class="spinner"></div>
          <h2>🔐 Ativando a sua conta...</h2>
          <p>{{ statusMessage }}</p>
        </div>

        <div *ngIf="!loading && success" class="success-state">
          <div class="icon success-icon">✅</div>
          <h2>Conta Ativada com Sucesso!</h2>
          <p>{{ successMessage }}</p>
          <div class="user-info" *ngIf="activatedUser">
            <p><strong>Nome:</strong> {{ activatedUser.name }}</p>
            <p><strong>Email:</strong> {{ activatedUser.email }}</p>
            <p><strong>Role:</strong> {{ activatedUser.role }}</p>
          </div>
          <button class="btn-primary" (click)="goToHome()">
            Ir para o Sistema
          </button>
        </div>

        <div *ngIf="!loading && !success && errorMessage" class="error-state">
          <div class="icon error-icon">❌</div>
          <h2>Erro na Ativação</h2>
          <p class="error-message">{{ errorMessage }}</p>
          <div class="error-details" *ngIf="errorDetails">
            <p><small>{{ errorDetails }}</small></p>
          </div>
          <button class="btn-secondary" (click)="goToHome()">
            Voltar ao Início
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .activation-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .activation-card {
      background: white;
      border-radius: 12px;
      padding: 40px;
      max-width: 500px;
      width: 100%;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      text-align: center;
    }

    .loading-state, .success-state, .error-state {
      animation: fadeIn 0.5s ease-in;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      width: 50px;
      height: 50px;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .icon {
      font-size: 64px;
      margin-bottom: 20px;
    }

    h2 {
      color: #333;
      margin-bottom: 15px;
      font-size: 24px;
    }

    p {
      color: #666;
      margin-bottom: 10px;
      line-height: 1.6;
    }

    .user-info {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
      text-align: left;
    }

    .user-info p {
      margin: 8px 0;
      color: #333;
    }

    .error-message {
      color: #dc3545;
      font-weight: 500;
    }

    .error-details {
      background: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 12px;
      margin: 15px 0;
      border-radius: 4px;
      text-align: left;
    }

    .error-details small {
      color: #856404;
    }

    .btn-primary, .btn-secondary {
      padding: 12px 30px;
      border: none;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      margin-top: 20px;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:hover {
      background: #5568d3;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #5a6268;
    }
  `]
})
export class ActivateComponent implements OnInit {
  loading = true;
  success = false;
  errorMessage: string | null = null;
  errorDetails: string | null = null;
  statusMessage = 'Verificando autenticação...';
  successMessage = '';
  activatedUser: any = null;

  private activationToken: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private authService: AuthService
  ) {}

  async ngOnInit() {
    // Get activation token from query params or session storage
    this.activationToken = this.route.snapshot.queryParamMap.get('token') || sessionStorage.getItem('activation_token');

    console.log(' [Activate] Checking for token...');
    console.log('   - From URL:', this.route.snapshot.queryParamMap.get('token'));
    console.log('   - From sessionStorage:', sessionStorage.getItem('activation_token'));
    console.log('   - Final token:', this.activationToken);

    if (!this.activationToken) {
      this.showError('Link de ativação inválido', 'Token de ativação não encontrado na URL');
      return;
    }

    console.log('🔑 Activation token received:', this.activationToken);

    try {
      // Check if user is authenticated via project's AuthService
      const isAuthenticated = this.authService.isAuthenticated();

      console.log('🔐 Authentication status:', isAuthenticated);

      if (!isAuthenticated) {
        this.statusMessage = 'Redirecionando para autenticação...';
        console.log('⚠️ User not authenticated, redirecting to login...');

        // Store token in sessionStorage before redirect so we can resume after login
        sessionStorage.setItem('activation_token', this.activationToken);
        console.log('💾 Stored activation_token in sessionStorage');

        // Redirect to login (OAuth code flow handled by AuthService)
        this.authService.login();
        return;
      }

      // User is authenticated - proceed with activation
      console.log('✅ User is authenticated, proceeding with activation...');
      await this.completeActivation();

    } catch (error: any) {
      console.error('❌ Activation error:', error);
      this.showError(
        'Erro durante a ativação',
        error?.error?.message || error?.message || 'Ocorreu um erro inesperado'
      );
    }
  }

  private async completeActivation() {
    this.loading = true;
    this.statusMessage = 'Ativando a sua conta...';

    try {
      // Try to get activation token from sessionStorage if not present
      const tokenFromStorage = sessionStorage.getItem('activation_token');
      const activationToken = this.activationToken ?? tokenFromStorage;

      console.log('🔑 [CompleteActivation] Using token:', activationToken);

      if (!activationToken) {
        throw new Error('Token de ativação não encontrado (sessionStorage)');
      }

      const accessToken = this.authService.getAccessToken();

      console.log('🎫 [CompleteActivation] Access token present:', !!accessToken);

      if (!accessToken) {
        throw new Error('Token de autenticação não encontrado');
      }

      console.log('📡 Calling backend /activate/complete...');
      console.log('   - URL:', `${environment.apiUrl}/activate/complete`);
      console.log('   - Token length:', activationToken.length);

      const headers = new HttpHeaders({
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      });

      const response: any = await this.http.post(
        `${environment.apiUrl}/activate/complete`,
        { token: activationToken },
        { headers }
      ).toPromise();

      console.log('✅ Activation response:', response);

      if (response && response.success) {
        this.success = true;
        this.successMessage = response.message || 'A sua conta foi ativada com sucesso!';
        this.activatedUser = response.user;

        // Clear stored token
        sessionStorage.removeItem('activation_token');
        console.log('🧹 Cleared activation_token from sessionStorage');

        // Optionally trigger loading of user role/profile
        // (the app APP_INITIALIZER may already have loaded role on startup)
      } else {
        throw new Error(response?.message || 'Falha na ativação');
      }

    } catch (error: any) {
      console.error('❌ Activation API error:', error);
      console.error('   - Status:', error.status);
      console.error('   - Error object:', error.error);
      console.error('   - Message:', error.message);

      let errorMsg = 'Ocorreu um erro ao ativar a conta';
      let details = '';

      if (error.status === 403) {
        errorMsg = 'Identidade não corresponde';
        details = 'O utilizador autenticado não corresponde ao utilizador do link de ativação.';
      } else if (error.status === 400) {
        errorMsg = error.error?.message || 'Token de ativação inválido';
        if (error.error?.details) {
          if (error.error.details.isConsumed) {
            details = 'Este link de ativação já foi utilizado.';
          } else if (error.error.details.isExpired) {
            details = 'Este link de ativação expirou.';
          }
        }
      } else if (error.status === 401) {
        errorMsg = 'Autenticação inválida';
        details = 'Por favor, faça login novamente.';
      } else if (error.status === 0) {
        errorMsg = 'Erro de conexão';
        details = 'Não foi possível conectar ao servidor. Verifique sua conexão ou se o servidor está em execução.';
      } else {
        errorMsg = error.error?.message || error.message || errorMsg;
      }

      this.showError(errorMsg, details);
    } finally {
      this.loading = false;
    }
  }

  private showError(message: string, details?: string) {
    this.loading = false;
    this.success = false;
    this.errorMessage = message;
    this.errorDetails = details || null;
  }

  goToHome() {
    this.router.navigate(['/']);
  }
}
