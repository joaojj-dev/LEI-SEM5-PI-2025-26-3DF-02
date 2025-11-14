import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PlanningRequest } from '../models/planning-request';
import { PlanningResponse } from '../models/planning-response';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PlanningService {
  private readonly baseUrl = environment.planningApiBaseUrl;

  constructor(private http: HttpClient) {}

  computeDailySchedule(
    targetDate: Date,
    options?: { resourceIds?: string[]; staffIds?: string[]; constraints?: Record<string, any> }
  ): Observable<PlanningResponse> {
    const start = new Date(Date.UTC(
      targetDate.getUTCFullYear(),
      targetDate.getUTCMonth(),
      targetDate.getUTCDate(), 0, 0, 0, 0));
    const end = new Date(Date.UTC(
      targetDate.getUTCFullYear(),
      targetDate.getUTCMonth(),
      targetDate.getUTCDate(), 23, 59, 59, 999));

    const req: PlanningRequest = {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      resourceIds: options?.resourceIds ?? [],
      staffIds: options?.staffIds ?? [],
      constraints: options?.constraints ?? {}
    };

    return this.http.post<PlanningResponse>(`${this.baseUrl}/api/planning/compute`, req);
  }

  computeSchedule(request: PlanningRequest): Observable<PlanningResponse> {
    return this.http.post<PlanningResponse>(`${this.baseUrl}/api/planning/compute`, request);
  }
}
