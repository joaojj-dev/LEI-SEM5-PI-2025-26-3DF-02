import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OperationPlanResponse, PlannedOperation } from '../models/operation-plan';
import { OemService, VvnWithoutPlan } from '../services/oem.service';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth/auth.service';

interface PlanRow {
  id: string;
  planName: string;
  targetDate: string;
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
}

interface MissingPlanGroup {
  date: string;
  vvns: VvnWithoutPlan[];
}

type SortField = 'start' | 'planName' | 'vessels' | 'delayMinutes' | 'createdBy' | 'algorithm' | 'createdAt';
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
  rows: PlanRow[] = [];
  sortField: SortField = 'start';
  sortDir: SortDir = 'asc';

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
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      from: [''],
      to: [''],
      vesselId: ['']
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
    const { from, to, vesselId } = this.form.getRawValue();
    this.oemService
      .getOperationPlans({
        from: from ? new Date(from).toISOString() : undefined,
        to: to ? new Date(to).toISOString() : undefined,
        vesselId: vesselId || undefined
      })
      .subscribe({
        next: (plans: any) => {
          this.rows = this.toRows(plans);
          this.applySort();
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
      return {
        id: p.id,
        planName: p.planName,
        targetDate: p.targetDate,
        start,
        end,
        vessels: this.joinDistinct(ops.map(o => o.vesselName || o.vesselId).filter(Boolean)),
        docks: this.joinDistinct(ops.map(o => o.dockId).filter(Boolean)),
        cranes: this.joinDistinct(ops.map(o => o.craneId).filter(Boolean)),
        staff: this.joinDistinct(ops.map(o => o.staffId).filter(Boolean)),
        delayMinutes: ops.reduce((acc, o) => acc + (o.delayMinutes || 0), 0),
        status: p.status,
        algorithm: p.algorithmUsed || p.strategyUsed,
        createdBy: p.createdBy,
        createdAt: p.createdAt ? new Date(p.createdAt) : undefined
      };
    });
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

  private joinDistinct(values: (string | undefined)[]): string {
    const set = new Set(values.filter(Boolean) as string[]);
    return Array.from(set).join(', ');
  }

  setSort(field: SortField): void {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = 'asc';
    }
    this.applySort();
  }

  private applySort(): void {
    const factor = this.sortDir === 'asc' ? 1 : -1;
    this.rows = [...this.rows].sort((a, b) => {
      const va = this.sortValue(a, this.sortField);
      const vb = this.sortValue(b, this.sortField);
      if (va === vb) return 0;
      return va > vb ? factor : -factor;
    });
  }

  private sortValue(row: PlanRow, field: SortField): string | number {
    switch (field) {
      case 'planName':
        return row.planName.toLowerCase();
      case 'vessels':
        return row.vessels.toLowerCase();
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
