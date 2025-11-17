import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RepresentativeService } from './representative.service';
import { FeedbackService } from '../../services/feedback.service';
import { ValidationService } from '../../services/validation.service';

@Component({
  selector: 'app-representative-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './representative-form.component.html',
  styleUrls: ['./representative-form.component.css']
})
export class RepresentativeFormComponent implements OnInit {
  form: FormGroup;

  id: string | null = null;
  @Input() idOverride?: string | null;
  @Input() initialModel?: any;
  @Output() saved = new EventEmitter<void>();
  loading = false;
  formError: string | null = null;
  isEditing = false;

  private initialFormState: any = null;

  // Determine if form can be cleared
  get canClear(): boolean {
    if (!this.form) return false;
    const cur = this.form.getRawValue();
    const init = this.initialFormState || {};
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
    private svc: RepresentativeService,
    private router: Router,
    private route: ActivatedRoute,
    private feedbackService: FeedbackService,
    private validationService: ValidationService
  ) {}

  ngOnInit(): void {
    if (this.idOverride != null) {
      this.id = this.idOverride;
    } else {
      this.id = this.route.snapshot.paramMap.get('id');
    }

    this.form = this.fb.group({
      name: ['', Validators.required],
      citizenId: ['', Validators.required],
      nationality: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      organizationId: [null, Validators.required],
      isActive: [true]
    });

    this.isEditing = !!this.id;

    if (this.initialModel) {
      this.form.patchValue(this.initialModel as any);
      // store snapshot
      this.initialFormState = this.form.getRawValue();
      return;
    }

    if (this.id) {
      this.loading = true;
      this.svc.get(Number(this.id)).subscribe(r => {
        this.form.patchValue({
          name: r.name,
          citizenId: r.citizenId,
          nationality: r.nationality,
          email: r.email,
          phone: r.phone,
          organizationId: r.organizationId,
          isActive: r.isActive
        } as any);
        this.loading = false;
        // snapshot after load
        this.initialFormState = this.form.getRawValue();
      }, err => { this.loading = false; console.error(err); this.formError = 'Failed to load representative'; });
    } else {
      // not editing and no initialModel -> snapshot defaults
      this.initialFormState = this.form.getRawValue();
    }
  }

  save(): void {
    this.formError = null;

    // Mark all fields as touched to show validation errors
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });

    // US 3.1.4: Validate form
    if (!this.validationService.validateForm(this.form)) {
      this.formError = 'Please fix the form errors before saving.';
      this.feedbackService.showError('Please correct the validation errors in the form');
      return;
    }

    const raw = this.form.getRawValue();
    const dto = {
      Name: raw.name,
      CitizenId: raw.citizenId,
      Nationality: raw.nationality,
      Email: raw.email,
      Phone: raw.phone,
      OrganizationId: Number(raw.organizationId),
      IsActive: raw.isActive
    };
    this.loading = true;
    if (this.isEditing && this.id) {
      // Update
      this.svc.update(Number(this.id), dto).subscribe(() => {
        this.loading = false;
        // US 3.1.4: Show success feedback
        this.feedbackService.showSuccess('Representative updated successfully!');
        // ...existing navigation code...
      }, err => {
        this.loading = false;
        this.formError = err?.error || err?.message || 'Update failed';
      });
    } else {
      // Create
      this.svc.create(dto).subscribe(() => {
        this.loading = false;
        // US 3.1.4: Show success feedback
        this.feedbackService.showSuccess('Representative created successfully!');
        // ...existing navigation code...
      }, err => {
        this.loading = false;
        this.formError = err?.error || err?.message || 'Create failed';
      });
    }
  }

  // Handle cancel action
  cancel(): void {
    if (this.saved.observers && this.saved.observers.length) {
      this.saved.emit();
    } else {
      this.router.navigate(['/admin/representatives']);
    }
  }

  // Handle clear action
  clear(): void {
    this.formError = null;
    this.loading = false;
    if (this.initialFormState) {
      this.form.reset(this.initialFormState);
    } else {
      this.form.reset();
    }
    this.form.markAsPristine();
    this.form.markAsUntouched();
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
}
