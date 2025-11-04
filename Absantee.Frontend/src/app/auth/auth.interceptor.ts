import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * HTTP Interceptor to add Authorization Bearer token to all API requests
 * US 3.2.1: Include access token in API calls
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Get the access token
    const token = this.authService.getAccessToken();

    // If token exists and request is to our API, add Authorization header
    if (token && this.isApiRequest(req.url)) {
      const clonedRequest = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      return next.handle(clonedRequest);
    }

    return next.handle(req);
  }

  /**
   * Check if the request is to our API
   * Update this method to match your API URL pattern
   */
  private isApiRequest(url: string): boolean {
    return url.includes('/api/') || url.startsWith('https://localhost:5001');
  }
}

