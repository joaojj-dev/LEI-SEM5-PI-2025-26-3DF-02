import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { VesselService } from './vessel.service';
import { FeedbackService } from '../../services/feedback.service';
import { ValidationService } from '../../services/validation.service';

@Component({
  selector: 'app-vessel-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './vessel-form.component.html',
  styleUrls: ['./vessel-form.component.css']
})
export class VesselFormComponent implements OnInit {
  form: FormGroup;

  id: string | null = null;
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;
  isEditing = false;

  constructor(
    private fb: FormBuilder,
    private svc: VesselService,
    private router: Router,
    private route: ActivatedRoute,
    private feedbackService: FeedbackService,
    private validationService: ValidationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('[US 3.1.4 Vessel] ngOnInit - Component initialized');
    console.log('[US 3.1.4 Vessel] FeedbackService:', this.feedbackService);
    console.log('[US 3.1.4 Vessel] ValidationService:', this.validationService);

    // Initialize form here so FormBuilder is available
    this.form = this.fb.group({
      imoNumber: ['', Validators.required],
      name: ['', Validators.required],
      type: ['', Validators.required],
      operator: ['', Validators.required]
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.id;
    if (this.id) {
      const numericId = Number(this.id);
      this.loading = true;
      this.svc.get(String(numericId)).subscribe(v => {
        // Map model values to form controls (camelCase model already)
        const vessel = v as any;
        this.form.patchValue({
          imoNumber: vessel.imoNumber,
          name: vessel.name,
          type: vessel.type,
          operator: vessel.operator
        } as any);
        // Disable IMO number in edit mode (typically not editable)
        this.form.get('imoNumber')?.disable();
        this.loading = false;
      }, err => {
        this.loading = false;
        console.error(err);
        this.formError = 'Failed to load vessel';
      });
    }
  }

  save(): void {
    console.log('[US 3.1.4 Vessel] save() called');
    this.formError = null;
    this.successMessage = null;

    // Mark all fields as touched to show validation errors
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });

    // US 3.1.4: Validate form
    if (this.form.invalid) {
      console.log('[US 3.1.4 Vessel] Form validation FAILED');
      console.log('[DEBUG] imoNumber touched:', this.form.get('imoNumber')?.touched);
      console.log('[DEBUG] imoNumber invalid:', this.form.get('imoNumber')?.invalid);
      console.log('[DEBUG] imoNumber errors:', this.form.get('imoNumber')?.errors);

      this.formError = 'Please fix the errors in the form';
      // US 3.1.4: Show validation error feedback
      this.feedbackService.showError('Please correct the validation errors in the form');

      // Force change detection to show field errors immediately
      setTimeout(() => {
        this.cdr.detectChanges();
        console.log('[DEBUG AFTER detectChanges] imoNumber touched:', this.form.get('imoNumber')?.touched);
      }, 0);

      return;
    }
    console.log('[US 3.1.4 Vessel] Form validation PASSED');
    const raw = this.form.getRawValue(); // getRawValue includes disabled fields
    // Map form values to backend DTO
    const dto: any = {
      ImoNumber: raw.imoNumber,
      Name: raw.name,
      Type: raw.type,
      Operator: raw.operator
    };
    this.loading = true;
    if (this.id) {
      const numericId = Number(this.id);
      // For update, we only send the updateable fields
      const updateDto: any = {
        Name: raw.name,
        Type: raw.type,
        Operator: raw.operator
      };
      this.svc.update(numericId, updateDto).subscribe(() => {
        console.log('[US 3.1.4 Vessel] Update SUCCESS');
        this.loading = false;
        this.successMessage = 'Vessel updated successfully.';
        // US 3.1.4: Show success feedback
        console.log('[US 3.1.4 Vessel] Calling showSuccess...');
        this.feedbackService.showSuccess('Vessel updated successfully!');
        // navigate back after short pause
        setTimeout(() => this.router.navigate(['/dashboard/vessels']), 1500);
      }, (err) => {
        this.loading = false;
        console.error('Update vessel failed', err);
        if (err?.error) {
          if (Array.isArray(err.error)) {
            this.formError = err.error.join('; ');
          } else {
            this.formError = err.error?.message || JSON.stringify(err.error);
          }
        } else {
          this.formError = err.message || 'Update failed';
        }
      });
    } else {
      this.svc.create(dto).subscribe(() => {
        console.log('[US 3.1.4 Vessel] Create SUCCESS');
        this.loading = false;
        this.successMessage = 'Vessel created successfully.';
        // US 3.1.4: Show success feedback
        console.log('[US 3.1.4 Vessel] Calling showSuccess...');
        this.feedbackService.showSuccess('Vessel created successfully!');
        // navigate back after short pause
        setTimeout(() => this.router.navigate(['/dashboard/vessels']), 1500);
      }, (err) => {
        this.loading = false;
        console.error('Create vessel failed', err);
        if (err?.error) {
          if (Array.isArray(err.error)) {
            this.formError = err.error.join('; ');
          } else {
            this.formError = err.error?.message || JSON.stringify(err.error);
          }
        } else {
          this.formError = err.message || 'Create failed';
        }
      });
    }
  }


  onCancel(): void {
    this.router.navigate(['/dashboard/vessels']);
  }

  // US 3.1.4: Métodos de teste temporários (remover depois do debug)
  testFeedback(): void {
    console.log('[US 3.1.4 Vessel] Test button clicked - calling showSuccess');
    this.feedbackService.showSuccess('🧪 TEST: Success popup is working!');
  }

  testError(): void {
    console.log('[US 3.1.4 Vessel] Test button clicked - calling showError');
    this.feedbackService.showError('🧪 TEST: Error popup is working!');
  }

  testValidation(): void {
    console.log('[US 3.1.4 Vessel] Test validation button clicked');
    console.log('[DEBUG] Form value:', this.form.value);
    console.log('[DEBUG] Form valid:', this.form.valid);
    console.log('[DEBUG] Form invalid:', this.form.invalid);

    // Force all fields to be touched
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
      control?.markAsDirty();
      console.log(`[DEBUG] ${key} - touched: ${control?.touched}, invalid: ${control?.invalid}, errors:`, control?.errors);
    });

    // Force change detection
    this.cdr.detectChanges();
    console.log('[DEBUG] Change detection triggered');
  }

  // US 3.1.4: Helper methods for validation
  getFieldError(fieldName: string): string {
    const control = this.form.get(fieldName);
    const errorMsg = this.validationService.getErrorMessage(control, fieldName);
    if (errorMsg) {
      console.log(`[US 3.1.4 Vessel] Field error for ${fieldName}:`, errorMsg);
    }
    return errorMsg;
  }

  hasFieldError(fieldName: string): boolean {
    const control = this.form.get(fieldName);
    const hasError = this.validationService.hasError(control);
    console.log(`[US 3.1.4 Vessel] hasFieldError(${fieldName}):`, hasError, 'touched:', control?.touched, 'dirty:', control?.dirty, 'invalid:', control?.invalid);
    return hasError;
  }
}

