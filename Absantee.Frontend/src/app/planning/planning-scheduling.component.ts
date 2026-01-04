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
  confirming = false;
  confirmSuccess = false;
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

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;
    this.result = null;

    const request: PlanningRequest = {
      targetDate: this.form.value.targetDate,
      algorithm: this.form.value.algorithm,
      timeLimitSeconds: this.form.value.timeLimitSeconds,
      geneticParameters: this.form.value.algorithm === 'genetic' ? {
        populationSize: this.form.value.populationSize,
        generations: this.form.value.generations,
        mutationRate: this.form.value.mutationRate,
        crossoverRate: this.form.value.crossoverRate,
        timeBudgetSeconds: this.form.value.timeBudgetSeconds,
        mode: this.form.value.mode
      } : undefined
    };

    this.planningService.computeSchedule(request).subscribe({
      next: (res) => {
        this.result = res;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'An error occurred while computing the schedule.';
        this.loading = false;
      }
    });
  }

  onRebalance(): void {
    if (this.form.get('targetDate')?.invalid) {
      this.form.get('targetDate')?.markAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;
    this.result = null;
    this.confirmSuccess = false;

    const request: PlanningRequest = {
      targetDate: this.form.value.targetDate,
      algorithm: 'auto', // Rebalance uses auto internally usually, or specific logic
      timeLimitSeconds: this.form.value.timeLimitSeconds
    };

    this.planningService.rebalanceSchedule(request).subscribe({
      next: (res) => {
        this.result = res;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'An error occurred while rebalancing the schedule.';
        this.loading = false;
      }
    });
  }

  getRebalancingComparison() {
    if (!this.result || !this.result.originalSchedule || !this.result.schedule) return [];

    const comparison: { vesselName: string; initialDock: number; proposedDock: number }[] = [];
    const processedVessels = new Set<number>();

    // Group proposed schedule by vessel to find assigned dock (assuming one dock per vessel for simplicity, or take the first op)
    const proposedMap = new Map<number, number>();
    this.result.schedule.forEach(task => {
      if (!proposedMap.has(task.vesselId)) {
        proposedMap.set(task.vesselId, task.dockId);
      }
    });

    this.result.originalSchedule.forEach(orig => {
      if (processedVessels.has(orig.vesselId)) return;
      processedVessels.add(orig.vesselId);

      const proposedDock = proposedMap.get(orig.vesselId);

      if (proposedDock !== undefined) {
        comparison.push({
          vesselName: orig.vesselName || `Vessel ${orig.vesselId}`,
          initialDock: orig.dockId,
          proposedDock: proposedDock
        });
      }
    });

    return comparison;
  }

  onConfirmRebalance(): void {
    if (!this.result || !this.result.planId) return;

    this.confirming = true;
    this.error = null;

    // Extract assignments from the schedule
    // We need to map vesselId to notificationId if possible, but the schedule has notificationId
    const assignments = this.result.schedule.map(task => ({
      vesselId: task.vesselId,
      notificationId: task.notificationId,
      dockId: task.dockId
    }));

    // Filter unique assignments per notification (since a vessel might have multiple tasks)
    const uniqueAssignments = Array.from(new Map(assignments.map(item => [item.notificationId, item])).values());

    this.planningService.confirmRebalance(this.result.planId, uniqueAssignments).subscribe({
      next: () => {
        this.confirming = false;
        this.confirmSuccess = true;
        this.result = null; // Clear result after confirmation or keep it to show success?
        // Maybe keep it but disable buttons.
        // For now, let's clear it and show a success message.
      },
      error: (err) => {
        this.confirming = false;
        this.error = err.error?.message || 'An error occurred while confirming the rebalance.';
      }
    });
  }

  onCancelRebalance(): void {
    this.result = null;
    this.confirmSuccess = false;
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
