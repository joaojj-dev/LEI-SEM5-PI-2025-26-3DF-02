import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PlanningRequest } from '../models/planning-request';
import { PlanningResponse } from '../models/planning-response';

@Injectable({
  providedIn: 'root'
})
export class PlanningService {
  private baseUrl = `${environment.planningApiBaseUrl}/api/Planning`;

  constructor(private http: HttpClient) {}

  computeSchedule(request: PlanningRequest): Observable<PlanningResponse> {
    return this.http.post<PlanningResponse>(`${this.baseUrl}/compute`, request);
  }

  rebalanceSchedule(request: PlanningRequest): Observable<PlanningResponse> {
    return this.http.post<PlanningResponse>(`${this.baseUrl}/rebalance`, request);
  }

  confirmRebalance(planId: string, assignments: any[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/rebalance/confirm`, { planId, assignments });
  }

  getVessels(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/vessels`);
  }

  getDocks(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/docks`);
  }

  getStorageAreas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/storage-areas`);
  }

  getCranes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/cranes`);
  }

  getStaff(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/staff`);
  }
}
