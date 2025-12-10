import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VesselVisitExecutionService } from './vessel-visit-execution.service';
import { VesselVisitNotificationService } from '../vessel-visit-notification/vessel-visit-notification.service';
import { ExecutedOperation } from './vessel-visit-execution.model';

interface VesselVisitExecution {
  id: string;
  vveId: string;
  vvnId: number;
  vesselId: string;
  vesselName: string;
  actualArrival: string;
  actualDeparture: string | null;
  berth: string;
  berthTime?: string | null;
  craneIds: string | null;
  staffIds: string | null;
  status: string;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  lastModifiedAt?: string | null;
  executedOperations?: ExecutedOperation[];
}

interface VesselVisitNotification {
  id: number;
  vvnId: string;
  vesselId: string;
  vesselName: string;
  expectedArrival: string;
  expectedDeparture: string;
  estimatedDuration: number;
  requestedDock: string;
  cargoType: string;
  status: string;
}

@Component({
  selector: 'app-vessel-visit-execution-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vessel-visit-execution-edit.component.html',
  styleUrls: ['./vessel-visit-execution-edit.component.css']
})
export class VesselVisitExecutionEditComponent implements OnInit {
  vveId: string | null = null;
  loading = false;
  saving = false;
  error: string | null = null;
  successMessage: string | null = null;

  // Form data
  vve: VesselVisitExecution | null = null;
  vvn: VesselVisitNotification | null = null;

  // Form fields
  actualArrival: string = '';
  actualDeparture: string = '';
  berth: string = '';
  berthTimeDays: number = 0;
  berthTimeHours: string = '';
  craneIds: string = '';
  staffIds: string = '';
  notes: string = '';

  // Checkboxes for enabling edit
  enableArrivalEdit = false;
  enableDepartureEdit = false;
  enableBerthEdit = false;

  // Original values for comparison
  originalBerth: string = '';
  plannedDock: string = '';
  berthChanged = false;

