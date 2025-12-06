import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlanningService } from '../services/planning.service';
import { PlanningRequest } from '../models/planning-request';
import { PlanningResponse } from '../models/planning-response';

@Component({
  selector: 'app-planning-scheduling',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './planning-scheduling.component.html',
  styleUrls: ['./planning-scheduling.component.css']
})
export class PlanningSchedulingComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error: string | null = null;
  result: PlanningResponse | null = null;

  // Getter for currently selected algorithm
  get selectedAlgorithm() {
    const value = this.form?.get('algorithm')?.value;
    return this.algorithms.find(a => a.value === value);
  }

  // Algorithm options
  algorithms = [
    {
      value: 'auto',
      label: 'Auto-Select (default)',
      description: 'Chooses optimal/heuristic/genetic based on problem size and available time'
    },
    {
      value: 'optimal',
      label: 'EDD-Based Optimal (Single Crane)',
      description: 'Best solution quality with single crane allocation, may take longer for large datasets'
    },
    {
      value: 'greedy',
      label: 'FCFS Greedy',
      description: 'Fast computation, good solution quality, first-come-first-served'
    },
    {
      value: 'multi-crane',
      label: 'Multi-Crane Adaptive',
      description: 'Tries single crane first, automatically uses multiple cranes only when needed to minimize delays'
    },
    {
      value: 'genetic',
      label: 'Genetic Algorithm',
      description: 'Heuristic GA with tunable population/mutation and optional multi-crane mode'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private planningService: PlanningService
  ) {}

  ngOnInit(): void {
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

    // Apply/clear GA validators when algorithm changes
    this.form.get('algorithm')?.valueChanges.subscribe(algo => {
      const controls = ['populationSize', 'generations', 'mutationRate', 'crossoverRate', 'timeBudgetSeconds', 'mode'];
      controls.forEach(c => {
        const control = this.form.get(c);
        if (!control) return;
        if (algo === 'genetic') {
          if (c === 'mutationRate' || c === 'crossoverRate') {
            control.setValidators([Validators.required, Validators.min(0), Validators.max(1)]);
          } else if (c === 'populationSize' || c === 'generations') {
            control.setValidators([Validators.required, Validators.min(1)]);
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

    // Support selecting algorithm via query param (?algo=greedy or ?algo=multi-crane)
    const params = new URLSearchParams(window.location.search);
    const algoParam = params.get('algo');
    if (algoParam && ['auto', 'optimal', 'greedy', 'multi-crane', 'genetic'].includes(algoParam)) {
      this.form.patchValue({ algorithm: algoParam });
    }
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;
    this.result = null;

    const targetDate = new Date(this.form.value.targetDate);
    const algorithm = this.form.value.algorithm;
    const timeLimitSeconds = this.form.value.timeLimitSeconds;

    const req: PlanningRequest = {
      targetDate: targetDate.toISOString(),
      algorithm: algorithm,
      timeLimitSeconds: timeLimitSeconds ?? undefined
    };

    if (algorithm === 'genetic') {
      // Default sensible values if user leaves blank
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
        const normalized: PlanningResponse = {
          status: res.status || (res as any).Status,
          message: res.message || (res as any).Message,
          algorithm: res.algorithm || (res as any).Algorithm,
          isFeasible: (res as any).isFeasible ?? (res as any).IsFeasible ?? (res as any).is_feasible ?? false,
          totalDelayMinutes:
            (res as any).totalDelayMinutes ??
            (res as any).TotalDelayMinutes ??
            (res as any).total_delay_minutes ??
            0,
          selectionReason: (res as any).selectionReason ?? (res as any).selection_reason,
          selectionMetrics: normalizeSelectionMetrics((res as any).selectionMetrics ?? (res as any).selection_metrics),
          selectionPolicy: normalizeSelectionPolicy((res as any).selectionPolicy ?? (res as any).selection_policy),
          computationTimeSeconds:
            (res as any).computationTimeSeconds ??
            (res as any).ComputationTimeSeconds ??
            (res as any).computation_time_seconds,
          planId: res.planId || (res as any).PlanId,
          generatedAt: res.generatedAt || (res as any).GeneratedAt,
          strategyUsed: (res as any).strategyUsed ?? (res as any).StrategyUsed,
          multiCraneNeeded:
            (res as any).multiCraneNeeded ??
            (res as any).MultiCraneNeeded ??
            (res as any).multi_crane_needed,
          warnings: res.warnings || (res as any).Warnings || [],
          schedule: (res as any).schedule || (res as any).Schedule
            ? ((res as any).schedule || (res as any).Schedule).map((t: any) => ({
                taskId: t.taskId ?? t.TaskId ?? t.task_id,
                vesselId: t.vesselId ?? t.VesselId ?? t.vessel_id,
                vesselName: t.vesselName ?? t.VesselName,
                dockId: t.dockId ?? t.DockId ?? t.dock_id,
                craneId: t.craneId ?? t.CraneId ?? t.crane_id,
                staffId: t.staffId ?? t.StaffId ?? t.staff_id,
                storageAreaId: t.storageAreaId ?? t.StorageAreaId ?? t.storage_area_id,
                startTime: t.startTime ?? t.StartTime ?? t.start_time,
                endTime: t.endTime ?? t.EndTime ?? t.end_time,
                operationType: t.operationType ?? t.OperationType ?? t.operation_type,
                delayMinutes: t.delayMinutes ?? t.DelayMinutes ?? t.delay_minutes,
                numCranesUsed: t.numCranesUsed ?? t.NumCranesUsed ?? t.num_cranes_used,
                isMultiCrane: t.isMultiCrane ?? t.IsMultiCrane ?? t.is_multi_crane
              }))
            : [],
          metrics: normalizeMetrics((res as any).metrics || (res as any).Metrics)
        };

        this.result = normalized;
        this.loading = false;

        if (normalized.status === 'Error') {
          this.error = normalized.message || 'Scheduling failed';
          return;
        }

        if (!normalized.isFeasible || normalized.warnings?.length > 0) {
          this.error = normalized.message || 'Scheduling completed with warnings';
        }
      },
      error: (err) => {
        this.error = err.message || 'Failed to compute schedule';
        this.loading = false;
      }
    });
  }
}

function normalizeMetrics(raw: any) {
  if (!raw) return undefined;
  const single = raw.single_crane || raw.singleCrane;
  const multi = raw.multi_crane || raw.multiCrane;
  const comparison = raw.comparison;
  return {
    singleCrane: single && {
      totalDelayMinutes: single.total_delay_minutes ?? single.totalDelayMinutes,
      craneHours: single.crane_hours ?? single.craneHours,
      multiCraneOperations: single.multi_crane_operations ?? single.multiCraneOperations,
      computationTimeSeconds: single.computation_time_seconds ?? single.computationTimeSeconds
    },
    multiCrane: multi && {
      totalDelayMinutes: multi.total_delay_minutes ?? multi.totalDelayMinutes,
      craneHours: multi.crane_hours ?? multi.craneHours,
      multiCraneOperations: multi.multi_crane_operations ?? multi.multiCraneOperations,
      computationTimeSeconds: multi.computation_time_seconds ?? multi.computationTimeSeconds
    },
    comparison: comparison && {
      delayReductionMinutes: comparison.delay_reduction_minutes ?? comparison.delayReductionMinutes,
      delayReductionPercent: comparison.delay_reduction_percent ?? comparison.delayReductionPercent,
      craneHoursIncrease: comparison.crane_hours_increase ?? comparison.craneHoursIncrease,
      strategyChosen: comparison.strategy_chosen ?? comparison.strategyChosen
    }
  };
}

function normalizeSelectionMetrics(raw: any) {
  if (!raw) return undefined;
  return {
    vessels: raw.vessels ?? 0,
    operations: raw.operations ?? 0,
    cranes: raw.cranes ?? 0,
    staff: raw.staff ?? 0,
    storageAreas: raw.storage_areas ?? raw.storageAreas ?? 0,
    score: raw.score ?? 0,
    scale: raw.scale,
    timeLimitSeconds: raw.time_limit_seconds ?? raw.timeLimitSeconds ?? 0,
    timeClass: raw.time_class ?? raw.timeClass
  };
}

function normalizeSelectionPolicy(raw: any) {
  if (!raw) return undefined;
  const weights = raw.weights || {};
  return {
    weights: {
      vessels: weights.vessels ?? 0,
      operations: weights.operations ?? 0,
      cranes: weights.cranes ?? 0
    },
    smallMaxScore: raw.small_max_score ?? raw.smallMaxScore ?? 0,
    mediumMaxScore: raw.medium_max_score ?? raw.mediumMaxScore ?? 0,
    tightTimeLimitSeconds: raw.tight_time_limit_seconds ?? raw.tightTimeLimitSeconds ?? 0,
    relaxedTimeLimitSeconds: raw.relaxed_time_limit_seconds ?? raw.relaxedTimeLimitSeconds ?? 0
  };
}
