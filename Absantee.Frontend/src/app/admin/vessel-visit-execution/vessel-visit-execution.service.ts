import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { VesselVisitExecution, CreateVesselVisitExecutionRequest } from './vessel-visit-execution.model';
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

  getAll(): Observable<VesselVisitExecution[]> {
    return this.http.get<VesselVisitExecution[]>(this.apiUrl, { headers: this.getHeaders() })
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

  updateStatus(id: string, status: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, { status }, { headers: this.getHeaders() })
      .pipe(
        tap(() => console.log('Updated VVE status:', id, status)),
        catchError(this.handleError)
      );
  }

  private handleError(error: any): Observable<never> {
    console.error('An error occurred:', error);
    return throwError(() => error);
  }
}

