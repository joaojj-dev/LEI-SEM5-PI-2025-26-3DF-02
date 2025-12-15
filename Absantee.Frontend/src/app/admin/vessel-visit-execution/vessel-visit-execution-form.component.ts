import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { VesselVisitExecutionService } from './vessel-visit-execution.service';
import { VesselVisitExecution, CreateVesselVisitExecutionRequest } from './vessel-visit-execution.model';
import { VesselVisitNotificationService, VesselVisitNotification } from '../vessel-visit-notification/vessel-visit-notification.service';

@Component({
  selector: 'app-vessel-visit-execution-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './vessel-visit-execution-form.component.html',
  styleUrls: ['./vessel-visit-execution-form.component.css']
})
export class VesselVisitExecutionFormComponent implements OnInit {
  vveForm: FormGroup;
  isEditMode = false;
  isViewMode = false;
  vveId: string | null = null;
  loading = false;
  error: string | null = null;
  successMessage: string | null = null;

  @Input() inline = false;
  @Output() submitted = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  // Available VVNs for selection
  availableVVNs: VesselVisitNotification[] = [];
  selectedVVN: VesselVisitNotification | null = null;
  selectedVvnId: number | null = null;
  allowArrivalOverride = false;
  arrivalDelayChecked = false;
  executedOperations: any[] = [];
  showOperationsSection = true;


  constructor(
    private fb: FormBuilder,
    private vveService: VesselVisitExecutionService,
    private vvnService: VesselVisitNotificationService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.vveForm = this.fb.group({
      vvnId: [null],
      vesselId: [{value: '', disabled: true}, Validators.required],
      vesselName: [{value: '', disabled: true}, Validators.required],
      actualArrival: [{value: '', disabled: true}, Validators.required],
      actualBerthTime: [''],
      actualUnberthTime: [''],
      actualPortDeparture: [''],
      actualDeparture: [{value: '', disabled: true}],
      berth: [{value: '', disabled: true}, Validators.required],
      craneIds: [''],
      staffIds: [''],
      operationPlanId: [''],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.vveId = params['id'];
      const secondSegment = this.route.snapshot.url[1]?.path;
      this.isEditMode = secondSegment === 'edit';
      this.isViewMode = secondSegment === 'view';

      if (this.isViewMode || this.isEditMode) {
        this.loadVVE();
      }

      if (this.isViewMode) {
        this.vveForm.disable();
      } else if (this.isEditMode) {
        // In edit mode, arrival override checkbox starts enabled
        this.allowArrivalOverride = true;
        this.arrivalDelayChecked = true;
      }
    });

    // Only load VVNs for create mode (no id in route)
    this.route.queryParams.subscribe(params => {
      if (!this.vveId && params['vvnId']) {
        const vvnId = parseInt(params['vvnId']);
        this.selectedVvnId = vvnId;
        this.vveForm.patchValue({ vvnId: vvnId });
        this.onVVNSelected(vvnId);
      }
    });

    if (!this.vveId) {
      this.loadAvailableVVNs();
    }
  }

  loadAvailableVVNs(): void {
    // Load VVNs and filter by allowed statuses + remove those already with a VVE
    const allowedStatuses = new Set(['approved', 'accepted', 'inprogress', 'in progress']);
    this.vvnService.getAll().subscribe({
      next: (notifications) => {
        const filtered = notifications.filter(vvn =>
          allowedStatuses.has((vvn.status || '').trim().toLowerCase())
        );
        this.vveService.getAll().subscribe({
          next: (vves) => {
            const usedVvnIds = new Set(vves.map(vve => vve.vvnId).filter(id => id !== null && id !== undefined));
            this.availableVVNs = filtered.filter(vvn => !usedVvnIds.has(vvn.id));
          },
          error: (err) => {
            console.error('Error loading VVEs:', err);
            this.availableVVNs = filtered;
          }
        });
      },
      error: (err) => {
        console.error('Error loading VVNs:', err);
      }
    });
  }

  loadVVE(): void {
    if (!this.vveId) return;

    this.loading = true;
    this.vveService.getById(this.vveId).subscribe({
      next: (vve) => {
        this.vveForm.patchValue({
          vvnId: vve.vvnId,
          vesselId: vve.vesselId,
          vesselName: vve.vesselName,
          actualArrival: this.formatDateTimeLocal(vve.actualArrival),
          actualBerthTime: vve.actualBerthTime ? this.formatDateTimeLocal(vve.actualBerthTime) : '',
          actualUnberthTime: vve.actualUnberthTime ? this.formatDateTimeLocal(vve.actualUnberthTime) : '',
          actualPortDeparture: vve.actualPortDeparture ? this.formatDateTimeLocal(vve.actualPortDeparture) : '',
          actualDeparture: vve.actualDeparture ? this.formatDateTimeLocal(vve.actualDeparture) : '',
          berth: vve.berth,
          craneIds: vve.craneIds,
          staffIds: vve.staffIds,
          notes: vve.notes
        });

        if (vve.vvnId) {
          this.selectedVvnId = vve.vvnId;
          this.loadVVNDetails(vve.vvnId);
        }
        this.allowArrivalOverride = true;
        this.arrivalDelayChecked = true;

        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load VVE details.';
        console.error('Error loading VVE:', err);
        this.loading = false;
      }
    });
  }

