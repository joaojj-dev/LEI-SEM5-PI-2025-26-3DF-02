import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhysicalResourceService } from './physical-resource.service';
import { ActivatedRoute, Router } from '@angular/router';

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

  constructor(
    private svc: PhysicalResourceService,
    public route: ActivatedRoute,
    public router: Router
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.load(Number(id));
    }
  }

  load(id: number): void {
    this.loading = true;
    this.svc.get(id).subscribe({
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
    this.error = null;
    this.success = null;
    this.loading = true;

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

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.svc.update(this.model.code, dto).subscribe({
        next: () => {
          this.success = 'Updated successfully';
          this.loading = false;
          setTimeout(() => this.router.navigate(['/admin/physical-resources']), 500);
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Update failed';
          console.error('[PhysicalResourceForm] Update error', err);
        }
      });
    } else {
      this.svc.create(dto).subscribe({
        next: () => {
          this.success = 'Created successfully';
          this.loading = false;
          setTimeout(() => this.router.navigate(['/admin/physical-resources']), 500);
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Create failed';
          console.error('[PhysicalResourceForm] Create error', err);
        }
      });
    }
  }
}

