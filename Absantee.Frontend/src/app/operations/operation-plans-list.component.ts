import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OperationPlanResponse, PlannedOperation } from '../models/operation-plan';
import { OemService, VvnWithoutPlan } from '../services/oem.service';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { DockDto, DockService } from '../admin/dock/dock.service';
import { catchError, forkJoin, of } from 'rxjs';

interface PlanRow {
  id: string;
  planName: string;
  targetDate: string;
  targetDateValue?: Date;
  start?: Date;
  end?: Date;
  vessels: string;
  docks: string;
  cranes: string;
  staff: string;
  delayMinutes: number;
  status?: string;
  algorithm?: string;
  createdBy?: string;
  createdAt?: Date;
  planDate?: Date;
  resourcesCount: number;
}

interface MissingPlanGroup {
  date: string;
  vvns: VvnWithoutPlan[];
}

type SortField =
  | 'planDate'
  | 'targetDate'
  | 'start'
  | 'end'
  | 'vessels'
  | 'docks'
  | 'resourcesCount'
  | 'delayMinutes'
  | 'createdBy'
  | 'algorithm'
  | 'createdAt';
type SortDir = 'asc' | 'desc';

@Component({
  selector: 'app-operation-plans-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './operation-plans-list.component.html',
  styleUrls: ['./operation-plans-list.component.css']
})
export class OperationPlansListComponent implements OnInit {
  form: FormGroup;
  regenerateForm: FormGroup;
  loading = false;
  error: string | null = null;
  deletingId: string | null = null;
  rows: PlanRow[] = [];
  allRows: PlanRow[] = [];
  plans: OperationPlanResponse[] = [];
  sortField: SortField = 'start';
  sortDir: SortDir = 'asc';
  dockMap = new Map<string, string>();
  vesselFilter = '';
  dockFilter = '';
  resourceFilter = '';
  createdByFilter = '';
  algorithmFilter = '';

  // Missing Plans tab
  activeTab: 'plans' | 'missing' = 'plans';
  missingVvns: VvnWithoutPlan[] = [];
  groupedMissingVvns: MissingPlanGroup[] = [];

  // Regenerate modal
  showRegenerateModal = false;
  selectedDateForRegeneration: string | null = null;
  regenerating = false;
  regenerateSuccess = false;
  regenerateError: string | null = null;
  regenerateMessage = '';

  constructor(
    private fb: FormBuilder,
    private oemService: OemService,
    private authService: AuthService,
    private dockService: DockService
  ) {
    this.form = this.fb.group({
      from: [''],
      to: ['']
    });

    this.regenerateForm = this.fb.group({
      algorithm: ['auto', Validators.required],
      populationSize: [40],
      generations: [80],
      mutationRate: [0.1],
      crossoverRate: [0.8]
    });

    // Toggle validators for genetic algorithm
    this.regenerateForm.get('algorithm')?.valueChanges.subscribe((algo: any) => {
      const fields = ['populationSize', 'generations', 'mutationRate', 'crossoverRate'];
      fields.forEach(f => {
        const control = this.regenerateForm.get(f);
        if (!control) return;
        if (algo === 'genetic') {
          if (f === 'populationSize' || f === 'generations') {
            control.setValidators([Validators.required, Validators.min(1)]);
          } else {
            control.setValidators([Validators.required, Validators.min(0), Validators.max(1)]);
          }
        } else {
          control.clearValidators();
        }
        control.updateValueAndValidity({ emitEvent: false });
      });
    });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;
    const { from, to } = this.form.getRawValue();
    forkJoin({
      plans: this.oemService.getOperationPlans({
        from: from ? new Date(from).toISOString() : undefined,
        to: to ? new Date(to).toISOString() : undefined
      }),
      docks: this.dockService.getAll().pipe(catchError(() => of([] as DockDto[])))
    }).subscribe({
      next: ({ plans, docks }) => {
        this.dockMap = this.buildDockMap(docks || []);
        this.plans = plans || [];
        this.allRows = this.toRows(this.plans);
        this.applyFiltersAndSort();
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err?.error?.message || err.message || 'Failed to load operation plans';
        this.loading = false;
      }
    });
  }