  loadVVNDetails(vvnId: number): void {
    this.vvnService.getById(vvnId).subscribe({
      next: (vvn) => {
        this.selectedVVN = vvn;
        this.loadPlannedOperations(vvn.id);
      },
      error: (err) => {
        console.error('Error loading VVN details:', err);
      }
    });
  }


  onVVNSelected(vvnId: number | null): void {
    if (!vvnId) {
      this.selectedVVN = null;
      this.selectedVvnId = null;
      this.allowArrivalOverride = false;
      this.arrivalDelayChecked = false;

      // Clear all form fields when no VVN is selected
      this.vveForm.patchValue({
        vvnId: null,
        vesselId: '',
      vesselName: '',
      berth: '',
      actualArrival: '',
      actualBerthTime: '',
      actualUnberthTime: '',
      actualPortDeparture: '',
      actualDeparture: '',
      craneIds: '',
      staffIds: '',
      notes: ''
    });

      // Keep fields disabled
      this.vveForm.get('actualArrival')?.disable();

      return;
    }

    this.loading = true;
    this.error = null;

    this.vvnService.getById(vvnId).subscribe({
      next: (vvn) => {
        this.selectedVVN = vvn;

      console.log('VVN loaded for auto-fill:', vvn);

        // Pre-fill form with VVN data - use estimated arrival as base for actual arrival
        this.vveForm.patchValue({
          vvnId: vvnId,
          vesselId: vvn.vesselId?.toString() || '',
          vesselName: vvn.vesselName || `Vessel ${vvn.vesselId}`,
          berth: vvn.preferredDockId ? `DOCK-${vvn.preferredDockId}` : '',
          actualArrival: this.formatDateTimeLocal(vvn.estimatedArrival),
          actualDeparture: vvn.estimatedDeparture ? this.formatDateTimeLocal(vvn.estimatedDeparture) : ''
        });

        this.allowArrivalOverride = false;
        this.arrivalDelayChecked = false;

        // Keep actualArrival disabled until checkbox is checked
        this.vveForm.get('actualArrival')?.disable();

        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading VVN details:', err);
        this.error = `Failed to load VVN-${vvnId} details. Please try another VVN or create manually.`;
        this.selectedVVN = null;
        this.selectedVvnId = null;
        this.allowArrivalOverride = false;
        this.arrivalDelayChecked = false;
        this.executedOperations = [];
        this.loading = false;
      }
    });
  }

  private loadPlannedOperations(vvnId: number): void {
    this.vveService.getPlannedOperationsFromVVN(vvnId).subscribe({
      next: (operations) => {
        this.executedOperations = operations.map(op => ({
          ...op,
          status: op.status || 'planned',
          actualStartTime: '',
          actualEndTime: '',
          craneId: '',
          staffId: '',
          storageAreaId: '',
          resourcesUsed: '',
          delayMinutes: 0,
          notes: ''
        }));
      },
      error: (err) => console.error('Error loading planned operations:', err)
    });
  }

  onArrivalDelayToggle(checked: boolean): void {
    this.arrivalDelayChecked = checked;
    this.allowArrivalOverride = checked;

    const actualArrivalControl = this.vveForm.get('actualArrival');

    if (checked) {
      // Enable the field when checkbox is checked
      actualArrivalControl?.enable();
    } else {
      // Disable and reset to VVN estimated arrival when unchecked
      if (this.selectedVVN) {
        this.vveForm.patchValue({
          actualArrival: this.formatDateTimeLocal(this.selectedVVN.estimatedArrival)
        });
      }
      actualArrivalControl?.disable();
    }
  }

