import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { OperationPlanResponse, PlannedOperation } from '../models/operation-plan';
import { OemService } from '../services/oem.service';
import { RouterModule } from '@angular/router';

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
}

type SortField = 'start' | 'planName' | 'vessels' | 'delayMinutes';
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
  loading = false;
  error: string | null = null;
  rows: PlanRow[] = [];
  sortField: SortField = 'start';
  sortDir: SortDir = 'asc';

  constructor(private fb: FormBuilder, private oemService: OemService) {
    this.form = this.fb.group({
      from: [''],
      to: [''],
      vesselId: ['']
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
        next: plans => {
          this.rows = this.toRows(plans);
          this.applySort();
          this.loading = false;
        },
        error: err => {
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
        algorithm: p.algorithmUsed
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
      case 'start':
      default:
        return row.start ? row.start.getTime() : 0;
    }
  }
}
