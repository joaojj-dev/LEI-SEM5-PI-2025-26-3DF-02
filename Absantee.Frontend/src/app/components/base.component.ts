/**
 * US 3.1.4 - Base Component
 * Abstract base component providing common functionality for feedback and loading states
 */
import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { FeedbackService } from '../services/feedback.service';
import { LoadingService } from '../services/loading.service';

@Injectable()
export abstract class BaseComponent implements OnDestroy {
  protected loading = false;
  protected destroy$ = new Subject<void>();

  constructor(
    protected feedbackService: FeedbackService,
    protected loadingService: LoadingService
  ) {}

  /**
   * Show loading indicator
   */
  protected showLoading(): void {
    this.loading = true;
    this.loadingService.show();
  }

  /**
   * Hide loading indicator
   */
  protected hideLoading(): void {
    this.loading = false;
    this.loadingService.hide();
  }

  /**
   * Display success message
   * @param message The success message to display
   */
  protected showSuccess(message: string): void {
    this.feedbackService.showSuccess(message);
  }

  /**
   * Display error message
   * @param message The error message to display
   */
  protected showError(message: string): void {
    this.feedbackService.showError(message);
  }

  /**
   * Display warning message
   * @param message The warning message to display
   */
  protected showWarning(message: string): void {
    this.feedbackService.showWarning(message);
  }

  /**
   * Display info message
   * @param message The info message to display
   */
  protected showInfo(message: string): void {
    this.feedbackService.showInfo(message);
  }

  /**
   * Handle errors from HTTP requests or other operations
   * Displays user-friendly error messages
   * @param error The error to handle
   * @param defaultMessage Optional default message if error is undefined
   */
  protected handleError(error: any, defaultMessage = 'An error occurred'): void {
    this.hideLoading();

    let errorMessage = defaultMessage;

    if (error) {
      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error.error) {
        if (typeof error.error === 'string') {
          errorMessage = error.error;
        } else if (error.error.message) {
          errorMessage = error.error.message;
        } else if (error.error.title) {
          errorMessage = error.error.title;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
    }

    this.showError(errorMessage);
    console.error('Error:', error);
  }

  /**
   * Cleanup on component destruction
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

