/**
 * US 3.1.4 - Feedback Service
 * Provides methods to display success, error, warning, and info messages
 * UPDATED: Using CustomToastService for guaranteed visibility
 */
import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { CustomToastService } from './custom-toast.service';

export enum FeedbackType {
  SUCCESS = 'success',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info'
}

export interface FeedbackMessage {
  message: string;
  type: FeedbackType;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class FeedbackService {
  private readonly defaultDuration = 5000; // 5 seconds

  constructor(
    private snackBar: MatSnackBar,
    private customToast: CustomToastService
  ) {
    console.log('[US 3.1.4 FeedbackService] Constructor called');
    console.log('[US 3.1.4 FeedbackService] CustomToastService:', this.customToast);
  }

  /**
   * Display a success message
   * @param message The message to display
   * @param duration Optional duration in milliseconds
   */
  showSuccess(message: string, duration?: number): void {
    console.log('[US 3.1.4 FeedbackService] showSuccess called with:', message);
    // US 3.1.4: Using CustomToastService for guaranteed visibility
    this.customToast.showSuccess(message, duration ?? this.defaultDuration);
    console.log('[US 3.1.4 FeedbackService] Custom toast shown (success)');
  }

  /**
   * Display an error message
   * @param message The message to display
   * @param duration Optional duration in milliseconds
   */
  showError(message: string, duration?: number): void {
    console.log('[US 3.1.4 FeedbackService] showError called with:', message);
    // US 3.1.4: Using CustomToastService for guaranteed visibility
    this.customToast.showError(message, duration ?? this.defaultDuration);
    console.log('[US 3.1.4 FeedbackService] Custom toast shown (error)');
  }

  /**
   * Display a warning message
   * @param message The message to display
   * @param duration Optional duration in milliseconds
   */
  showWarning(message: string, duration?: number): void {
    console.log('[US 3.1.4 FeedbackService] showWarning called with:', message);
    // US 3.1.4: Using CustomToastService for guaranteed visibility
    this.customToast.showWarning(message, duration ?? this.defaultDuration);
  }

  /**
   * Display an info message
   * @param message The message to display
   * @param duration Optional duration in milliseconds
   */
  showInfo(message: string, duration?: number): void {
    console.log('[US 3.1.4 FeedbackService] showInfo called with:', message);
    // US 3.1.4: Using CustomToastService for guaranteed visibility
    this.customToast.showInfo(message, duration ?? this.defaultDuration);
  }

  /**
   * Display a field-specific error using snackbar
   * @param fieldName The name of the field with the error
   * @param message The error message
   */
  showFieldError(fieldName: string, message: string): void {
    const config: MatSnackBarConfig = {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    };
    this.snackBar.open(`${fieldName}: ${message}`, 'Close', config);
  }

  /**
   * Display a generic feedback message
   * @param feedbackMessage The feedback message object
   */
  showMessage(feedbackMessage: FeedbackMessage): void {
    switch (feedbackMessage.type) {
      case FeedbackType.SUCCESS:
        this.showSuccess(feedbackMessage.message, feedbackMessage.duration);
        break;
      case FeedbackType.ERROR:
        this.showError(feedbackMessage.message, feedbackMessage.duration);
        break;
      case FeedbackType.WARNING:
        this.showWarning(feedbackMessage.message, feedbackMessage.duration);
        break;
      case FeedbackType.INFO:
        this.showInfo(feedbackMessage.message, feedbackMessage.duration);
        break;
    }
  }
}

