import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PlanningService } from '../services/planning.service';
import { OemService } from '../services/oem.service';
import { PlanningResponse } from '../models/planning-response';
import { OperationPlanPayload, PlannedOperation } from '../models/operation-plan';
import { AuthService } from '../auth/auth.service';

interface AlgorithmOption {
  value: string;
  label: string;
  description: string;
}

interface AutoPolicy {
  smallVesselThreshold: number;
  largeVesselThreshold: number;
  tightTimeSeconds: number;
}

@Component({
  selector: 'app-operations-execution',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './operations-execution.component.html',
  styleUrls: ['./operations-execution.component.css']
})
export class OperationsExecutionComponent {
  form: FormGroup;
  loading = false;
  saving = false;
  error: string | null = null;
  saveSuccess = false;
  previewPlan: OperationPlanPayload | null = null;
  planResult: PlanningResponse | null = null;
  get selectedAlgorithmDescription(): string {
    const selected = this.form.get('algorithm')?.value as string | null;
    return this.algorithms.find(a => a.value === selected)?.description ?? '';
  }

  private getAlgorithmLabel(value: string): string {
    return this.algorithms.find(a => a.value === value)?.label ?? value;
  }

  autoPolicy: AutoPolicy = {
    smallVesselThreshold: 10,
    largeVesselThreshold: 20,
    tightTimeSeconds: 5
  };
  resolvedAlgorithmLabel = '';
  selectionReason: string | undefined = '';

  algorithms: AlgorithmOption[] = [
    {
      value: 'auto',
      label: 'Auto-Select',
      description: 'Escolhe automaticamente: <=10 navios → Ótimo; time-limit curto → Heurística (FCFS); >=20 navios → Genético.'
    },
    { value: 'optimal', label: 'EDD-Based Optimal', description: 'Highest quality (single crane)' },
    { value: 'greedy', label: 'FCFS Greedy', description: 'Fast response for agile planning' },
    { value: 'multi-crane', label: 'Multi-Crane Adaptive', description: 'Uses multiple cranes only when it reduces delays' },
    { value: 'genetic', label: 'Genetic Algorithm', description: 'GA heuristic with adjustable parameters' }
  ];