  private toRows(plans: OperationPlanResponse[]): PlanRow[] {
    return plans.map(p => {
      const ops = p.operations || [];
      const start = this.getDateBoundary(ops, 'start');
      const end = this.getDateBoundary(ops, 'end');
      const targetDateValue = this.parseDate(p.targetDate);
      const createdAt = this.parseDate(p.createdAt);
      const planDate = this.parseDate(p.createdAt) || this.parseDate(p.generatedAt) || this.parseDate(p.targetDate);
      const craneIds = ops.map(o => o.craneId).filter(Boolean).map(id => id!.toString());
      const staffIds = ops.map(o => o.staffId).filter(Boolean).map(id => id!.toString());
      const cranes = this.joinDistinct(craneIds, true);
      const staff = this.joinDistinct(staffIds, true);
      const dockNames = this.joinDistinct(
        ops.map(o => this.getDockName(o.dockId)).filter(Boolean),
        true
      );
      const uniqueCranes = new Set(craneIds.map(c => c.toString()));
      const uniqueStaff = new Set(staffIds.map(s => s.toString()));
      return {
        id: p.id,
        planName: p.planName,
        targetDate: p.targetDate,
        targetDateValue,
        start,
        end,
        vessels: this.joinDistinct(ops.map(o => o.vesselName || o.vesselId).filter(Boolean)),
        docks: dockNames,
        cranes,
        staff,
        delayMinutes: ops.reduce((acc, o) => acc + (o.delayMinutes || 0), 0),
        status: p.status,
        algorithm: p.algorithmUsed || p.strategyUsed,
        createdBy: p.createdBy,
        createdAt,
        planDate,
        resourcesCount: uniqueCranes.size + uniqueStaff.size
      };
    });
  }

  private parseDate(value?: string): Date | undefined {
    if (!value) return undefined;
    const d = new Date(value);
    return isNaN(d.getTime()) ? undefined : d;
  }

  private getDateBoundary(ops: PlannedOperation[], kind: 'start' | 'end'): Date | undefined {
    const dates = ops
      .map(op => (kind === 'start' ? op.startTime : op.endTime))
      .filter(Boolean)
      .map(d => new Date(d!))
      .filter(d => !isNaN(d.getTime()));
    if (!dates.length) return undefined;
    return kind === 'start' ? new Date(Math.min(...dates.map(d => d.getTime()))) : new Date(Math.max(...dates.map(d => d.getTime())));
  }

  private joinDistinct(values: (string | undefined)[], sort = false): string {
    const set = new Set(values.filter(Boolean) as string[]);
    const arr = Array.from(set);
    if (sort) arr.sort((a, b) => a.toString().localeCompare(b.toString()));
    return arr.join(', ');
  }