  // US 4.1.9: Operations management
  plannedOperations: any[] = [];
  executedOperations: any[] = [];
  showOperationsSection = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vveService: VesselVisitExecutionService,
    private vvnService: VesselVisitNotificationService
  ) {}

  ngOnInit(): void {
    this.vveId = this.route.snapshot.paramMap.get('id');
    if (this.vveId) {
      this.loadVesselVisitExecution();
    }
  }

  loadVesselVisitExecution(): void {
    if (!this.vveId) {
      console.error('No VVE ID provided');
      return;
    }

    console.log('Loading VVE with ID:', this.vveId);
    this.loading = true;
    this.error = null;

    this.vveService.getById(this.vveId).subscribe({
      next: (data: any) => {
        console.log('VVE loaded successfully:', data);
        this.vve = data;
        this.populateForm();
        this.loadVvnData();
      },
      error: (err) => {
        console.error('Error loading VVE:', err);
        this.error = 'Failed to load Vessel Visit Execution. Please try again.';
        this.loading = false;
      }
    });
  }

  loadVvnData(): void {
    if (!this.vve) return;

    this.vvnService.getById(this.vve.vvnId).subscribe({
      next: (data: any) => {
        this.vvn = data;
        this.plannedDock = data.requestedDock || '';
        this.loadPlannedOperations();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading VVN:', err);
        this.loading = false;
      }
    });
  }

  // US 4.1.9: Load planned operations from VVN cargo manifest
  loadPlannedOperations(): void {
    if (!this.vve) return;

    this.vveService.getPlannedOperationsFromVVN(this.vve.vvnId).subscribe({
      next: (operations: any[]) => {
        console.log('Planned operations loaded:', operations);
        this.plannedOperations = operations;

        // Initialize executed operations from existing data or from planned operations
        if (this.vve?.executedOperations && this.vve.executedOperations.length > 0) {
          // Format existing operations for datetime-local inputs
          this.executedOperations = this.vve.executedOperations.map(op => ({
            ...op,
            actualStartTime: op.actualStartTime ? this.formatDateTimeLocal(op.actualStartTime) : '',
            actualEndTime: op.actualEndTime ? this.formatDateTimeLocal(op.actualEndTime) : ''
          }));
        } else {
          // Initialize with planned operations
          this.executedOperations = operations.map(op => ({
            ...op,
            actualStartTime: '',
            actualEndTime: '',
            craneId: '',
            staffId: '',
            storageAreaId: '',
            resourcesUsed: '',
            delayMinutes: 0,
            notes: ''
          }));
        }
      },
      error: (err) => {
        console.error('Error loading planned operations:', err);
      }
    });
  }

  populateForm(): void {
    if (!this.vve) {
      console.error('VVE is null, cannot populate form');
      return;
    }

    console.log('Populating form with VVE data:', this.vve);

    // Populate arrival time
    this.actualArrival = this.formatDateTimeLocal(this.vve.actualArrival);
    console.log('Actual Arrival formatted:', this.actualArrival);

    // Populate departure time
    this.actualDeparture = this.vve.actualDeparture ? this.formatDateTimeLocal(this.vve.actualDeparture) : '';
    console.log('Actual Departure formatted:', this.actualDeparture);

    // Populate berth (remove DOCK- prefix if present)
    this.berth = this.stripDockPrefix(this.vve.berth || '');
    console.log('Berth:', this.berth);

    // Parse berth time if exists (calculate days and time separately)
    if (this.vve.berthTime) {
      const berthDate = new Date(this.vve.berthTime);
      const arrivalDate = new Date(this.vve.actualArrival);
      const diffMs = berthDate.getTime() - arrivalDate.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      this.berthTimeDays = Math.max(0, diffDays);
      this.berthTimeHours = this.formatTimeOnly(this.vve.berthTime);
      console.log('Berth Time - Days:', this.berthTimeDays, 'Hours:', this.berthTimeHours);
    } else {
      this.berthTimeDays = 0;
      this.berthTimeHours = '';
    }

    this.craneIds = this.vve.craneIds || '';
    this.staffIds = this.vve.staffIds || '';
    this.notes = this.vve.notes || '';

    this.originalBerth = this.berth;

    console.log('Form populated successfully');
  }

  formatDateTimeLocal(date: string): string {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  formatTimeOnly(date: string): string {
    if (!date) return '';
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  onBerthChange(): void {
    if (!this.enableBerthEdit) return;

    const currentBerth = this.berth.trim();
    this.berthChanged = currentBerth !== this.originalBerth;
  }

  // US 4.1.9: Toggle operations section
  toggleOperationsSection(): void {
    this.showOperationsSection = !this.showOperationsSection;
  }

  // US 4.1.9: Update operation status
  updateOperationStatus(operation: any, status: string): void {
    operation.status = status;

    // Auto-set timestamps based on status
    const now = new Date().toISOString();
    if (status === 'started' && !operation.actualStartTime) {
      operation.actualStartTime = now;
    } else if (status === 'completed' && !operation.actualEndTime) {
      operation.actualEndTime = now;
      if (!operation.actualStartTime) {
        operation.actualStartTime = now;
      }
    }

    // Calculate delay if completed
    if (status === 'completed' && operation.plannedEndTime && operation.actualEndTime) {
      const planned = new Date(operation.plannedEndTime).getTime();
      const actual = new Date(operation.actualEndTime).getTime();
      const delayMs = actual - planned;
      operation.delayMinutes = Math.max(0, Math.floor(delayMs / (1000 * 60)));
    }
  }

  // US 4.1.9: Get operations by status
  getOperationsByStatus(status: string): any[] {
    return this.executedOperations.filter(op => op.status === status);
  }

  // US 4.1.9: Get status badge class
  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'planned': return 'badge-planned';
      case 'started': return 'badge-started';
      case 'completed': return 'badge-completed';
      case 'delayed': return 'badge-delayed';
      default: return '';
    }
  }

  onSubmit(): void {
    if (!this.vve || !this.vveId) return;

    // Validation
    if (this.enableArrivalEdit && !this.actualArrival) {
      this.error = 'Actual Arrival is required.';
      return;
    }

    if (this.enableBerthEdit && !this.berth) {
      this.error = 'Berth is required.';
      return;
    }

    this.saving = true;
    this.error = null;

    const updateData: any = {};

    if (this.enableArrivalEdit) {
      updateData.actualArrival = new Date(this.actualArrival).toISOString();
    }

    if (this.enableDepartureEdit && this.actualDeparture) {
      updateData.actualDeparture = new Date(this.actualDeparture).toISOString();
    }

    if (this.enableBerthEdit) {
      // Add DOCK- prefix back if not present
      const berthValue = this.berth.trim();
      updateData.berth = berthValue.toUpperCase().startsWith('DOCK-') ? berthValue : `DOCK-${berthValue}`;
    }

    // Calculate berth time from days + hours
    if (this.berthTimeDays >= 0 && this.berthTimeHours) {
      const arrivalDate = new Date(this.actualArrival);
      const [hours, minutes] = this.berthTimeHours.split(':').map(Number);
      arrivalDate.setDate(arrivalDate.getDate() + this.berthTimeDays);
      arrivalDate.setHours(hours, minutes, 0, 0);
      updateData.berthTime = arrivalDate.toISOString();
    }

    if (this.craneIds) {
      updateData.craneIds = this.craneIds.trim();
    }

    if (this.staffIds) {
      updateData.staffIds = this.staffIds.trim();
    }

    updateData.notes = this.notes;

    // US 4.1.9: Include executed operations
    if (this.executedOperations && this.executedOperations.length > 0) {
      updateData.executedOperations = this.executedOperations.map(op => ({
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
      }));
    }

    this.vveService.update(this.vveId, updateData).subscribe({
      next: () => {
        this.successMessage = 'Vessel Visit Execution updated successfully!';
        setTimeout(() => {
          this.router.navigate(['/dashboard/vessel-visit-executions']);
        }, 1500);
      },
      error: (err) => {
        console.error('Error updating VVE:', err);
        this.error = 'Failed to update Vessel Visit Execution. Please try again.';
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/dashboard/vessel-visit-executions']);
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
  }

  stripDockPrefix(value: string): string {
    if (!value) return '';
    // Remove "DOCK-" or "Dock " prefix
    if (value.toUpperCase().startsWith('DOCK-')) {
      return value.substring(5);
    }
    if (value.startsWith('Dock ')) {
      return value.substring(5);
    }
    return value;
  }
}

