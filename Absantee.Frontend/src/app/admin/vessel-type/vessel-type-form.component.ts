import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { VesselTypeService } from './vessel-type.service';
import { FeedbackService } from '../../services/feedback.service';
import { ValidationService } from '../../services/validation.service';

@Component({
  selector: 'app-vessel-type-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './vessel-type-form.component.html',
  styleUrls: ['./vessel-type-form.component.css']
})
export class VesselTypeFormComponent implements OnInit {
  form: FormGroup;

  id: string | null = null;
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;
  canClear = false;

  constructor(
    private fb: FormBuilder,
    private svc: VesselTypeService,
    private router: Router,
    private route: ActivatedRoute,
    private feedbackService: FeedbackService,
    private validationService: ValidationService
  ) {}

  ngOnInit(): void {
    console.log('[US 3.1.4 VesselType] ngOnInit - Component initialized');
    console.log('[US 3.1.4 VesselType] FeedbackService:', this.feedbackService);
    console.log('[US 3.1.4 VesselType] ValidationService:', this.validationService);

    // Initialize form with all required fields
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      capacity: [null, [Validators.required, Validators.min(1)]],
      maxNumberOfRows: [null, [Validators.required, Validators.min(1)]],
      maxNumberOfBays: [null, [Validators.required, Validators.min(1)]],
      maxNumberOfTiers: [null, [Validators.required, Validators.min(1)]],
      size: [null, [Validators.required, Validators.min(0.01)]],
      minDockLength: [null, [Validators.required, Validators.min(0.01)]],
      maxSTSNumber: [null, [Validators.required, Validators.min(1)]],
      volumeOfContainers: [null, [Validators.required, Validators.min(0.01)]],
      maxTEUCapacity: [null, [Validators.required, Validators.min(1)]]
    });

    // Track form changes to enable/disable clear button
    this.form.valueChanges.subscribe(() => {
      this.canClear = !this.isFormEmpty();
    });

    // Load existing vessel type if editing
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.loading = true;
      this.svc.get(this.id).subscribe(
        vesselType => {
          this.form.patchValue({
            name: vesselType.name,
            description: vesselType.description,
            capacity: vesselType.capacity,
            maxNumberOfRows: vesselType.maxNumberOfRows,
            maxNumberOfBays: vesselType.maxNumberOfBays,
            maxNumberOfTiers: vesselType.maxNumberOfTiers,
            size: vesselType.size,
            minDockLength: vesselType.minDockLength,
            maxSTSNumber: vesselType.maxSTSNumber,
            volumeOfContainers: vesselType.volumeOfContainers,
            maxTEUCapacity: vesselType.maxTEUCapacity
          });
          this.loading = false;
        },
        err => {
          console.error('Failed to load vessel type', err);
          this.formError = 'Failed to load vessel type data';
          this.feedbackService.showError('Failed to load vessel type data');
          this.loading = false;
        }
      );
    }
  }

  save(): void {
    console.log('[US 3.1.4 VesselType] save() called');
    this.formError = null;
    this.successMessage = null;

    // Mark all fields as touched to show validation errors
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });

    // US 3.1.4: Validate form
    if (!this.validationService.validateForm(this.form)) {
      console.log('[US 3.1.4 VesselType] Form validation FAILED');
      this.formError = 'Please fix the form errors before saving.';
      this.feedbackService.showError('Please correct the validation errors in the form');
      return;
    }

    console.log('[US 3.1.4 VesselType] Form validation PASSED');
    const formValue = this.form.getRawValue();

    // Map form values to model
    const dto: any = {
      name: formValue.name,
      description: formValue.description,
      capacity: formValue.capacity,
      maxNumberOfRows: formValue.maxNumberOfRows,
      maxNumberOfBays: formValue.maxNumberOfBays,
      maxNumberOfTiers: formValue.maxNumberOfTiers,
      size: formValue.size,
      minDockLength: formValue.minDockLength,
      maxSTSNumber: formValue.maxSTSNumber,
      volumeOfContainers: formValue.volumeOfContainers,
      maxTEUCapacity: formValue.maxTEUCapacity
    };

    this.loading = true;

    if (this.id) {
      // Update existing vessel type
      const numericId = Number(this.id);
      this.svc.update(numericId, dto).subscribe(
        () => {
          console.log('[US 3.1.4 VesselType] Update SUCCESS');
          this.loading = false;
          this.successMessage = 'Vessel type updated successfully.';
          // US 3.1.4: Show success feedback
          console.log('[US 3.1.4 VesselType] Calling showSuccess...');
          this.feedbackService.showSuccess('Vessel type updated successfully!');
          // Navigate back after short pause
          setTimeout(() => this.router.navigate(['/dashboard/vessel-types']), 1500);
        },
        err => {
          this.loading = false;
          console.error('Update vessel type failed', err);
          this.handleError(err, 'Update failed');
        }
      );
    } else {
      // Create new vessel type
      this.svc.create(dto).subscribe(
        () => {
          console.log('[US 3.1.4 VesselType] Create SUCCESS');
          this.loading = false;
          this.successMessage = 'Vessel type created successfully.';
          // US 3.1.4: Show success feedback
          console.log('[US 3.1.4 VesselType] Calling showSuccess...');
          this.feedbackService.showSuccess('Vessel type created successfully!');
          // Navigate back after short pause
          setTimeout(() => this.router.navigate(['/dashboard/vessel-types']), 1500);
        },
        err => {
          this.loading = false;
          console.error('Create vessel type failed', err);
          this.handleError(err, 'Create failed');
        }
      );
    }
  }

  clear(): void {
    this.form.reset();
    this.formError = null;
    this.successMessage = null;
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/vessel-types']);
  }

  private isFormEmpty(): boolean {
    const value = this.form.value;
    return Object.keys(value).every(key =>
      value[key] === null || value[key] === undefined || value[key] === ''
    );
  }

  private handleError(err: any, defaultMessage: string): void {
    if (err?.error) {
      if (Array.isArray(err.error)) {
        this.formError = err.error.join('; ');
      } else {
        this.formError = err.error?.message || JSON.stringify(err.error);
      }
    } else {
      this.formError = err.message || defaultMessage;
    }
    if (this.formError) {
      this.feedbackService.showError(this.formError);
    }
  }
}

