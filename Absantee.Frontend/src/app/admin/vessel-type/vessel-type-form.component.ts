import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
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
  @Input() idOverride?: string | null;
  @Input() initialModel?: any;
  @Output() saved = new EventEmitter<void>();
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;

  private initialFormState: any = null;

  // Determine if form can be cleared
  get canClear(): boolean {
    if (!this.form) return false;
    const cur = this.form.getRawValue();
    const init = this.initialFormState || {};
    // consider keys from both
    const keys = new Set<string>([...Object.keys(init), ...Object.keys(cur)]);
    for (const k of keys) {
      const a = init[k];
      const b = cur[k];
      const na = a == null ? '' : String(a).trim();
      const nb = b == null ? '' : String(b).trim();
      if (na !== nb) return true;
    }
    return false;
  }

  constructor(
    private fb: FormBuilder,
    private svc: VesselTypeService,
    private router: Router,
    private route: ActivatedRoute,
    private feedbackService: FeedbackService,
    private validationService: ValidationService
  ) {}

  ngOnInit(): void {
    // Initialize form here so FormBuilder is available
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      capacity: [null, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]],
      maxNumberOfRows: [null, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]],
      maxNumberOfBays: [null, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]],
      maxNumberOfTiers: [null, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]],
      size: [null, [Validators.required, Validators.min(0)]],
      minDockLength: [null, [Validators.required, Validators.min(0)]],
      maxSTSNumber: [null, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]],
      volumeOfContainers: [null, [Validators.required, Validators.min(0)]],
      maxTEUCapacity: [null, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]]
    });

    if (this.initialModel) {
      this.form.patchValue(this.initialModel as any);
      // snapshot
      this.initialFormState = this.form.getRawValue();
      return;
    }

    if (this.idOverride != null) {
      this.id = this.idOverride;
    } else {
      this.id = this.route.snapshot.paramMap.get('id');
    }

    if (this.id) {
      const numericId = Number(this.id);
      this.loading = true;
      this.svc.get(String(numericId)).subscribe(v => {
        this.form.patchValue({
          name: v.name,
          description: v.description,
          capacity: v.capacity,
          maxNumberOfRows: v.maxNumberOfRows,
          maxNumberOfBays: v.maxNumberOfBays,
          maxNumberOfTiers: v.maxNumberOfTiers,
          size: v.size,
          minDockLength: v.minDockLength,
          maxSTSNumber: v.maxSTSNumber,
          volumeOfContainers: v.volumeOfContainers,
          maxTEUCapacity: v.maxTEUCapacity
        } as any);
        this.loading = false;
        // snapshot after load
        this.initialFormState = this.form.getRawValue();
      });
    } else {
      // defaults
      this.initialFormState = this.form.getRawValue();
    }
  }

  save(): void {
    this.formError = null;
    this.successMessage = null;

    // US 3.1.4: Validate form
    if (!this.validationService.validateForm(this.form)) {
      this.formError = 'Please fix the form errors before saving.';
      this.feedbackService.showError('Please correct the validation errors in the form');
      return;
    }
    const raw = this.form.value;
    // Map form values to backend DTO
    const dto: any = {
      Name: raw.name,
      Description: raw.description,
      Capacity: raw.capacity != null ? Number(raw.capacity) : 0,
      MaxNumberOfRows: raw.maxNumberOfRows != null ? Number(raw.maxNumberOfRows) : 0,
      MaxNumberOfBays: raw.maxNumberOfBays != null ? Number(raw.maxNumberOfBays) : 0,
      MaxNumberOfTiers: raw.maxNumberOfTiers != null ? Number(raw.maxNumberOfTiers) : 0,
      Size: raw.size != null ? Number(raw.size) : 0,
      MinDockLength: raw.minDockLength != null ? Number(raw.minDockLength) : 0,
      MaxSTSNumber: raw.maxSTSNumber != null ? Number(raw.maxSTSNumber) : 0,
      VolumeOfContainers: raw.volumeOfContainers != null ? Number(raw.volumeOfContainers) : 0,
      MaxTEUCapacity: raw.maxTEUCapacity != null ? Number(raw.maxTEUCapacity) : 0
    };
    this.loading = true;
    if (this.id) {
      const numericId = Number(this.id);
      this.svc.update(numericId, dto).subscribe(() => {
        this.loading = false;
        this.successMessage = 'Vessel type updated successfully.';
        // US 3.1.4: Show success feedback
        this.feedbackService.showSuccess('Vessel type updated successfully!');
        setTimeout(() => {
          if (this.saved.observers && this.saved.observers.length) {
            this.saved.emit();
          } else {
            this.router.navigate(['/admin/vessel-types']);
          }
        }, 1500);
      });
    } else {
      this.svc.create(dto).subscribe(() => {
        this.loading = false;
        this.successMessage = 'Vessel type created successfully.';
        // US 3.1.4: Show success feedback
        this.feedbackService.showSuccess('Vessel type created successfully!');
        // If embedded, notify parent; otherwise navigate as before
        setTimeout(() => {
          if (this.saved.observers && this.saved.observers.length) {
            this.saved.emit();
          } else {
            this.router.navigate(['/admin/vessel-types']);
          }
        }, 700);
      });
    }
  }

  cancel(): void {
    if (this.saved.observers && this.saved.observers.length) {
      this.saved.emit();
    } else {
      this.router.navigate(['/admin/vessel-types']);
    }
  }

  // US 3.1.4: Helper methods for validation
  getFieldError(fieldName: string): string {
    const control = this.form.get(fieldName);
    return this.validationService.getErrorMessage(control, fieldName);
  }

  hasFieldError(fieldName: string): boolean {
    const control = this.form.get(fieldName);
    return this.validationService.hasError(control);
  }

  clear(): void {
    this.formError = null;
    this.successMessage = null;
    this.loading = false;
    if (this.initialFormState) {
      this.form.reset(this.initialFormState);
    } else {
      this.form.reset();
    }
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }
}
