import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type DataRightsRequestType = 'Access' | 'Rectification' | 'Deletion';

export interface CreateDataRightsRequest {
  requestType: DataRightsRequestType;
  requestedFields?: string;
  additionalDetails?: string;
  contactEmail?: string;
  contactName?: string;
  format?: string;
}

export interface DataRightsRequest {
  id: number;
  requestType: DataRightsRequestType;
  requestedFields?: string;
  additionalDetails?: string;
  status: string;
  createdAt: string;
  acknowledgedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataRightsService {
  private base = `${environment.apiUrl}/data-rights`;

  constructor(private http: HttpClient) {}

  createUserRequest(dto: CreateDataRightsRequest): Observable<DataRightsRequest> {
    return this.http.post<DataRightsRequest>(`${this.base}/request`, dto);
  }

  createNonUserRequest(dto: CreateDataRightsRequest): Observable<DataRightsRequest> {
    return this.http.post<DataRightsRequest>(`${this.base}/non-user-request`, dto);
  }

  getMyRequests(): Observable<DataRightsRequest[]> {
    return this.http.get<DataRightsRequest[]>(`${this.base}/me`);
  }

  exportMyData(format: 'json' | 'pdf' = 'json'): Observable<Blob> {
    return this.http.get(`${this.base}/export?format=${format}`, { responseType: 'blob' });
  }
}
