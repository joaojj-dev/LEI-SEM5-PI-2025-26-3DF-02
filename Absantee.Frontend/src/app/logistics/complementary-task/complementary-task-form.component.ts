import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ComplementaryTaskService } from '../../services/complementary-task.service';
import { FeedbackService } from '../../services/feedback.service';
import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service';
import { ComplementaryTaskCategory } from '../../models/complementary-task-category.model';

@Component({
  selector: 'app-complementary-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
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
    private feedbackService: FeedbackService,
    private router: Router,
    private route: ActivatedRoute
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
      next: (data) => {
        this.categories = data;
      },
      error: (err) => {
        console.error('Error loading categories', err);
        this.feedbackService.showError('Error loading categories');
      }
    });
  }

  loadTask(id: string): void {
    this.isLoading = true;
    this.taskService.getById(id).subscribe({
      next: (task) => {
        this.taskForm.patchValue({
          categoryId: task.categoryId,
          vesselVisitId: task.vesselVisitId,
          responsibleTeam: task.responsibleTeam,
          startTime: task.startTime, // Ensure format matches input type="datetime-local" if needed
          isSuspending: task.isSuspending
        });
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading task', err);
        this.feedbackService.showError('Error loading task');
        this.isLoading = false;
        this.router.navigate(['/logistics/complementary-tasks']);
      }
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      return;
    }

    this.isLoading = true;
    const formValue = this.taskForm.value;

    if (this.isEditMode && this.taskId) {
      this.taskService.update(this.taskId, formValue).subscribe({
        next: () => {
          this.feedbackService.showSuccess('Task updated successfully');
          this.router.navigate(['/logistics/complementary-tasks']);
        },
        error: (err) => {
          console.error('Error updating task', err);
          this.feedbackService.showError('Error updating task');
          this.isLoading = false;
        }
      });
    } else {
      this.taskService.create(formValue).subscribe({
        next: () => {
          this.feedbackService.showSuccess('Task created successfully');
          this.router.navigate(['/logistics/complementary-tasks']);
        },
        error: (err) => {
          console.error('Error creating task', err);
          this.feedbackService.showError('Error creating task');
          this.isLoading = false;
        }
      });
    }
  }
}

