import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ResourceAllocationQuery {
  resourceType: 'crane' | 'dock' | 'staff';
  resourceId: string;
  startDate: string;
  endDate: string;
  includeBreakdown?: boolean;
}

export interface ResourceAllocationResult {
  resourceType: string;
  resourceId: string;
  totalAllocatedTime: number;
  operationCount: number;
  utilizationRate?: number;
  period: {
    startDate: string;
    endDate: string;
  };
  unit: string;
  onlySavedPlans: boolean;
  breakdown?: AllocationBreakdown[];
}

export interface AllocationBreakdown {
  vvnId: number;
  vesselName: string;
  allocatedTime: number;
  startTime: string;
  endTime: string;
}

export interface ResourceSummary {
  resourceId: string;
  resourceName?: string;
  totalAllocatedTime: number;
  operationCount: number;
  utilizationRate: number;
  workloadStatus: 'Normal' | 'Overloaded' | 'Underutilized';
  previousPeriodTime?: number;
  changePercentage?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ResourceAllocationService {
  private baseUrl = `${environment.oemApiBaseUrl}/resources`;

  constructor(private http: HttpClient) {}

  /**
   * Get resource allocation for a specific resource
   */
  getResourceAllocation(query: ResourceAllocationQuery): Observable<ResourceAllocationResult> {
    let params = new HttpParams()
      .set('type', query.resourceType)
      .set('id', query.resourceId)
      .set('startDate', query.startDate)
      .set('endDate', query.endDate);

    if (query.includeBreakdown) {
      params = params.set('includeBreakdown', 'true');
    }

    return this.http.get<ResourceAllocationResult>(`${this.baseUrl}/allocation`, { params });
  }

  /**
   * Get summary of all resources of a type
   */
  getAllResourcesSummary(
    resourceType: 'crane' | 'dock' | 'staff',
    startDate: string,
    endDate: string,
    compareToPrevious?: boolean
  ): Observable<ResourceSummary[]> {
    let params = new HttpParams()
      .set('type', resourceType)
      .set('startDate', startDate)
      .set('endDate', endDate);

    if (compareToPrevious) {
      params = params.set('compareToPrevious', 'true');
    }

    return this.http.get<ResourceSummary[]>(`${this.baseUrl}/allocation/summary`, { params });
  }

  /**
   * Export resource allocation data
   */
  exportResourceAllocation(
    resourceType: 'crane' | 'dock' | 'staff',
    startDate: string,
    endDate: string,
    format: 'csv' | 'pdf'
  ): Observable<Blob> {
    const params = new HttpParams()
      .set('type', resourceType)
      .set('startDate', startDate)
      .set('endDate', endDate)
      .set('format', format);

    return this.http.get(`${this.baseUrl}/allocation/export`, {
      params,
      responseType: 'blob'
    });
  }
}

