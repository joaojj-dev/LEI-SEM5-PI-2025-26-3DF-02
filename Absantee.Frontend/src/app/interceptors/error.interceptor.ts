/**
 * US 3.1.4 - Error Interceptor
 * HTTP Interceptor that captures and handles API errors, displaying user-friendly messages
 */
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FeedbackService } from '../services/feedback.service';

export interface ErrorResponse {
  message: string;
  statusCode: number;
  errors?: { [key: string]: string[] };
  timestamp?: string;
}

export interface ValidationProblemDetails {
  type: string;
  title: string;
  status: number;
  errors: { [key: string]: string[] };
}

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private feedbackService: FeedbackService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        return this.handleHttpError(error);
      })
    );
  }

  /**
   * Handle HTTP errors and display user-friendly messages
   */
  private handleHttpError(error: HttpErrorResponse): Observable<never> {
    let errorMessage: string;

    if (error.error instanceof ErrorEvent) {
      // Client-side or network error
      errorMessage = `Network error: ${error.error.message}`;
    } else {
      // Backend returned an unsuccessful response code
      errorMessage = this.getUserFriendlyMessage(error.status);

      // Check for custom error response from backend
      if (error.error) {
        if (typeof error.error === 'string') {
          errorMessage = error.error;
        } else if (error.error.message) {
          errorMessage = error.error.message;
        } else if (error.error.title) {
          // ValidationProblemDetails format
          errorMessage = error.error.title;

          // Display field-specific validation errors if available
          if (error.error.errors) {
            const errors = error.error.errors as { [key: string]: string[] };
            const fieldErrors = Object.entries(errors)
              .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
              .join('\n');

            if (fieldErrors) {
              errorMessage = `${errorMessage}\n${fieldErrors}`;
            }
          }
        }
      }
    }

    // Display error message to user
    this.feedbackService.showError(errorMessage);

    // Log error to console for debugging
    console.error('HTTP Error:', error);

    // Re-throw the error so components can handle it if needed
    return throwError(() => error);
  }

  /**
   * Get user-friendly message based on HTTP status code
   */
  private getUserFriendlyMessage(status: number): string {
    switch (status) {
      case 400:
        return 'Bad request. Please check your input and try again.';
      case 401:
        return 'You are not authorized. Please log in.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return 'The requested resource was not found.';
      case 409:
        return 'A conflict occurred. The resource may already exist.';
      case 422:
        return 'Validation failed. Please check your input.';
      case 500:
        return 'A server error occurred. Please try again later.';
      case 503:
        return 'The service is temporarily unavailable. Please try again later.';
      default:
        if (status >= 500) {
          return 'A server error occurred. Please try again later.';
        } else if (status >= 400) {
          return 'An error occurred while processing your request.';
        }
        return 'An unexpected error occurred.';
    }
  }
}

