import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import {
  VesselVisitExecution,
  CreateVesselVisitExecutionRequest,
  CompleteVesselVisitExecutionRequest
} from './vessel-visit-execution.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VesselVisitExecutionService {
  private apiUrl = `${environment.oemApiBaseUrl}/api/vessel-visit-executions`; // OEM Backend URL (port 5010)

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAll(filters?: { from?: string; to?: string; vessel?: string; status?: string }): Observable<VesselVisitExecution[]> {
    let params = new HttpParams();
    if (filters?.from) params = params.set('from', filters.from);
    if (filters?.to) params = params.set('to', filters.to);
    if (filters?.vessel) params = params.set('vessel', filters.vessel);
    if (filters?.status) params = params.set('status', filters.status);

    return this.http.get<VesselVisitExecution[]>(this.apiUrl, { headers: this.getHeaders(), params })
      .pipe(
        tap(vves => console.log('Fetched VVEs:', vves)),
        catchError(this.handleError)
      );
  }

  getById(id: string): Observable<VesselVisitExecution> {
    return this.http.get<VesselVisitExecution>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(
        tap(vve => console.log('Fetched VVE:', vve)),
        catchError(this.handleError)
      );
  }

  create(request: CreateVesselVisitExecutionRequest): Observable<VesselVisitExecution> {
    return this.http.post<VesselVisitExecution>(this.apiUrl, request, { headers: this.getHeaders() })
      .pipe(
        tap(vve => console.log('Created VVE:', vve)),
        catchError(this.handleError)
      );
  }

  update(id: string, request: Partial<VesselVisitExecution>): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, request, { headers: this.getHeaders() })
      .pipe(
        tap(() => console.log('Updated VVE:', id)),
        catchError(this.handleError)
      );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(
        tap(() => console.log('Deleted VVE:', id)),
        catchError(this.handleError)
      );
  }

  complete(id: string, request: CompleteVesselVisitExecutionRequest): Observable<VesselVisitExecution> {
    return this.http.post<VesselVisitExecution>(`${this.apiUrl}/${id}/complete`, request, { headers: this.getHeaders() })
      .pipe(
        tap(() => console.log('Completed VVE:', id)),
        catchError(this.handleError)
      );
  }

  // US 4.1.9: Get planned operations from VVN cargo manifest
  getPlannedOperationsFromVVN(vvnId: number): Observable<any[]> {
    const vvnUrl = `${environment.apiUrl}/VesselVisitNotification`;
    return this.http.get<any>(`${vvnUrl}/${vvnId}`, { headers: this.getHeaders() }).pipe(
      map((vvn: any) => {
        const manifest = vvn.cargoManifest || vvn.CargoManifest || {};
        const containersToUnload = manifest.containersToUnload || manifest.ContainersToUnload || [];
        const containersToLoad = manifest.containersToLoad || manifest.ContainersToLoad || [];
        const operations: any[] = [];

        // Convert containers to unload into operations
        containersToUnload.forEach((container: any) => {
          operations.push({
            id: `unload-${container.containerId}`,
            plannedOperationId: container.plannedOperationId,
            operationType: 'UNLOAD',
            containerId: container.containerId,
            containerType: container.type,
            weightKg: container.weightKg,
            bay: container.bay,
            row: container.row,
            tier: container.tier,
            status: container.status || 'planned',
            plannedStartTime: container.plannedStartTime,
            plannedEndTime: container.plannedEndTime
          });
        });

        // Convert containers to load into operations
        containersToLoad.forEach((container: any) => {
          operations.push({
            id: `load-${container.containerId}`,
            plannedOperationId: container.plannedOperationId,
            operationType: 'LOAD',
            containerId: container.containerId,
            containerType: container.type,
            weightKg: container.weightKg,
            bay: container.bay,
            row: container.row,
            tier: container.tier,
            status: container.status || 'planned',
            plannedStartTime: container.plannedStartTime,
            plannedEndTime: container.plannedEndTime
          });
        });

        return operations;
      }),
      catchError(this.handleError)
    );
  }

  // US 4.1.9: Get operations from Operation Plan by vesselId
  getOperationsFromOperationPlan(vesselId: string): Observable<any[]> {
    const oemApiUrl = `${environment.oemApiBaseUrl}/api`;
    return this.http.get<any[]>(`${oemApiUrl}/operation-plans`).pipe(
      map(plans => {
        const allOperations: any[] = [];

        plans.forEach(plan => {
          if (plan.operations && Array.isArray(plan.operations)) {
            const vesselOps = plan.operations.filter(
              (op: any) => (op.vesselId || '').toString() === (vesselId || '').toString()
            );
            vesselOps.forEach((op: any) => {
              allOperations.push({
                id: op.id || op._id,
                taskId: op.taskId,
                vesselId: op.vesselId,
                vesselName: op.vesselName,
                craneId: op.craneId,
                staffId: op.staffId,
                startTime: op.startTime,
                endTime: op.endTime,
                operationType: op.operationType,
                delayMinutes: op.delayMinutes || 0,
                status: 'planned' // Initial status
              });
            });
          }
        });

        return allOperations;
      }),
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    console.error('An error occurred:', error);
    return throwError(() => error);
  }
}
