import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  OperationPlanPayload,
  OperationPlanResponse,
  OperationPlanUpdateRequest,
  UpdateResponse,
  ResourceUtilizationQuery,
  ResourceUtilizationData
} from '../models/operation-plan';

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

  getOperationPlanById(id: string): Observable<OperationPlanResponse> {
    return this.http.get<OperationPlanResponse>(`${this.baseUrl}/operation-plans/${id}`);
  }

  updateOperationPlan(id: string, payload: OperationPlanUpdateRequest): Observable<UpdateResponse> {
    return this.http.put<UpdateResponse>(`${this.baseUrl}/operation-plans/${id}`, payload);
  }

  deleteOperationPlan(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/operation-plans/${id}`);
  }

  getVvnsWithoutPlans(filters?: { from?: string; to?: string }): Observable<VvnWithoutPlan[]> {
    const params: any = {};
    if (filters?.from) params.from = filters.from;
    if (filters?.to) params.to = filters.to;
    return this.http.get<VvnWithoutPlan[]>(`${this.baseUrl}/vessel-visit-notifications/missing-plans`, { params });
  }

  regeneratePlansForDate(payload: RegeneratePlansRequest): Observable<RegenerateResponse> {
    return this.http.post<RegenerateResponse>(`${this.baseUrl}/operation-plans/regenerate-for-date`, payload);
  }

  getResourceUtilization(query: ResourceUtilizationQuery): Observable<ResourceUtilizationData[]> {
    const params: any = {
      fromDate: query.fromDate,
      toDate: query.toDate
    };
    if (query.resourceType) params.resourceType = query.resourceType;
    if (query.resourceId) params.resourceId = query.resourceId;
    return this.http.get<ResourceUtilizationData[]>(`${this.baseUrl}/resource-utilization`, { params });
  }
}

export interface VvnWithoutPlan {
  vvnId: number;
  vesselId: number;
  vesselName: string;
  estimatedArrival: string;
  estimatedDeparture: string;
  targetDate: string;
  status: string;
  preferredDockId: number;
}

export interface RegeneratePlansRequest {
  targetDate: string;
  algorithm?: string;
  timeLimitSeconds?: number;
  createdBy?: string;
  geneticParameters?: {
    populationSize: number;
    generations: number;
    mutationRate: number;
    crossoverRate: number;
    timeBudgetSeconds: number;
    mode?: string;
  };
}

export interface RegenerateResponse {
  message: string;
  deletedCount: number;
  plan: OperationPlanResponse;
}
