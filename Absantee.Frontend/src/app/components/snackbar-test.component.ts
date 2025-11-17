/**
 * US 3.1.4 - Test Component for Material Snackbar
 * Simple test to verify if Material Snackbar is working
 */
import { Component } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-snackbar-test',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="padding: 2rem;">
      <h2>US 3.1.4 - Snackbar Test</h2>
      <p>Click the buttons to test if snackbars are working:</p>

      <button (click)="testSuccess()" style="margin: 0.5rem; padding: 1rem; background: #4caf50; color: white; border: none; cursor: pointer;">
        Test Success
      </button>

      <button (click)="testError()" style="margin: 0.5rem; padding: 1rem; background: #f44336; color: white; border: none; cursor: pointer;">
        Test Error
      </button>

      <button (click)="testWarning()" style="margin: 0.5rem; padding: 1rem; background: #ff9800; color: white; border: none; cursor: pointer;">
        Test Warning
      </button>

      <button (click)="testInfo()" style="margin: 0.5rem; padding: 1rem; background: #2196f3; color: white; border: none; cursor: pointer;">
        Test Info
      </button>

      <div style="margin-top: 2rem; padding: 1rem; background: #f5f5f5;">
        <h3>Instructions:</h3>
        <ol>
          <li>Click each button</li>
          <li>Check if snackbar appears in top-right corner</li>
          <li>Open browser console (F12) to see logs</li>
          <li>If nothing appears, check console for errors</li>
        </ol>
      </div>
    </div>
  `
})
export class SnackbarTestComponent {
  constructor(private snackBar: MatSnackBar) {}

  testSuccess(): void {
    console.log('[SNACKBAR TEST] Opening SUCCESS snackbar');
    const ref = this.snackBar.open('✓ Success! This is a success message', 'Close', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
    console.log('[SNACKBAR TEST] Snackbar reference:', ref);
  }

  testError(): void {
    console.log('[SNACKBAR TEST] Opening ERROR snackbar');
    const ref = this.snackBar.open('✕ Error! This is an error message', 'Close', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
    console.log('[SNACKBAR TEST] Snackbar reference:', ref);
  }

  testWarning(): void {
    console.log('[SNACKBAR TEST] Opening WARNING snackbar');
    const ref = this.snackBar.open('⚠ Warning! This is a warning message', 'Close', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['warning-snackbar']
    });
    console.log('[SNACKBAR TEST] Snackbar reference:', ref);
  }

  testInfo(): void {
    console.log('[SNACKBAR TEST] Opening INFO snackbar');
    const ref = this.snackBar.open('ℹ Info! This is an info message', 'Close', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });
    console.log('[SNACKBAR TEST] Snackbar reference:', ref);
  }
}

