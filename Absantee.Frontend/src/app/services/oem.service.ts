import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { OperationPlanPayload, OperationPlanResponse } from '../models/operation-plan';

@Injectable({
  providedIn: 'root'
})
export class OemService {
  private baseUrl = `${environment.oemApiBaseUrl}/api`;

  constructor(private http: HttpClient) {}

  createOperationPlan(payload: OperationPlanPayload): Observable<OperationPlanResponse> {
    return this.http.post<OperationPlanResponse>(`${this.baseUrl}/operation-plans`, payload);
  }

  getOperationPlans(filters?: { from?: string; to?: string; vesselId?: string }): Observable<OperationPlanResponse[]> {
    const params: any = {};
    if (filters?.from) params.from = filters.from;
    if (filters?.to) params.to = filters.to;
    if (filters?.vesselId) params.vesselId = filters.vesselId;
    return this.http.get<OperationPlanResponse[]>(`${this.baseUrl}/operation-plans`, { params });
  }
}
