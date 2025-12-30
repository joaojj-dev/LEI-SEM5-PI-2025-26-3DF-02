import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OemService } from '../services/oem.service';
import { ResourceUtilizationData, ResourceUtilizationQuery } from '../models/operation-plan';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { Platform } from '@angular/cdk/platform';

export const DD_MM_YYYY_Format = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
  selector: 'app-resource-utilization',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatTableModule, MatProgressSpinnerModule, MatExpansionModule, MatIconModule, MatMenuModule, MatDatepickerModule, MatNativeDateModule],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'pt-PT' },
    { provide: MAT_DATE_FORMATS, useValue: DD_MM_YYYY_Format }
  ],
  templateUrl: './resource-utilization.component.html',
  styleUrls: ['./resource-utilization.component.css']
})
export class ResourceUtilizationComponent implements OnInit {
  query: { fromDate: Date | null, toDate: Date | null, resourceType: string | undefined, resourceId: string | undefined } = {
    fromDate: null,
    toDate: null,
    resourceType: undefined,
    resourceId: undefined
  };
  utilizationData: ResourceUtilizationData[] = [];
  loading = false;
  displayedColumns: string[] = ['resourceType', 'resourceName', 'numberOfOperations', 'totalAllocatedHours', 'actions'];
  resourceTypes = [{ value: undefined, label: 'All Resources' }, { value: 'crane', label: 'Cranes' }, { value: 'dock', label: 'Docks' }, { value: 'staff', label: 'Staff' }, { value: 'storage', label: 'Storage Areas' }];

  constructor(private oemService: OemService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    // Set default date range to last 90 days for better chance of finding data
    const today = new Date();
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(today.getDate() - 90);
    this.query.fromDate = ninetyDaysAgo;
    this.query.toDate = today;
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  searchUtilization(): void {
    if (!this.query.fromDate || !this.query.toDate) {
      this.snackBar.open('Please select both dates', 'Close', { duration: 3000 });
      return;
    }
    this.loading = true;

    // Convert Date objects to string format for API
    const apiQuery: ResourceUtilizationQuery = {
      fromDate: this.formatDate(this.query.fromDate),
      toDate: this.formatDate(this.query.toDate),
      resourceType: this.query.resourceType as 'crane' | 'dock' | 'staff' | 'storage' | undefined,
      resourceId: this.query.resourceId
    };

    this.oemService.getResourceUtilization(apiQuery).subscribe({
      next: (data) => {
        this.utilizationData = data;
        this.loading = false;
        const message = data.length ? `Found ${data.length} resource(s)` : 'No data found';
        this.snackBar.open(message, 'Close', { duration: 2000 });
      },
      error: (err) => {
        console.error('Error fetching resource utilization:', err);
        this.loading = false;
        let errorMsg = 'Failed to load data';
        if (err.status === 0) {
          errorMsg = 'Cannot connect to OEM API. Make sure Docker containers are running (docker compose up -d)';
        } else if (err.status === 401 || err.status === 403) {
          errorMsg = 'Authentication error. Please login again.';
        } else if (err.error?.message) {
          errorMsg = err.error.message;
        }
        this.snackBar.open(errorMsg, 'Close', { duration: 6000 });
      }
    });
  }

  resetFilters(): void {
    const today = new Date();
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(today.getDate() - 90);
    this.query = { fromDate: ninetyDaysAgo, toDate: today, resourceType: undefined, resourceId: undefined };
    this.utilizationData = [];
  }
  getTotalOperations(): number {
    return this.utilizationData.reduce((sum, item) => sum + item.numberOfOperations, 0);
  }
  getTotalHours(): number {
    return this.utilizationData.reduce((sum, item) => sum + item.totalAllocatedHours, 0);
  }
  formatMinutes(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return `${h}h ${m}m`;
  }

  formatDateDisplay(date: Date | null): string {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  formatDateTime(dt: string): string {
    if (!dt) return '-';
    const date = new Date(dt);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return `${day}-${month}-${year} ${time}`;
  }
  getResourceTypeLabel(type: string): string {
    const labels: any = { crane: 'Crane', dock: 'Dock', staff: 'Staff', storage: 'Storage Area' };
    return labels[type] || type;
  }
}
