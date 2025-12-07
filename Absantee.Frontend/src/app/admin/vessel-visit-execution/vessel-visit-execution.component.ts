import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VesselVisitExecution } from './vessel-visit-execution.model';
import { VesselVisitExecutionService } from './vessel-visit-execution.service';

@Component({
  selector: 'app-vessel-visit-execution',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vessel-visit-execution.component.html',
  styleUrls: ['./vessel-visit-execution.component.css']
})
export class VesselVisitExecutionComponent implements OnInit {
  vesselVisitExecutions: VesselVisitExecution[] = [];
  filteredExecutions: VesselVisitExecution[] = [];
  loading = false;
  error: string | null = null;

  // Filters
  searchTerm = '';
  statusFilter = '';
  vesselFilter = '';

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;

  // Sorting
  sortField: keyof VesselVisitExecution = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';

  constructor(
    private vveService: VesselVisitExecutionService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadVesselVisitExecutions();
  }

  loadVesselVisitExecutions(): void {
    this.loading = true;
    this.error = null;

    this.vveService.getAll().subscribe({
      next: (data) => {
        this.vesselVisitExecutions = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        // Just log the error, don't show error message to user
        console.error('Error loading VVEs:', err);
        this.vesselVisitExecutions = [];
        this.filteredExecutions = [];
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.filteredExecutions = this.vesselVisitExecutions.filter(vve => {
      const matchesSearch = !this.searchTerm ||
        vve.vveId.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        vve.vesselName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        vve.vesselId.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus = !this.statusFilter || vve.status === this.statusFilter;
      const matchesVessel = !this.vesselFilter || vve.vesselId === this.vesselFilter;

      return matchesSearch && matchesStatus && matchesVessel;
    });

    this.sortExecutions();
  }

  sortExecutions(): void {
    this.filteredExecutions.sort((a, b) => {
      const aValue = a[this.sortField];
      const bValue = b[this.sortField];

      if (aValue === undefined || bValue === undefined) return 0;

      let comparison = 0;
      if (aValue < bValue) comparison = -1;
      if (aValue > bValue) comparison = 1;

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  setSortField(field: keyof VesselVisitExecution): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.sortExecutions();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.vesselFilter = '';
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onStatusFilterChange(): void {
    this.applyFilters();
  }

  getUniqueVessels(): string[] {
    return [...new Set(this.vesselVisitExecutions.map(vve => vve.vesselId))].sort();
  }

  getUniqueStatuses(): string[] {
    return [...new Set(this.vesselVisitExecutions.map(vve => vve.status))].sort();
  }

  getPaginatedExecutions(): VesselVisitExecution[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredExecutions.slice(startIndex, startIndex + this.itemsPerPage);
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredExecutions.length / this.itemsPerPage);
  }

  goToPage(page: number): void {
    this.currentPage = page;
  }

  nextPage(): void {
    if (this.currentPage < this.getTotalPages()) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  createNew(): void {
    this.router.navigate(['/admin/vessel-visit-execution/create']);
  }

  viewDetails(vve: VesselVisitExecution): void {
    this.router.navigate(['/admin/vessel-visit-execution/view', vve.id]);
  }

  editExecution(vve: VesselVisitExecution): void {
    this.router.navigate(['/admin/vessel-visit-execution/edit', vve.id]);
  }

  deleteExecution(vve: VesselVisitExecution): void {
    if (confirm(`Are you sure you want to delete VVE ${vve.vveId}?`)) {
      this.vveService.delete(vve.id).subscribe({
        next: () => {
          this.loadVesselVisitExecutions();
        },
        error: (err) => {
          alert('Failed to delete VVE. Please try again.');
          console.error('Error deleting VVE:', err);
        }
      });
    }
  }

  completeExecution(vve: VesselVisitExecution): void {
    if (confirm(`Mark VVE ${vve.vveId} as completed?`)) {
      this.vveService.updateStatus(vve.id, 'Completed').subscribe({
        next: () => {
          this.loadVesselVisitExecutions();
        },
        error: (err) => {
          alert('Failed to update VVE status. Please try again.');
          console.error('Error updating VVE status:', err);
        }
      });
    }
  }

  cancelExecution(vve: VesselVisitExecution): void {
    if (confirm(`Cancel VVE ${vve.vveId}?`)) {
      this.vveService.updateStatus(vve.id, 'Cancelled').subscribe({
        next: () => {
          this.loadVesselVisitExecutions();
        },
        error: (err) => {
          alert('Failed to cancel VVE. Please try again.');
          console.error('Error cancelling VVE:', err);
        }
      });
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'In Progress': return 'status-in-progress';
      case 'Completed': return 'status-completed';
      case 'Cancelled': return 'status-cancelled';
      default: return '';
    }
  }
}

