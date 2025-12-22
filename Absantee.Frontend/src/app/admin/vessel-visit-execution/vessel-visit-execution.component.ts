import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { VesselVisitExecution } from './vessel-visit-execution.model';
import { VesselVisitExecutionService } from './vessel-visit-execution.service';
import { VesselVisitExecutionFormComponent } from './vessel-visit-execution-form.component';
import { AuthorizationService } from '../../auth/authorization.service';

@Component({
  selector: 'app-vessel-visit-execution',
  standalone: true,
  imports: [CommonModule, FormsModule, VesselVisitExecutionFormComponent],
  templateUrl: './vessel-visit-execution.component.html',
  styleUrls: ['./vessel-visit-execution.component.css']
})
export class VesselVisitExecutionComponent implements OnInit, OnDestroy {
  vesselVisitExecutions: VesselVisitExecution[] = [];
  filteredExecutions: VesselVisitExecution[] = [];
  loading = false;
  error: string | null = null;
  showCreatePanel = false;

  // Filters
  searchTerm = '';
  statusFilter = '';
  vesselFilter = '';
  fromDate = '';
  toDate = '';

  // Aggregated metric cards
  metricSummary = {
    totalTurnaround: 0,
    berthOccupancy: 0,
    waitingForBerth: 0,
    arrivalDelay: 0,
    departureDelay: 0,
    operationsDelay: 0,
    completed: 0,
    inProgress: 0
  };

  // Sorting
  sortField: keyof VesselVisitExecution = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';
  isAdmin = false;
  private roleSub?: Subscription;

  constructor(
    private vveService: VesselVisitExecutionService,
    private router: Router,
    private authorizationService: AuthorizationService
  ) { }

  ngOnInit(): void {
    this.roleSub = this.authorizationService.userRole$.subscribe(role => {
      this.isAdmin = (role?.role?.toLowerCase() === 'admin');
    });
    this.loadVesselVisitExecutions();
  }

  ngOnDestroy(): void {
    this.roleSub?.unsubscribe();
  }

  loadVesselVisitExecutions(): void {
    this.loading = true;
    this.error = null;

    const filters = {
      from: this.fromDate ? new Date(this.fromDate).toISOString() : undefined,
      to: this.toDate ? new Date(this.toDate).toISOString() : undefined,
      vessel: this.vesselFilter || undefined,
      status: this.statusFilter || undefined
    };

    this.vveService.getAll(filters).subscribe({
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
      const arrivalDate = vve.actualArrival ? new Date(vve.actualArrival).getTime() : null;
      const matchesSearch = !this.searchTerm ||
        vve.vveId.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        vve.vesselName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        vve.vesselId.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus = !this.statusFilter || vve.status === this.statusFilter;
      const matchesVessel = !this.vesselFilter ||
        vve.vesselName.toLowerCase().includes(this.vesselFilter.toLowerCase()) ||
        vve.vesselId.toLowerCase().includes(this.vesselFilter.toLowerCase());
      const matchesFrom = !this.fromDate || (arrivalDate !== null && arrivalDate >= new Date(this.fromDate).getTime());
      const matchesTo = !this.toDate || (arrivalDate !== null && arrivalDate <= new Date(this.toDate).getTime());

      return matchesSearch && matchesStatus && matchesVessel && matchesFrom && matchesTo;
    });

    this.sortExecutions();
    this.updateMetricSummary();
  }

