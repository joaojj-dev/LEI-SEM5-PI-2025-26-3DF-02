import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ComplementaryTaskService } from '../../services/complementary-task.service';
import { ComplementaryTask } from '../../models/complementary-task.model';
import { FeedbackService } from '../../services/feedback.service';
import { VesselVisitNotificationService, VesselVisitNotification } from '../../admin/vessel-visit-notification/vessel-visit-notification.service';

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
  vesselVisits: VesselVisitNotification[] = [];

  filterVesselVisitId: string = '';
  filterResponsibleTeam: string = '';
  filterStartDate: string = '';
  filterEndDate: string = '';

  constructor(
    private taskService: ComplementaryTaskService,
    private vesselVisitService: VesselVisitNotificationService,
    private feedbackService: FeedbackService
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    this.loadVesselVisits();
  }

  loadTasks(): void {
    this.taskService.getAll().subscribe({
      next: (data) => {
        this.tasks = data;
        this.applyFilters();
      },
      error: (err) => {
        console.error('Error loading tasks', err);
        this.feedbackService.showError('Error loading tasks');
      }
    });
  }

  loadVesselVisits(): void {
    this.vesselVisitService.getAll().subscribe({
      next: (data) => {
        this.vesselVisits = data;
      },
      error: (err) => {
        console.error('Error loading vessel visits', err);
        // Don't show error to user as this is just for filtering
      }
    });
  }

  applyFilters(): void {
    this.filteredTasks = this.tasks.filter(task => {
      const matchesVesselVisit = this.filterVesselVisitId ? task.vesselVisitId.toString().includes(this.filterVesselVisitId) : true;
      const matchesTeam = this.filterResponsibleTeam ? task.responsibleTeam.toLowerCase().includes(this.filterResponsibleTeam.toLowerCase()) : true;

      let matchesDate = true;
      if (this.filterStartDate) {
        matchesDate = matchesDate && new Date(task.startTime) >= new Date(this.filterStartDate);
      }
      if (this.filterEndDate) {
        matchesDate = matchesDate && new Date(task.startTime) <= new Date(this.filterEndDate);
      }

      return matchesVesselVisit && matchesTeam && matchesDate;
    });
  }

  clearFilters(): void {
    this.filterVesselVisitId = '';
    this.filterResponsibleTeam = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.applyFilters();
  }

  startTask(id: string): void {
    this.taskService.start(id).subscribe({
      next: () => {
        this.feedbackService.showSuccess('Task started successfully');
        this.loadTasks();
      },
      error: (err) => {
        console.error('Error starting task', err);
        this.feedbackService.showError('Error starting task');
      }
    });
  }

  cancelTask(id: string): void {
    if (confirm('Are you sure you want to cancel this task?')) {
      this.taskService.cancel(id).subscribe({
        next: () => {
          this.feedbackService.showSuccess('Task cancelled successfully');
          this.loadTasks();
        },
        error: (err) => {
          console.error('Error cancelling task', err);
          this.feedbackService.showError('Error cancelling task');
        }
      });
    }
  }

  completeTask(id: string): void {
    const endTime = new Date().toISOString(); // Default to now, or ask user
    this.taskService.complete(id, endTime).subscribe({
      next: () => {
        this.feedbackService.showSuccess('Task completed successfully');
        this.loadTasks();
      },
      error: (err) => {
        console.error('Error completing task', err);
        this.feedbackService.showError('Error completing task');
      }
    });
  }
}
