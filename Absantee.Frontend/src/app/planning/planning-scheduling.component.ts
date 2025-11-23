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

  // Algorithm options
  algorithms = [
    {
      value: 'optimal',
      label: 'EDD-Based Optimal',
      description: 'Best solution quality, may take longer for large datasets'
    },
    {
      value: 'greedy',
      label: 'FCFS Greedy',
      description: 'Fast computation, good solution quality'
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
        this.result = res;
        this.loading = false;

        if (!res.isFeasible || res.warnings?.length > 0) {
          this.error = res.message || 'Scheduling completed with warnings';
        }
      },
      error: (err) => {
        this.error = err.message || 'Failed to compute schedule';
        this.loading = false;
      }
    });
  }

  get selectedAlgorithm() {
    const algorithmValue = this.form.get('algorithm')?.value;
    return this.algorithms.find(a => a.value === algorithmValue);
  }

  getRecommendedAlgorithm(): string {
    return 'greedy';
  }
}
