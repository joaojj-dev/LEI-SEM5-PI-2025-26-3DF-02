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
      algorithm: ['optimal', Validators.required],
      populationSize: [null],
      generations: [null],
      mutationRate: [null],
      crossoverRate: [null],
      timeBudgetSeconds: [null],
      mode: ['single']
    });

    // Support selecting algorithm via query param (?algo=greedy or ?algo=multi-crane)
    const params = new URLSearchParams(window.location.search);
    const algoParam = params.get('algo');
    if (algoParam && ['optimal', 'greedy', 'multi-crane', 'genetic'].includes(algoParam)) {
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

    const req: PlanningRequest = {
      targetDate: targetDate.toISOString(),
      algorithm: algorithm
    };

    if (algorithm === 'genetic') {
      req.geneticParameters = {
        populationSize: this.form.value.populationSize,
        generations: this.form.value.generations,
        mutationRate: this.form.value.mutationRate,
        crossoverRate: this.form.value.crossoverRate,
        timeBudgetSeconds: this.form.value.timeBudgetSeconds,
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
