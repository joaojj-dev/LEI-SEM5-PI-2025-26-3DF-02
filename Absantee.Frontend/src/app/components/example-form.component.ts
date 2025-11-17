/**
 * US 3.1.4 - Example Form Component using BaseComponent
 * This demonstrates how other components can extend BaseComponent to get feedback functionality
 */
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BaseComponent } from './base.component';
import { FeedbackService } from '../services/feedback.service';
import { LoadingService } from '../services/loading.service';
import { ValidationService } from '../services/validation.service';

/**
 * Example component showing how to use BaseComponent
 * Other form components can follow this pattern
 */
@Component({
  selector: 'app-example-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="form-container">
      <h2>Example Form with Feedback</h2>
      <form [formGroup]="exampleForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label for="name">Name*</label>
          <input id="name" formControlName="name" />
          <div class="field-error" *ngIf="hasFieldError('name')">
            {{ getFieldError('name') }}
          </div>
        </div>

        <div class="form-group">
          <label for="email">Email*</label>
          <input id="email" type="email" formControlName="email" />
          <div class="field-error" *ngIf="hasFieldError('email')">
            {{ getFieldError('email') }}
          </div>
        </div>

        <div class="actions">
          <button type="submit" [disabled]="loading">Save</button>
          <button type="button" (click)="onCancel()">Cancel</button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .form-container {
      padding: 1rem;
      max-width: 500px;
    }
    .form-group {
      margin-bottom: 1rem;
    }
    label {
      display: block;
      margin-bottom: 0.25rem;
      font-weight: 600;
    }
    input {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #cbd5e0;
      border-radius: 4px;
    }
    .field-error {
      background: #fff5f5;
      border-left: 3px solid #f56565;
      padding: 0.35rem 0.5rem;
      margin-top: 0.25rem;
      color: #c53030;
      font-size: 0.75rem;
      border-radius: 4px;
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
    button {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      background: #3182ce;
      color: white;
    }
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class ExampleFormComponent extends BaseComponent implements OnInit {
  exampleForm!: FormGroup;

  constructor(
    feedbackService: FeedbackService,
    loadingService: LoadingService,
    private fb: FormBuilder,
    private validationService: ValidationService
  ) {
    super(feedbackService, loadingService);
  }

  ngOnInit(): void {
    this.exampleForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    // US 3.1.4: Validate form
    if (!this.validationService.validateForm(this.exampleForm)) {
      this.showError('Please correct the validation errors');
      return;
    }

    // US 3.1.4: Show loading
    this.showLoading();

    // Simulate API call
    setTimeout(() => {
      this.hideLoading();
      // US 3.1.4: Show success message
      this.showSuccess('Form saved successfully!');
      this.exampleForm.reset();
    }, 1500);
  }

  onCancel(): void {
    this.exampleForm.reset();
    this.showInfo('Form cancelled');
  }

  /**
   * US 3.1.4: Get error message for a specific field
   */
  getFieldError(fieldName: string): string {
    const control = this.exampleForm.get(fieldName);
    return this.validationService.getErrorMessage(control, fieldName);
  }

  /**
   * US 3.1.4: Check if a field has an error
   */
  hasFieldError(fieldName: string): boolean {
    const control = this.exampleForm.get(fieldName);
    return this.validationService.hasError(control);
  }
}

