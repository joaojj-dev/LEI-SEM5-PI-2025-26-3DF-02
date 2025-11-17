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
  vessels: any[] = [];
  docks: any[] = [];
  storageAreas: any[] = [];
  loading = false;
  error: string | null = null;
  result: any = null;

  constructor(private fb: FormBuilder, private planningService: PlanningService) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      targetDate: ['', Validators.required],
      vesselArrivals: this.fb.array([])
    });

    this.loadData();
  }

  get vesselArrivals(): FormArray {
    return this.form.get('vesselArrivals') as FormArray;
  }

  getVesselArrivalGroup(index: number): FormGroup {
    return this.vesselArrivals.at(index) as FormGroup;
  }

  addVesselArrival(): void {
    this.vesselArrivals.push(this.fb.group({
      vesselId: ['', Validators.required],
      arrivalTime: ['', Validators.required],
      desiredDepartureTime: ['', Validators.required]
    }));
  }

  removeVesselArrival(i: number): void {
    this.vesselArrivals.removeAt(i);
  }

  loadData(): void {
    this.planningService.getVessels().subscribe(v => this.vessels = v);
    this.planningService.getDocks().subscribe(d => this.docks = d);
    this.planningService.getStorageAreas().subscribe(s => this.storageAreas = s);
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;

    const targetDate = new Date(this.form.value.targetDate);
    const startDate = new Date(Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 0, 0, 0));
    const endDate = new Date(Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59));

    const req = {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      vesselArrivals: this.form.value.vesselArrivals.map((v: any) => ({
        vesselId: v.vesselId,
        arrivalTime: new Date(v.arrivalTime).toISOString(),
        desiredDepartureTime: new Date(v.desiredDepartureTime).toISOString(),
        operations: [{ operationType: 'Unloading', estimatedDuration: 120, storageAreaId: this.storageAreas[0]?.id || 1 }]
      })),
      dockIds: this.docks.map(d => d.id),
      craneIds: ['crane1', 'crane2'],
      storageAreaIds: this.storageAreas.map(s => s.id),
      staffIds: ['staff1', 'staff2']
    };

    this.planningService.computeSchedule(req).subscribe({
      next: (res) => {
        this.result = res;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message;
        this.loading = false;
      }
    });
  }

  getVesselName(id: number): string {
    return this.vessels.find(v => v.id === id)?.name || `Vessel ${id}`;
  }

  trackTask(index: number): number {
    return index;
  }
}