  setSort(field: SortField): void {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = 'asc';
    }
    this.applyFiltersAndSort();
  }

  private applyFiltersAndSort(): void {
    const dockTerm = this.dockFilter.trim().toLowerCase();
    const resourceTerm = this.resourceFilter.trim().toLowerCase();
    const createdByTerm = this.createdByFilter.trim().toLowerCase();
    const algorithmTerm = this.algorithmFilter.trim().toLowerCase();
    const vesselTerm = this.vesselFilter.trim().toLowerCase();

    const filtered = this.allRows.filter(row => {
      const matchesVessel = vesselTerm ? row.vessels.toLowerCase().includes(vesselTerm) : true;
      const matchesDock = dockTerm ? row.docks.toLowerCase().includes(dockTerm) : true;
      const matchesResource = resourceTerm
        ? row.cranes.toLowerCase().includes(resourceTerm) || row.staff.toLowerCase().includes(resourceTerm)
        : true;
      const matchesCreatedBy = createdByTerm ? (row.createdBy || '').toLowerCase().includes(createdByTerm) : true;
      const matchesAlgorithm = algorithmTerm ? (row.algorithm || '').toLowerCase().includes(algorithmTerm) : true;
      return matchesVessel && matchesDock && matchesResource && matchesCreatedBy && matchesAlgorithm;
    });

    this.rows = this.sortRows(filtered);
  }

  private sortRows(rows: PlanRow[]): PlanRow[] {
    const factor = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = this.sortValue(a, this.sortField);
      const vb = this.sortValue(b, this.sortField);
      if (va === vb) return 0;
      return va > vb ? factor : -factor;
    });
  }

  private sortValue(row: PlanRow, field: SortField): string | number {
    switch (field) {
      case 'planDate':
        return row.planDate ? row.planDate.getTime() : 0;
      case 'targetDate':
        return row.targetDateValue ? row.targetDateValue.getTime() : 0;
      case 'docks':
        return row.docks.toLowerCase();
      case 'resourcesCount':
        return row.resourcesCount;
      case 'vessels':
        return row.vessels.toLowerCase();
      case 'end':
        return row.end ? row.end.getTime() : 0;
      case 'delayMinutes':
        return row.delayMinutes;
      case 'createdBy':
        return (row.createdBy || '').toLowerCase();
      case 'algorithm':
        return (row.algorithm || '').toLowerCase();
      case 'createdAt':
        return row.createdAt ? row.createdAt.getTime() : 0;
      case 'start':
      default:
        return row.start ? row.start.getTime() : 0;
    }
  }

  onFiltersChanged(): void {
    this.applyFiltersAndSort();
  }

  getSortIcon(field: SortField): string {
    if (this.sortField !== field) return '';
    return this.sortDir === 'asc' ? '▲' : '▼';
  }

  deletePlan(row: PlanRow): void {
    const label = row.planName ? `"${row.planName}"` : `plan ${row.id}`;
    const confirmed = window.confirm(`Delete ${label}? This action cannot be undone.`);
    if (!confirmed) return;

    this.deletingId = row.id;
    this.error = null;

    this.oemService.deleteOperationPlan(row.id).subscribe({
      next: () => {
        this.plans = this.plans.filter(plan => plan.id !== row.id);
        this.allRows = this.allRows.filter(planRow => planRow.id !== row.id);
        this.applyFiltersAndSort();
        this.deletingId = null;
      },
      error: (err: any) => {
        this.error = err?.error?.message || err.message || 'Failed to delete operation plan';
        this.deletingId = null;
      }
    });
  }

  private buildDockMap(docks: DockDto[]): Map<string, string> {
    const map = new Map<string, string>();
    docks.forEach(d => {
      const key = d.id != null ? String(d.id) : undefined;
      if (!key) return;
      map.set(key, d.name);
    });
    return map;
  }

  private getDockName(rawId: string | number | undefined): string | undefined {
    if (rawId === undefined || rawId === null) return undefined;
    const id = String(rawId);
    return this.dockMap.get(id) || `Dock ${id}`;
  }

  loadMissingPlans(): void {
    this.loading = true;
    this.error = null;
    const { from, to } = this.form.getRawValue();

    this.oemService.getVvnsWithoutPlans({
      from: from ? new Date(from).toISOString() : undefined,
      to: to ? new Date(to).toISOString() : undefined
    }).subscribe({
      next: (vvns: any) => {
        this.missingVvns = vvns;
        this.groupByDate();
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err?.error?.message || err.message || 'Failed to load VVNs without plans';
        this.loading = false;
      }
    });
  }

  private groupByDate(): void {
    const groups = new Map<string, VvnWithoutPlan[]>();

    this.missingVvns.forEach(vvn => {
      const date = vvn.targetDate;
      if (!groups.has(date)) {
        groups.set(date, []);
      }
      groups.get(date)!.push(vvn);
    });

    this.groupedMissingVvns = Array.from(groups.entries())
      .map(([date, vvns]) => ({ date, vvns }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  openRegenerateModal(date: string): void {
    this.selectedDateForRegeneration = date;
    this.showRegenerateModal = true;
    this.regenerateSuccess = false;
    this.regenerateError = null;
    this.regenerateMessage = '';
    this.regenerateForm.patchValue({ algorithm: 'auto' });
  }

  closeRegenerateModal(): void {
    if (!this.regenerating) {
      this.showRegenerateModal = false;
      this.selectedDateForRegeneration = null;
      if (this.regenerateSuccess) {
        // Reload both tabs after successful regeneration
        this.load();
        this.loadMissingPlans();
      }
    }
  }

  confirmRegenerate(): void {
    if (!this.selectedDateForRegeneration || this.regenerateForm.invalid) return;

    this.regenerating = true;
    this.regenerateError = null;

    const formValue = this.regenerateForm.getRawValue();
    const payload: any = {
      targetDate: this.selectedDateForRegeneration,
      algorithm: formValue.algorithm,
      createdBy: this.authService.getUserName() || 'logistics-operator'
    };

    if (formValue.algorithm === 'genetic') {
      payload.geneticParameters = {
        populationSize: formValue.populationSize,
        generations: formValue.generations,
        mutationRate: formValue.mutationRate,
        crossoverRate: formValue.crossoverRate,
        timeBudgetSeconds: 0,
        mode: 'single'
      };
    }

    this.oemService.regeneratePlansForDate(payload).subscribe({
      next: (response: any) => {
        this.regenerating = false;
        this.regenerateSuccess = true;
        this.regenerateMessage = response.message ||
          `Successfully regenerated plans for ${this.selectedDateForRegeneration}. Deleted ${response.deletedCount} old plan(s).`;
      },
      error: (err: any) => {
        this.regenerating = false;
        this.regenerateError = err?.error?.message || err.message || 'Failed to regenerate plans';
      }
    });
  }
}