  sortExecutions(): void {
    this.filteredExecutions.sort((a, b) => {
      const normalize = (val: any): any => {
        if (val === undefined || val === null) return null;
        if (typeof val === 'number') return val;
        const asDate = new Date(val);
        if (!isNaN(asDate.getTime())) return asDate.getTime();
        return val.toString().toLowerCase();
      };

      const aValue = normalize(a[this.sortField]);
      const bValue = normalize(b[this.sortField]);

      if (aValue === null || bValue === null) return 0;

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return this.sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }

      const comparison = aValue.toString().localeCompare(bValue.toString());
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
    this.fromDate = '';
    this.toDate = '';
    this.applyFilters();
    this.loadVesselVisitExecutions();
  }

  applyFiltersAndReload(): void {
    this.applyFilters();
    this.loadVesselVisitExecutions();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onStatusFilterChange(): void {
    this.applyFilters();
  }

  getUniqueStatuses(): string[] {
    return [...new Set(this.vesselVisitExecutions.map(vve => vve.status))].sort();
  }

  private updateMetricSummary(): void {
    const avg = (values: Array<number | null | undefined>) => {
      const valid = values.filter((v): v is number => typeof v === 'number');
      if (valid.length === 0) return 0;
      const sum = valid.reduce((acc, v) => acc + v, 0);
      return Math.round((sum / valid.length) * 10) / 10;
    };

    this.metricSummary = {
      totalTurnaround: avg(this.filteredExecutions.map(v => v.totalTurnaroundMinutes)),
      berthOccupancy: avg(this.filteredExecutions.map(v => v.berthOccupancyMinutes)),
      waitingForBerth: avg(this.filteredExecutions.map(v => v.waitingForBerthMinutes)),
      arrivalDelay: avg(this.filteredExecutions.map(v => v.arrivalDelayMinutes)),
      departureDelay: avg(this.filteredExecutions.map(v => v.departureDelayMinutes)),
      operationsDelay: avg(this.filteredExecutions.map(v => v.operationsDelayMinutes)),
      completed: this.filteredExecutions.filter(v => v.status === 'Completed').length,
      inProgress: this.filteredExecutions.filter(v => v.status === 'In Progress').length
    };
  }

  createNew(): void {
    this.toggleCreatePanel(true);
  }

  toggleCreatePanel(forceOpen?: boolean): void {
    this.showCreatePanel = forceOpen ?? !this.showCreatePanel;
  }

  handleFormSubmitted(): void {
    this.toggleCreatePanel(false);
    this.loadVesselVisitExecutions();
  }

  handleFormCancelled(): void {
    this.toggleCreatePanel(false);
  }

  viewDetails(vve: VesselVisitExecution): void {
    this.router.navigate(['/admin/vessel-visit-execution/view', vve.id]);
  }

  editExecution(vve: VesselVisitExecution): void {
    this.router.navigate(['/admin/vessel-visit-execution/edit', vve.id]);
  }

  deleteExecution(vve: VesselVisitExecution): void {
    if (!this.isAdmin) {
      alert('Only admin users can delete vessel visit executions.');
      return;
    }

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
    const unberth = prompt(
      `Enter actual unberth time for ${vve.vveId} (YYYY-MM-DDTHH:mm)`,
      this.toLocalInput(vve.actualUnberthTime || vve.actualDeparture || '')
    );
    if (!unberth) return;

    const departure = prompt(
      `Enter actual port departure for ${vve.vveId} (YYYY-MM-DDTHH:mm)`,
      this.toLocalInput(vve.actualPortDeparture || vve.actualDeparture || '')
    );
    if (!departure) return;

    const unberthDate = new Date(unberth);
    const departureDate = new Date(departure);

    if (isNaN(unberthDate.getTime()) || isNaN(departureDate.getTime())) {
      alert('Please enter valid date/time values.');
      return;
    }

    if (departureDate.getTime() < unberthDate.getTime()) {
      alert('Departure cannot be earlier than unberth time.');
      return;
    }

    const payload = {
      actualUnberthTime: unberthDate.toISOString(),
      actualPortDeparture: departureDate.toISOString()
    };

    this.vveService.complete(vve.id, payload).subscribe({
      next: () => {
        this.loadVesselVisitExecutions();
      },
      error: (err) => {
        const apiMsg = err?.error?.message || err?.error?.title || '';
        let friendly = apiMsg || 'Failed to complete VVE. Please try again.';
        if (apiMsg.toLowerCase().includes('cargo operations must be marked')) {
          friendly = 'All cargo operations must be marked as completed before closing the VVE.';
        } else if (apiMsg.toLowerCase().includes('logistics operator') || apiMsg.toLowerCase().includes('admin')) {
          friendly = 'Only Logistics Operators or Admins can complete a VVE. Please sign in with the appropriate role.';
        } else if (!apiMsg) {
          friendly = 'Failed to complete VVE. Please try again.';
        }
        alert(friendly);
        console.error('Error completing VVE:', err);
      }
    });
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

  formatMinutes(value?: number | null): string {
    if (value === null || value === undefined) return '-';
    const hours = Math.floor(value / 60);
    const minutes = Math.round(value % 60);
    if (hours === 0) return `${minutes}m`;
    return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
  }

  formatDelay(value?: number | null): string {
    if (value === null || value === undefined) return '-';
    const sign = value > 0 ? '+' : '';
    return `${sign}${Math.round(value)} min`;
  }

  stripPrefix(value: string | undefined | null, prefix: string): string {
    if (!value) return '-';
    return value.startsWith(prefix) ? value.substring(prefix.length) : value;
  }

  toLocalInput(value: string): string {
    if (!value) return '';
    const date = new Date(value);
    if (isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }
}
