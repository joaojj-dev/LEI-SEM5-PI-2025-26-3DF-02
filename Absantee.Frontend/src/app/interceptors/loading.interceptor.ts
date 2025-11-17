/**
 * US 3.1.4 - Loading Interceptor
 * HTTP Interceptor that automatically shows/hides loading indicator during HTTP requests
 */
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  constructor(private loadingService: LoadingService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Show loading indicator
    this.loadingService.show();

    return next.handle(req).pipe(
      tap(event => {
        // Optional: Handle successful responses here if needed
        if (event instanceof HttpResponse) {
          // Response received
        }
      }),
      finalize(() => {
        // Hide loading indicator when request completes (success or error)
        this.loadingService.hide();
      })
    );
  }
}

