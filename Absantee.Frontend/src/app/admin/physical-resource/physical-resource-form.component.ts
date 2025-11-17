import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhysicalResourceService } from './physical-resource.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-physical-resource-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './physical-resource-form.component.html',
  styleUrls: ['./physical-resource-form.component.css']
})
export class PhysicalResourceFormComponent {
  @Input() initialModel?: any;
  @Output() saved = new EventEmitter<void>();

  model: any = {
    code: '',
    description: '',
    kind: '',
    operationalCapacityValue: 0,
    operationalCapacityUnit: '',
    status: 'Active',
    setupTimeMinutes: 0
  };
  loading = false;
  error: string | null = null;
  success: string | null = null;
  isEdit = false;
  id: string | null = null;
  submitted = false;

  qualifications: Array<{ id: number; code: string; name: string }> = [];
  selectedQualificationIds: number[] = [];
  availableKinds: string[] = [];

  // code existence tracking
  codeExists = false;
  codeCheckInFlight = false;

  constructor(
    private svc: PhysicalResourceService,
    public route: ActivatedRoute,
    public router: Router,
    private feedbackService: FeedbackService
  ) {
    // if initialModel provided, we'll initialize below in ngOnInit-like block
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.id = id;
      this.load(this.id);
    }
  }

  ngOnInit(): void {
    if (this.initialModel) {
      this.model = { ...this.initialModel };
      this.isEdit = !!(this.initialModel && (this.initialModel.id != null));
      // if initialModel has qualificationRequirements (names or ids), normalize
      if (Array.isArray(this.initialModel.qualificationRequirements)) {
        this.selectedQualificationIds = this.initialModel.qualificationRequirements.map((x: any) => Number(x)).filter((n: number) => !isNaN(n));
      }
    }
    // load qualifications list
    this.svc.getQualifications().subscribe({ next: (data) => { this.qualifications = data || []; // if model had names (strings) try to map
        if (this.selectedQualificationIds.length === 0 && this.initialModel && Array.isArray(this.initialModel.qualificationRequirements)) {
          // map names to ids when possible
          const names = this.initialModel.qualificationRequirements.filter((v: any) => typeof v === 'string');
          if (names && names.length) {
            this.selectedQualificationIds = names.map((n: string) => {
              const match = this.qualifications.find(q => q.name === n || String(q.code) === n);
              return match ? match.id : NaN;
            }).filter((x: any) => !isNaN(Number(x)));
          }
        }
      }, error: (err) => { console.error('[PhysicalResourceForm] Failed to load qualifications', err); } });

    // load kinds (same endpoint as list)
    fetch('http://localhost:5005/api/physicalresource/kinds')
      .then(r => r.json())
      .then((data: string[]) => { this.availableKinds = data || []; })
      .catch(err => { console.error('[PhysicalResourceForm] Failed to load resource kinds', err); this.availableKinds = []; });
  }

  load(id: string): void {
    this.loading = true;
    this.svc.get(Number(id)).subscribe({ // get() expects number, convert here
      next: (res) => {
        this.model = res;
        // normalize qualifications
        if (Array.isArray(res.qualificationRequirements)) {
          this.selectedQualificationIds = res.qualificationRequirements.map((x: any) => Number(x)).filter((n: number) => !isNaN(n));
        } else {
          this.selectedQualificationIds = [];
        }
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Failed to load physical resource';
        console.error('[PhysicalResourceForm] Load error', err);
      }
    });
  }

  // toggle qualification id
  toggleQualification(id: number, checked: boolean): void {
    const idx = this.selectedQualificationIds.indexOf(id);
    if (checked && idx === -1) this.selectedQualificationIds.push(id);
    if (!checked && idx !== -1) this.selectedQualificationIds.splice(idx, 1);
  }

  onSubmit(): void {
    this.save();
  }

  // check if current code exists (call on blur)
  checkCodeExists(): void {
    const code = (this.model.code ?? '').toString().trim();
    if (!code) { this.codeExists = false; return; }
    // if editing and code unchanged from initialModel, don't mark as existing
    if (this.isEdit && this.initialModel && (this.initialModel.code ?? this.initialModel.code === code)) {
      this.codeExists = false;
      return;
    }
    this.codeCheckInFlight = true;
    this.svc.checkCodeExists(code).subscribe({ next: (exists) => { this.codeCheckInFlight = false; this.codeExists = !!exists; }, error: (err) => { this.codeCheckInFlight = false; console.error('[PhysicalResourceForm] code existence check failed', err); this.codeExists = false; } });
  }

  isInvalidNumber(value: any): boolean {
    return value === undefined || value === null || isNaN(Number(value));
  }

  // validate fields, return array of messages
  validate(): string[] {
    const errs: string[] = [];
    const m = this.model as any;
    if (!m.code || !String(m.code).trim()) errs.push('Code is required.');
    if (!m.description || !String(m.description).trim()) errs.push('Description is required.');
    if (!m.kind || !String(m.kind).trim()) errs.push('Kind is required.');
    if (m.operationalCapacityValue === undefined || m.operationalCapacityValue === null || isNaN(Number(m.operationalCapacityValue))) errs.push('Operational capacity value is required and must be a number.');
    if (!m.operationalCapacityUnit || !String(m.operationalCapacityUnit).trim()) errs.push('Operational capacity unit is required.');
    if (!m.assignedArea || !String(m.assignedArea).trim()) errs.push('Assigned area is required.');
    if (!m.status || !String(m.status).trim()) errs.push('Status is required.');
    if (m.setupTimeMinutes === undefined || m.setupTimeMinutes === null || isNaN(Number(m.setupTimeMinutes))) errs.push('Setup time (minutes) is required and must be an integer.');
    // qualifications are optional
    return errs;
  }

  // used by template to disable create button
  get hasValidationErrors(): boolean {
    const errs = this.validate();
    return errs.length > 0;
  }

  save(): void {
    console.log('[US 3.1.4 PhysicalResource] save() called');
    this.error = null;
    this.success = null;
    this.submitted = true;

    // US 3.1.4: Basic validation
    if (!this.model.code || !this.model.description) {
      console.log('[US 3.1.4 PhysicalResource] Validation FAILED');
      this.error = 'Please fix the errors in the form';
      this.feedbackService.showError('Please correct the validation errors in the form');
      return;
    }
    console.log('[US 3.1.4 PhysicalResource] Validation PASSED');

    const dto = {
      Code: this.model.code,
      Description: this.model.description,
      Kind: this.model.kind,
      OperationalCapacityValue: this.model.operationalCapacityValue,
      OperationalCapacityUnit: this.model.operationalCapacityUnit,
      AssignedArea: this.model.assignedArea || null,
      Status: this.model.status || 'Active',
      SetupTimeMinutes: this.model.setupTimeMinutes || null,
      QualificationRequirements: (this.selectedQualificationIds && this.selectedQualificationIds.length) ? this.selectedQualificationIds : null
    };

    this.loading = true;
    if (this.isEdit && this.id !== null) {
      this.svc.update(this.id, dto).subscribe(() => {
        console.log('[US 3.1.4 PhysicalResource] Update SUCCESS');
        this.loading = false;
        this.success = 'Physical resource updated successfully.';
        this.feedbackService.showSuccess('Physical resource updated successfully!');
        setTimeout(() => {
          if (this.saved.observers && this.saved.observers.length) {
            this.saved.emit();
          } else {
            this.router.navigate(['/admin/physical-resources']);
          }
        }, 700);
      }, err => {
        console.log('[US 3.1.4 PhysicalResource] Update FAILED:', err);
        this.loading = false;
        console.error('Update physical resource failed', err);
        this.error = err?.error || err?.message || 'Update failed';
      });
    } else {
      this.svc.create(dto).subscribe(() => {
        console.log('[US 3.1.4 PhysicalResource] Create SUCCESS');
        this.loading = false;
        this.success = 'Physical resource created successfully.';
        this.feedbackService.showSuccess('Physical resource created successfully!');
        setTimeout(() => {
          if (this.saved.observers && this.saved.observers.length) {
            this.saved.emit();
          } else {
            this.router.navigate(['/admin/physical-resources']);
          }
        }, 700);
      }, err => {
        console.log('[US 3.1.4 PhysicalResource] Create FAILED:', err);
        this.loading = false;
        console.error('Create physical resource failed', err);
        this.error = err?.error || err?.message || 'Create failed';
      });
    }
  }

  // Cancel when embedded should notify parent; otherwise navigate back
  onCancel(): void {
    if (this.saved.observers && this.saved.observers.length) {
      this.saved.emit();
    } else {
      this.router.navigate(['/admin/physical-resources']);
    }
  }

  // Expose reset for embedded usage
  onReset(): void {
    this.error = null;
    this.success = null;
    this.loading = false;
    if (this.initialModel) {
      this.model = { ...this.initialModel };
      if (Array.isArray(this.initialModel.qualificationRequirements)) {
        this.selectedQualificationIds = this.initialModel.qualificationRequirements.map((x: any) => Number(x)).filter((n: number) => !isNaN(n));
      }
    } else {
      this.model = { code: '', description: '', kind: '', operationalCapacityValue: 0, operationalCapacityUnit: '', status: 'Active', setupTimeMinutes: 0 };
      this.selectedQualificationIds = [];
    }
    this.submitted = false;
    this.codeExists = false;
  }
}