  onSubmit(): void {
    if (this.vveForm.invalid) {
      Object.keys(this.vveForm.controls).forEach(key => {
        this.vveForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    this.error = null;
    this.successMessage = null;

    const formValue = this.vveForm.getRawValue();
    const vvnIdValue = formValue.vvnId ?? this.selectedVvnId ?? undefined;
    const baseRequest = {
      vvnId: vvnIdValue,
      vesselId: formValue.vesselId,
      vesselName: formValue.vesselName,
      plannedArrival: this.selectedVVN ? new Date(this.selectedVVN.estimatedArrival).toISOString() : undefined,
      plannedDeparture: this.selectedVVN?.estimatedDeparture ? new Date(this.selectedVVN.estimatedDeparture).toISOString() : undefined,
      actualArrival: new Date(formValue.actualArrival).toISOString(),
      actualBerthTime: formValue.actualBerthTime ? new Date(formValue.actualBerthTime).toISOString() : undefined,
      actualUnberthTime: formValue.actualUnberthTime ? new Date(formValue.actualUnberthTime).toISOString() : undefined,
      actualPortDeparture: formValue.actualPortDeparture ? new Date(formValue.actualPortDeparture).toISOString() : undefined,
      actualDeparture: formValue.actualDeparture ? new Date(formValue.actualDeparture).toISOString() : undefined,
      berth: formValue.berth,
      craneIds: formValue.craneIds || undefined,
      staffIds: formValue.staffIds || undefined,
      notes: formValue.notes || undefined
    };

    const requestExecutedOps = this.isEditMode && this.executedOperations && this.executedOperations.length > 0
      ? this.executedOperations.map(op => ({
          id: op.id,
          plannedOperationId: op.plannedOperationId,
          operationType: op.operationType,
          containerId: op.containerId,
          containerType: op.containerType,
          weightKg: op.weightKg,
          bay: op.bay,
          row: op.row,
          tier: op.tier,
          plannedStartTime: op.plannedStartTime,
          plannedEndTime: op.plannedEndTime,
          actualStartTime: op.actualStartTime || null,
          actualEndTime: op.actualEndTime || null,
          status: op.status,
          craneId: op.craneId,
          staffId: op.staffId,
          storageAreaId: op.storageAreaId,
          resourcesUsed: op.resourcesUsed,
          delayMinutes: op.delayMinutes,
          notes: op.notes
        }))
      : undefined;

    if (this.isEditMode && this.vveId) {
      const updateRequest: Partial<VesselVisitExecution> = {
        ...baseRequest,
        executedOperations: requestExecutedOps
      };
      this.vveService.update(this.vveId, updateRequest).subscribe({
        next: () => {
          this.successMessage = 'VVE updated successfully!';
          setTimeout(() => {
            this.router.navigate(['/admin/vessel-visit-execution']);
          }, 1500);
        },
        error: (err) => {
          this.error = 'Failed to update VVE. Please try again.';
          console.error('Error updating VVE:', err);
          this.loading = false;
        }
      });
    } else {
      if (vvnIdValue === undefined) {
        this.error = 'VVN is required to create a VVE.';
        this.loading = false;
        return;
      }
      const createRequest: CreateVesselVisitExecutionRequest = {
        ...(baseRequest as CreateVesselVisitExecutionRequest)
      };
      this.vveService.create(createRequest).subscribe({
        next: () => {
          if (this.inline) {
            this.submitted.emit();
            this.resetInlineForm();
          } else {
            this.successMessage = 'VVE created successfully!';
            setTimeout(() => this.router.navigate(['/admin/vessel-visit-execution']), 1500);
          }
        },
        error: (err) => {
          console.error('Error creating VVE:', err);

          // Check if error is about VVN already in use
          if (err?.error?.errors?.VvnId) {
            this.error = err.error.errors.VvnId[0] || 'This VVN is already associated with another VVE.';
          } else if (err?.error?.title) {
            this.error = err.error.title;
          } else {
            this.error = 'Failed to create VVE. Please try again.';
          }

          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    if (this.inline) {
      this.cancelled.emit();
      this.resetInlineForm();
    } else {
      this.router.navigate(['/admin/vessel-visit-execution']);
    }
  }

  private resetInlineForm(): void {
    this.vveForm.reset();
    this.selectedVVN = null;
    this.selectedVvnId = null;
    this.allowArrivalOverride = false;
    this.arrivalDelayChecked = false;
    this.executedOperations = [];
  }

  toggleOperationsSection(): void {
    this.showOperationsSection = !this.showOperationsSection;
  }

  getOperationsByStatus(status: string): any[] {
    return this.executedOperations.filter(op => (op.status || '').toLowerCase() === status);
  }

  updateOperationStatus(operation: any, status: string): void {
    operation.status = status;
    if (status === 'started' && !operation.actualStartTime) {
      operation.actualStartTime = this.formatDateTimeLocal(new Date().toISOString());
    } else if (status === 'completed' && !operation.actualEndTime) {
      operation.actualEndTime = this.formatDateTimeLocal(new Date().toISOString());
    }
  }

  formatDateTimeLocal(dateString: string): string {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  getFormTitle(): string {
    if (this.isViewMode) return 'View Vessel Visit Execution';
    if (this.isEditMode) return 'Edit Vessel Visit Execution';
    return 'Create Vessel Visit Execution';
  }
}
