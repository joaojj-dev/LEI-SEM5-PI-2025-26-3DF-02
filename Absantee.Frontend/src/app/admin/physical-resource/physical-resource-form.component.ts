import { Component } from '@angular/core';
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
  model: any = {
    code: '',
    description: '',
    kind: '',
    operationalCapacityValue: 0,
    operationalCapacityUnit: ''
  };
  loading = false;
  error: string | null = null;
  success: string | null = null;
  isEdit = false;
  id: string | null = null;
  submitted = false;

  constructor(
    private svc: PhysicalResourceService,
    public route: ActivatedRoute,
    public router: Router,
    private feedbackService: FeedbackService
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.id = id;
      this.load(this.id);
    }
  }

  load(id: string): void {
    this.loading = true;
    this.svc.get(Number(id)).subscribe({ // get() expects number, convert here
      next: (res) => {
        this.model = res;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Failed to load physical resource';
        console.error('[PhysicalResourceForm] Load error', err);
      }
    });
  }

  onSubmit(): void {
    this.save();
  }

  save(): void {
    console.log('[US 3.1.4 PhysicalResource] save() called');
    this.error = null;
    this.success = null;
    this.submitted = true;

    // US 3.1.4: Basic validation
    if (!this.model.code || !this.model.description) {
      console.log('[US 3.1.4 PhysicalResource] Validation FAILED');
      console.log('[DEBUG] code:', this.model.code);
      console.log('[DEBUG] description:', this.model.description);
      this.error = 'Please fix the errors in the form';
      // US 3.1.4: Show validation error feedback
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
      QualificationRequirements: this.model.qualificationRequirements || []
    };

    this.loading = true;
    if (this.isEdit && this.id !== null) {
      this.svc.update(this.id, dto).subscribe(() => {
        console.log('[US 3.1.4 PhysicalResource] Update SUCCESS');
        this.loading = false;
        this.success = 'Physical resource updated successfully.';
        // US 3.1.4: Show success feedback
        console.log('[US 3.1.4 PhysicalResource] Calling showSuccess...');
        this.feedbackService.showSuccess('Physical resource updated successfully!');
        setTimeout(() => this.router.navigate(['/admin/physical-resources']), 1500);
      }, err => {
        console.log('[US 3.1.4 PhysicalResource] Update FAILED:', err);
        this.loading = false;
        console.error('Update physical resource failed', err);
        this.error = err?.error || err?.message || 'Update failed';
        // US 3.1.4: Error is already shown by ErrorInterceptor, but we keep the inline message too
      });
    } else {
      this.svc.create(dto).subscribe(() => {
        console.log('[US 3.1.4 PhysicalResource] Create SUCCESS');
        this.loading = false;
        this.success = 'Physical resource created successfully.';
        // US 3.1.4: Show success feedback
        console.log('[US 3.1.4 PhysicalResource] Calling showSuccess...');
        this.feedbackService.showSuccess('Physical resource created successfully!');
        setTimeout(() => this.router.navigate(['/admin/physical-resources']), 1500);
      }, err => {
        console.log('[US 3.1.4 PhysicalResource] Create FAILED:', err);
        this.loading = false;
        console.error('Create physical resource failed', err);
        this.error = err?.error || err?.message || 'Create failed';
        // US 3.1.4: Error is already shown by ErrorInterceptor, but we keep the inline message too
      });
    }
  }
}
