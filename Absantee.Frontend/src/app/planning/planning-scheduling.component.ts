import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlanningService } from '../services/planning.service';
import { PlanningResponse } from '../models/planning-response';
import { ScheduledTask } from '../models/scheduled-task';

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

  constructor(private fb: FormBuilder, private planningService: PlanningService) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      startDate: ['', Validators.required],
      startTime: ['', Validators.required],
      endDate: ['', Validators.required],
      endTime: ['', Validators.required],
      resourceIds: [''],
      staffIds: [''],
      constraints: this.fb.array([])
    });
  }

  get constraints(): FormArray {
    return this.form.get('constraints') as FormArray;
  }

  getConstraintGroup(index: number): FormGroup {
    return this.constraints.at(index) as FormGroup;
  }

  addConstraint(): void {
    this.constraints.push(this.fb.group({ key: [''], value: [''] }));
  }

  removeConstraint(i: number): void {
    this.constraints.removeAt(i);
  }

  private parseCsv(v: string | null | undefined): string[] {
    return (v ?? '').split(',').map(s => s.trim()).filter(Boolean);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.error = null;
    this.result = null;

    const val = this.form.value;

    // força janela diária (mesmo dia)
    const startDateTime = `${val.startDate}T${val.startTime}:00.000Z`;
    const endDateTime   = `${val.startDate}T${val.endTime}:00.000Z`; // <- usa a MESMA data do início

    const resourceIds = this.parseCsv(val.resourceIds);
    const staffIds = this.parseCsv(val.staffIds);

    const constraintsObj = (val.constraints || []).reduce((acc: Record<string, any>, c: any) => {
      const k = (c?.key ?? '').trim();
      if (k) acc[k] = c?.value;
      return acc;
    }, {});

    const req = {
      startDate: startDateTime,
      endDate: endDateTime,
      resourceIds,
      staffIds,
      constraints: constraintsObj
    };

    console.log('Sending request:', req);
    this.planningService.computeSchedule(req).subscribe({
      next: (res) => {
        this.result = res;
        this.loading = false;
        console.log('Response:', res);
      },
      error: (err) => {
        this.error = err?.message ?? 'Erro ao calcular planeamento';
        this.loading = false;
      }
    });
  }

  trackTask(index: number, task: ScheduledTask): string {
    return task.taskId;
  }
}
