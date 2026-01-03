import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ComplementaryTaskService } from '../../services/complementary-task.service';
import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service';
import { ComplementaryTaskCategory } from '../../models/complementary-task-category.model';

@Component({
  selector: 'app-complementary-task-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './complementary-task-form.component.html',
  styleUrls: ['./complementary-task-form.component.css']
})
export class ComplementaryTaskFormComponent implements OnInit {
  taskForm: FormGroup;
  isEditMode = false;
  taskId: string | null = null;
  categories: ComplementaryTaskCategory[] = [];
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private taskService: ComplementaryTaskService,
    private categoryService: ComplementaryTaskCategoryService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.taskForm = this.fb.group({
      categoryId: ['', Validators.required],
      vesselVisitId: ['', [Validators.required, Validators.min(1)]],
      responsibleTeam: ['', Validators.required],
      startTime: ['', Validators.required],
      isSuspending: [false]
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.taskId = this.route.snapshot.paramMap.get('id');
    if (this.taskId) {
      this.isEditMode = true;
      this.loadTask(this.taskId);
    }
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories = data,
      error: (err) => console.error('Error loading categories', err)
    });
  }

  loadTask(id: string): void {
    this.taskService.getById(id).subscribe({
      next: (task) => {
        this.taskForm.patchValue({
          categoryId: task.categoryId,
          vesselVisitId: task.vesselVisitId,
          responsibleTeam: task.responsibleTeam,
          startTime: task.startTime ? new Date(task.startTime).toISOString().slice(0, 16) : '',
          isSuspending: task.isSuspending
        });
      },
      error: (err) => console.error('Error loading task', err)
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid) return;

    this.isLoading = true;
    const taskData = this.taskForm.value;

    if (this.isEditMode && this.taskId) {
      this.taskService.update(this.taskId, taskData).subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigate(['/logistics/complementary-tasks']);
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Error updating task', err);
        }
      });
    } else {
      this.taskService.create(taskData).subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigate(['/logistics/complementary-tasks']);
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Error creating task', err);
        }
      });
    }
  }
}

