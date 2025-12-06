import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { OemService } from '../services/oem.service';
import { AuthService } from '../auth/auth.service';
import { OperationPlanResponse, PlannedOperation, ValidationWarning } from '../models/operation-plan';

@Component({
  selector: 'app-operation-plan-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './operation-plan-edit.component.html',
  styleUrls: ['./operation-plan-edit.component.css']
})
export class OperationPlanEditComponent implements OnInit {
  form: FormGroup;
  loading = false;
  saving = false;
  error: string | null = null;
  plan: OperationPlanResponse | null = null;
  warnings: ValidationWarning[] = [];
  successMessage: string | null = null;
  planId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private oemService: OemService,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      planName: ['', Validators.required],
      status: ['Draft'],
      notes: [''],
      modificationReason: ['', Validators.required],
      operations: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.planId = this.route.snapshot.paramMap.get('id');
    if (this.planId) {
      this.loadPlan(this.planId);
    } else {
      this.error = 'Invalid plan ID';
    }
  }

  loadPlan(id: string): void {
    this.loading = true;
    this.error = null;
    this.oemService.getOperationPlanById(id).subscribe({
      next: (plan) => {
        this.plan = plan;
        this.populateForm(plan);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || err.message || 'Failed to load operation plan';
        this.loading = false;
      }
    });
  }

  populateForm(plan: OperationPlanResponse): void {
    this.form.patchValue({
      planName: plan.planName,
      status: plan.status || 'Draft',
      notes: plan.notes || ''
    });

    // Populate operations
    const opsArray = this.form.get('operations') as FormArray;
    opsArray.clear();
    (plan.operations || []).forEach(op => {
      opsArray.push(this.createOperationGroup(op));
    });
  }

  createOperationGroup(op?: PlannedOperation): FormGroup {
    return this.fb.group({
      id: [op?.id || null],
      taskId: [op?.taskId || ''],
      vesselId: [op?.vesselId || ''],
      vesselName: [op?.vesselName || ''],
      dockId: [op?.dockId || ''],
      craneId: [op?.craneId || '', Validators.required],
      staffId: [op?.staffId || '', Validators.required],
      storageAreaId: [op?.storageAreaId || ''],
      startTime: [op?.startTime ? this.formatDateForInput(op.startTime) : '', Validators.required],
      endTime: [op?.endTime ? this.formatDateForInput(op.endTime) : '', Validators.required],
      operationType: [op?.operationType || ''],
      delayMinutes: [op?.delayMinutes || 0],
      numCranesUsed: [op?.numCranesUsed || 1],
      isMultiCrane: [op?.isMultiCrane || false]
    });
  }

  get operations(): FormArray {
    return this.form.get('operations') as FormArray;
  }

  addOperation(): void {
    this.operations.push(this.createOperationGroup());
  }

  removeOperation(index: number): void {
    this.operations.removeAt(index);
  }

  onSubmit(): void {
    if (this.form.invalid || !this.planId) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.error = null;
    this.warnings = [];
    this.successMessage = null;

    const author = this.authService.getUserName() || 'logistics-operator';

    const payload = {
      planName: this.form.value.planName,
      status: this.form.value.status,
      notes: this.form.value.notes,
      operations: this.form.value.operations.map((op: any) => ({
        ...op,
        id: op.id || undefined,
        startTime: op.startTime ? new Date(op.startTime).toISOString() : undefined,
        endTime: op.endTime ? new Date(op.endTime).toISOString() : undefined
      })),
      modificationReason: this.form.value.modificationReason,
      modifiedBy: author
    };

    this.oemService.updateOperationPlan(this.planId, payload).subscribe({
      next: (response) => {
        this.warnings = response.warnings || [];
        this.successMessage = response.message || 'Plan updated successfully';
        this.plan = response.plan;
        this.saving = false;

        // Clear modification reason after successful save
        this.form.patchValue({ modificationReason: '' });
        this.form.markAsPristine();
      },
      error: (err) => {
        this.error = err?.error?.message || err.message || 'Failed to update operation plan';
        if (err?.error?.errors) {
          this.error += '\n' + err.error.errors.join('\n');
        }
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/operations/plans']);
  }

  private formatDateForInput(isoString: string): string {
    try {
      const date = new Date(isoString);
      return date.toISOString().slice(0, 16);
    } catch {
      return '';
    }
  }

  getWarningClass(severity: string): string {
    return severity === 'Error' ? 'alert-error' : 'alert-warning';
  }
}

