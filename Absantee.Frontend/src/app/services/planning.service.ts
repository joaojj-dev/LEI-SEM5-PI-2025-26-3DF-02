import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PlanningService {
  private baseUrl = 'http://localhost:5001/api/Planning';

  constructor(private http: HttpClient) {}

  computeSchedule(request: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/compute`, request);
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
