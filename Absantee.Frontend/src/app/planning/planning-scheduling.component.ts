import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlanningService } from '../services/planning.service';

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
  result: any = null;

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
    }
  ];

  constructor(
    private fb: FormBuilder,
    private planningService: PlanningService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      targetDate: ['', Validators.required],
      algorithm: ['optimal', Validators.required]
    });

    // Support selecting algorithm via query param (?algo=greedy or ?algo=multi-crane)
    const params = new URLSearchParams(window.location.search);
    const algoParam = params.get('algo');
    if (algoParam && ['optimal', 'greedy', 'multi-crane'].includes(algoParam)) {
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

    const req = {
      targetDate: targetDate.toISOString(),
      algorithm: algorithm
    };

    this.planningService.computeSchedule(req).subscribe({
      next: (res) => {
        // Normalize response property naming differences
        const normalized = {
          status: res.status || res.Status,
          message: res.message || res.Message,
          algorithm: res.algorithm || res.Algorithm,
            // total delay property might be TotalDelay (C#) or total_delay (Prolog direct)
          totalDelay: res.totalDelay ?? res.TotalDelay ?? res.total_delay,
          computationTimeSeconds: res.computationTimeSeconds ?? res.ComputationTimeSeconds ?? res.computation_time_seconds,
          isFeasible: (res.isFeasible ?? res.IsFeasible ?? res.is_feasible),
          warnings: res.warnings || res.Warnings || [],
          schedule: (res.schedule || res.Schedule || []).map((t: any) => ({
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
            delayMinutes: t.delayMinutes ?? t.DelayMinutes ?? t.delay_minutes
          }))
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
