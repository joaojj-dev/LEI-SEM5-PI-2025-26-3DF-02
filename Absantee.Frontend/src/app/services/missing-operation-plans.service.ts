import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface VVNWithoutPlan {
  id: number;
  vesselId: string;
  vesselName: string;
  expectedArrival: string;
  expectedDeparture: string;
  berth: string;
  status: string;
}

export interface RegeneratePlansRequest {
  date: string;
  algorithm: string;
  author: string;
  overwriteExisting: boolean;
}

export interface RegenerationResult {
  plansGenerated: number;
  algorithm: string;
  regenerationDate: string;
  warnings?: string[];
}

export interface ExistingPlansInfo {
  existingPlansCount: number;
  totalVVNsCount: number;
  missingPlansCount: number;
  hasMissingPlans: boolean;
}

export interface RegenerationHistoryEntry {
  date: string;
  algorithm: string;
  author: string;
  plansGenerated: number;
  regeneratedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class MissingOperationPlansService {
  private baseUrl = `${environment.oemApiBaseUrl}/operation-plans`;

  constructor(private http: HttpClient) {}

  /**
   * Get all VVNs without operation plans
   * @param date Optional date filter (YYYY-MM-DD)
   */
  getMissingPlans(date?: string): Observable<VVNWithoutPlan[]> {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }
    return this.http.get<VVNWithoutPlan[]>(`${this.baseUrl}/missing`, { params });
  }

  /**
   * Get count of missing plans
   * @param date Optional date filter
   */
  getMissingPlansCount(date?: string): Observable<{ count: number }> {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }
    return this.http.get<{ count: number }>(`${this.baseUrl}/missing/count`, { params });
  }

  /**
   * Regenerate operation plans for a specific day
   * @param request Regeneration request with date, algorithm, author, and overwrite flag
   */
  regeneratePlansForDay(request: RegeneratePlansRequest): Observable<RegenerationResult> {
    return this.http.post<RegenerationResult>(`${this.baseUrl}/regenerate`, request);
  }

  /**
   * Check existing plans count for a date
   * @param date Date to check (YYYY-MM-DD)
   */
  checkExistingPlans(date: string): Observable<ExistingPlansInfo> {
    const params = new HttpParams().set('date', date);
    return this.http.get<ExistingPlansInfo>(`${this.baseUrl}/check-existing`, { params });
  }

  /**
   * Get regeneration history
   * @param startDate Optional start date filter
   * @param endDate Optional end date filter
   */
  getRegenerationHistory(startDate?: string, endDate?: string): Observable<RegenerationHistoryEntry[]> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate);
    }
    if (endDate) {
      params = params.set('endDate', endDate);
    }
    return this.http.get<RegenerationHistoryEntry[]>(`${this.baseUrl}/regeneration-history`, { params });
  }
}

