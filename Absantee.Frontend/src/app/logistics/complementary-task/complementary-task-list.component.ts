import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ComplementaryTaskService } from '../../services/complementary-task.service';
import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service';
import { ComplementaryTask } from '../../models/complementary-task.model';
import { ComplementaryTaskCategory } from '../../models/complementary-task-category.model';

@Component({
  selector: 'app-complementary-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './complementary-task-list.component.html',
  styleUrls: ['./complementary-task-list.component.css']
})
export class ComplementaryTaskListComponent implements OnInit {
  tasks: ComplementaryTask[] = [];
  filteredTasks: ComplementaryTask[] = [];
  categories: Map<string, string> = new Map();

  // Filters
  filterVesselVisitId: number | null = null;
  filterCategoryId: string = '';
  filterResponsibleTeam: string = '';
  filterStartDate: string = '';
  filterEndDate: string = '';

  constructor(
    private service: ComplementaryTaskService,
    private categoryService: ComplementaryTaskCategoryService
  ) { }

  ngOnInit(): void {
    this.loadCategories();
    this.loadTasks();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => {
        data.forEach(c => this.categories.set(c.id, c.name));
      },
      error: (err) => console.error('Error loading categories', err)
    });
  }

  getCategoryName(id: string): string {
    return this.categories.get(id) || id;
  }

  loadTasks(): void {
    this.service.getAll().subscribe({
      next: (data) => {
        this.tasks = data;
        this.applyFilters();
      },
      error: (err) => console.error('Error loading tasks', err)
    });
  }

  applyFilters(): void {
    this.filteredTasks = this.tasks.filter(task => {
      let matches = true;
      if (this.filterVesselVisitId && task.vesselVisitId !== this.filterVesselVisitId) matches = false;
      if (this.filterCategoryId && task.categoryId !== this.filterCategoryId) matches = false;
      if (this.filterResponsibleTeam && !task.responsibleTeam.toLowerCase().includes(this.filterResponsibleTeam.toLowerCase())) matches = false;
      if (this.filterStartDate && new Date(task.startTime) < new Date(this.filterStartDate)) matches = false;
      if (this.filterEndDate && new Date(task.startTime) > new Date(this.filterEndDate)) matches = false;
      return matches;
    });
  }

  clearFilters(): void {
    this.filterVesselVisitId = null;
    this.filterCategoryId = '';
    this.filterResponsibleTeam = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.applyFilters();
  }

  startTask(id: string): void {
    this.service.start(id).subscribe({
      next: () => this.loadTasks(),
      error: (err) => {
        console.error('Error starting task', err);
        alert(err.error?.message || 'Failed to start task');
      }
    });
  }

  completeTask(id: string): void {
    this.service.complete(id).subscribe({
      next: () => this.loadTasks(),
      error: (err) => {
        console.error('Error completing task', err);
        alert(err.error?.message || 'Failed to complete task');
      }
    });
  }

  cancelTask(id: string): void {
    if (confirm('Are you sure you want to cancel this task?')) {
      this.service.cancel(id).subscribe({
        next: () => this.loadTasks(),
        error: (err) => console.error('Error cancelling task', err)
      });
    }
  }

  deleteTask(id: string): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.service.delete(id).subscribe({
        next: () => this.loadTasks(),
        error: (err) => console.error('Error deleting task', err)
      });
    }
  }
}