  constructor(
    private fb: FormBuilder,
    private planningService: PlanningService,
    private oemService: OemService,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      targetDate: ['', Validators.required],
      algorithm: ['auto', Validators.required],
      timeLimitSeconds: [null],
      populationSize: [null],
      generations: [null],
      mutationRate: [null],
      crossoverRate: [null],
      timeBudgetSeconds: [null],
      mode: ['single']
    });

    // Toggle GA validators when algorithm changes
    this.form.get('algorithm')?.valueChanges.subscribe(algo => {
      const fields = ['populationSize', 'generations', 'mutationRate', 'crossoverRate', 'timeBudgetSeconds', 'mode'];
      fields.forEach(f => {
        const control = this.form.get(f);
        if (!control) return;
        if (algo === 'genetic') {
          if (f === 'populationSize' || f === 'generations') {
            control.setValidators([Validators.required, Validators.min(1)]);
          } else if (f === 'mutationRate' || f === 'crossoverRate') {
            control.setValidators([Validators.required, Validators.min(0), Validators.max(1)]);
          } else {
            control.clearValidators();
          }
        } else {
          control.clearValidators();
          control.setValue(null, { emitEvent: false });
        }
        control.updateValueAndValidity({ emitEvent: false });
      });
    });
  }

  generatePlans(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = null;
    this.saveSuccess = false;
    this.previewPlan = null;
    this.planResult = null;
    this.selectionReason = '';
    this.resolvedAlgorithmLabel = '';

    const targetDate = new Date(this.form.value.targetDate);
    const algorithm = this.form.value.algorithm;

    const req: any = {
      targetDate: targetDate.toISOString(),
      algorithm,
      timeLimitSeconds: this.form.value.timeLimitSeconds ?? undefined
    };

    if (algorithm === 'genetic') {
      // Default sensible values if not filled
      const population = this.form.value.populationSize ?? 40;
      const generations = this.form.value.generations ?? 80;
      const mutationRate = this.form.value.mutationRate ?? 0.1;
      const crossoverRate = this.form.value.crossoverRate ?? 0.8;
      req.geneticParameters = {
        populationSize: population,
        generations: generations,
        mutationRate: mutationRate,
        crossoverRate: crossoverRate,
        timeBudgetSeconds: this.form.value.timeBudgetSeconds ?? 0,
        mode: this.form.value.mode
      };
    }

    this.planningService.computeSchedule(req).subscribe({
      next: (res) => {
        this.planResult = res;
        this.resolvedAlgorithmLabel = this.resolveSelectedAlgorithm(algorithm, res);
        this.selectionReason = this.computeSelectionReason(algorithm, res, this.resolvedAlgorithmLabel);
        this.previewPlan = this.buildPlanPayload(targetDate, algorithm, res, this.resolvedAlgorithmLabel, this.selectionReason);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || err.message || 'Failed to generate plans';
        this.loading = false;
      }
    });
  }

  savePlan(): void {
    if (!this.previewPlan) return;
    this.saving = true;
    this.error = null;
    this.saveSuccess = false;

    this.oemService.createOperationPlan(this.previewPlan).subscribe({
      next: () => {
        this.saving = false;
        this.saveSuccess = true;
      },
      error: (err) => {
        this.error = err?.error?.message || err.message || 'Failed to save plan';
        this.saving = false;
      }
    });
  }

  private buildPlanPayload(targetDate: Date, algorithm: string, res: PlanningResponse, resolvedAlgo: string, selectionReason: string | undefined): OperationPlanPayload {
    const operations: PlannedOperation[] =
      (res as any).schedule?.map((t: any) => ({
        taskId: this.toStringId(t.taskId ?? t.TaskId ?? t.task_id),
        notificationId: this.toStringId(t.notificationId ?? t.NotificationId ?? t.notification_id),
        vesselId: this.toStringId(t.vesselId ?? t.VesselId ?? t.vessel_id),
        vesselName: t.vesselName ?? t.VesselName,
        dockId: this.toStringId(t.dockId ?? t.DockId ?? t.dock_id),
        craneId: this.toStringId(t.craneId ?? t.CraneId ?? t.crane_id),
        staffId: this.toStringId(t.staffId ?? t.StaffId ?? t.staff_id),
        storageAreaId: this.toStringId(t.storageAreaId ?? t.StorageAreaId ?? t.storage_area_id),
        startTime: t.startTime ?? t.StartTime ?? t.start_time,
        endTime: t.endTime ?? t.EndTime ?? t.end_time,
        operationType: t.operationType ?? t.OperationType ?? t.operation_type,
        delayMinutes: t.delayMinutes ?? t.DelayMinutes ?? t.delay_minutes,
        numCranesUsed: t.numCranesUsed ?? t.NumCranesUsed ?? t.num_cranes_used,
        isMultiCrane: t.isMultiCrane ?? t.IsMultiCrane ?? t.is_multi_crane
      })) || [];

    const author = this.authService.getUserName() || 'logistics-operator';
    const selectedAlgo = resolvedAlgo || res.algorithm || this.getAlgorithmLabel(algorithm);
    const selectionNote = selectionReason
      ? selectionReason
      : (res.message || '');

    return {
      planName: `Operation Plan - ${targetDate.toISOString().slice(0, 10)}`,
      planningRunId: (res as any).planId || (res as any).PlanId,
      targetDate: targetDate.toISOString(),
      algorithmUsed: selectedAlgo,
      createdBy: author,
      createdAt: new Date().toISOString(),
      notes: selectionNote,
      operations
    };
  }

  private toStringId(value: any): string | undefined {
    if (value === null || value === undefined) return undefined;
    return String(value);
  }

  private resolveSelectedAlgorithm(requestedAlgorithm: string, res: PlanningResponse): string {
    if (requestedAlgorithm !== 'auto') {
      return this.getAlgorithmLabel(requestedAlgorithm);
    }

    const backendChoice = res.algorithm || (res as any).algorithmUsed;
    if (backendChoice) {
      return this.getAlgorithmLabel(backendChoice);
    }

    const metrics = res.selectionMetrics;
    const vessels = metrics?.vessels ?? 0;
    const operations = metrics?.operations ?? 0;
    const timeLimit = metrics?.timeLimitSeconds ?? this.form.value.timeLimitSeconds ?? undefined;

    if (timeLimit && timeLimit <= this.autoPolicy.tightTimeSeconds) {
      return this.getAlgorithmLabel('greedy');
    }

    if (vessels && vessels <= this.autoPolicy.smallVesselThreshold) {
      return this.getAlgorithmLabel('optimal');
    }

    if (vessels && vessels >= this.autoPolicy.largeVesselThreshold) {
      return this.getAlgorithmLabel('genetic');
    }

    if (operations && operations <= this.autoPolicy.smallVesselThreshold * 2) {
      return this.getAlgorithmLabel('optimal');
    }

    return this.getAlgorithmLabel('greedy');
  }

  private computeSelectionReason(requestedAlgorithm: string, res: PlanningResponse, resolvedLabel: string): string | undefined {
    if (requestedAlgorithm !== 'auto') return res.selectionReason || undefined;

    const metrics = res.selectionMetrics;
    if (res.selectionReason) return `Auto: ${res.selectionReason}`;

    const parts: string[] = [];
    if (metrics) {
      parts.push(`vessels=${metrics.vessels || 0}`);
      parts.push(`operations=${metrics.operations || 0}`);
      parts.push(`cranes=${metrics.cranes || 0}`);
      if (metrics.timeLimitSeconds !== undefined) parts.push(`timeLimit=${metrics.timeLimitSeconds}s`);
      if (metrics.scale) parts.push(`scale=${metrics.scale}`);
      if (metrics.timeClass) parts.push(`timeClass=${metrics.timeClass}`);
    } else if (this.form.value.timeLimitSeconds) {
      parts.push(`timeLimit=${this.form.value.timeLimitSeconds}s`);
    }

    return parts.length
      ? `Auto escolheu ${resolvedLabel} (motivo: ${parts.join(', ')})`
      : `Auto escolheu ${resolvedLabel}`;
  }
}
