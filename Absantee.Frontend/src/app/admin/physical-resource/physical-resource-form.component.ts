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
    this.error = null;
    this.success = null;

    // US 3.1.4: Basic validation
    if (!this.model.code || !this.model.kind) {
      // Redirect to list page with validation errors
      this.router.navigate(['/admin/physical-resources'], {
        state: {
          validationErrors: 'Please fill in all required fields: Code and Kind are required'
        }
      });
      return;
    }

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
        this.loading = false;
        this.success = 'Physical resource updated successfully';
        // US 3.1.4: Show success feedback
        this.feedbackService.showSuccess('Physical resource updated successfully!');
        setTimeout(() => this.router.navigate(['/admin/physical-resources']), 1500);
      }, err => {
        this.loading = false;
        this.error = err?.error || err?.message || 'Update failed';
      });
    } else {
      this.svc.create(dto).subscribe(() => {
        this.loading = false;
        this.success = 'Physical resource created successfully';
        // US 3.1.4: Show success feedback
        this.feedbackService.showSuccess('Physical resource created successfully!');
        setTimeout(() => this.router.navigate(['/admin/physical-resources']), 1500);
      }, err => {
        this.loading = false;
        this.error = err?.error || err?.message || 'Create failed';
      });
    }
  }
}
