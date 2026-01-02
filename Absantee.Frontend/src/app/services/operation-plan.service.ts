import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  OperationPlan,
  UpdateOperationPlanRequest,
  ValidationResult,
  ChangeLog
} from '../models/operation-plan.model';

@Injectable({
  providedIn: 'root'
})
export class OperationPlanService {
  private baseUrl = `${environment.oemApiBaseUrl}/api/operation-plans`;

  constructor(private http: HttpClient) {}

  /**
   * Get all Operation Plans
   */
  getAll(): Observable<OperationPlan[]> {
    return this.http.get<OperationPlan[]>(this.baseUrl);
  }

  /**
   * Get Operation Plan by VVN ID
   */
  getByVvnId(vvnId: number): Observable<OperationPlan> {
    return this.http.get<OperationPlan>(`${this.baseUrl}/${vvnId}`);
  }

  /**
   * Update Operation Plan for a given VVN
   * US 4.1.4 - Main method for manual updates
   */
  updateOperationPlan(
    vvnId: number,
    request: UpdateOperationPlanRequest,
    force: boolean = false
  ): Observable<OperationPlan> {
    const params = force ? new HttpParams().set('force', 'true') : undefined;

    return this.http.put<OperationPlan>(
      `${this.baseUrl}/${vvnId}`,
      request,
      { params }
    );
  }

  /**
   * Validate changes before applying them
   */
  validateChanges(
    vvnId: number,
    request: UpdateOperationPlanRequest
  ): Observable<ValidationResult> {
    return this.http.post<ValidationResult>(
      `${this.baseUrl}/${vvnId}/validate`,
      request
    );
  }

  /**
   * Get change logs for an Operation Plan
   */
  getChangeLogs(vvnId: number): Observable<ChangeLog[]> {
    return this.http.get<ChangeLog[]>(`${this.baseUrl}/${vvnId}/change-logs`);
  }

  /**
   * Get available cranes for assignment
   */
  getAvailableCranes(startTime: string, endTime: string): Observable<any[]> {
    const params = new HttpParams()
      .set('startTime', startTime)
      .set('endTime', endTime);

    return this.http.get<any[]>(`${this.baseUrl}/available-cranes`, { params });
  }

  /**
   * Get available staff for assignment
   */
  getAvailableStaff(startTime: string, endTime: string): Observable<any[]> {
    const params = new HttpParams()
      .set('startTime', startTime)
      .set('endTime', endTime);

    return this.http.get<any[]>(`${this.baseUrl}/available-staff`, { params });
  }

  /**
   * Create a new Operation Plan
   */
  create(plan: OperationPlan): Observable<OperationPlan> {
    return this.http.post<OperationPlan>(this.baseUrl, plan);
  }

  /**
   * Delete an Operation Plan
   */
  delete(vvnId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${vvnId}`);
  }
}

