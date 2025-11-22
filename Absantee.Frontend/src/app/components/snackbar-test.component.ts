/**
 * US 3.1.4 - Test Component for Material Snackbar
 * Simple test to verify if Material Snackbar is working
 */
import { Component } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-snackbar-test',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div style="padding: 2rem; max-width:600px;">
      <h2>US 3.1.4 - Snackbar Test</h2>

      <form (submit)="onSave($event)">
        <label for="demoName">Demo Name</label>
        <input id="demoName" name="demoName" [(ngModel)]="demoName" placeholder="Enter demo name" />

        <div *ngIf="fieldError" class="field-error" style="color: #d32f2f; margin-top:8px;">O campo é obrigatório</div>

        <div style="margin-top: 1rem;">
          <button type="submit" class="btn" style="padding:8px 16px;">Save Demo</button>
          <button type="button" (click)="triggerValidation()" style="margin-left:8px;">Trigger Validation Error</button>
        </div>

        <div style="margin-top:12px;">
          <mat-spinner *ngIf="loading" class="spinner" diameter="24"></mat-spinner>
        </div>
      </form>

      <hr />

      <p>Also keep the manual snackbars for quick checks:</p>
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
    </div>
   `
 })
 export class SnackbarTestComponent {
  demoName = '';
  loading = false;
  fieldError = false;

  constructor(private snackBar: MatSnackBar, private http: HttpClient) {}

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

  triggerValidation(): void {
    this.fieldError = !this.demoName || this.demoName.trim().length === 0;
  }

  onSave(e: Event) {
    e.preventDefault();
    this.fieldError = false;

    if (!this.demoName || this.demoName.trim().length === 0) {
      this.fieldError = true;
      return;
    }

    this.loading = true;

    this.http.post('/api/demo/save', { name: this.demoName }).subscribe({
      next: (res: any) => {
        const msg = res?.message || 'Saved successfully';
        this.snackBar.open(msg, 'Close', { duration: 5000, horizontalPosition: 'end', verticalPosition: 'top' });
        this.loading = false;
      },
      error: (err) => {
        const msg = err?.error?.message || err?.message || 'Erro ao salvar';
        this.snackBar.open(msg, 'Close', { duration: 5000, horizontalPosition: 'end', verticalPosition: 'top', panelClass: ['error-snackbar'] });
        this.loading = false;
      }
    });
  }
 }
