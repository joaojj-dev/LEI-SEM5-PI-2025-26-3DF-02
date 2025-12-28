import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { IncidentType, IncidentTypeRequest, IncidentTypeUpdateRequest } from './incident-type.model';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class IncidentTypeService {
  private apiUrl = `${environment.oemApiBaseUrl}/api/incident-types`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getAccessToken() || localStorage.getItem('access_token') || '';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return new HttpHeaders(headers);
  }

  getAll(filters?: { parentId?: string; rootsOnly?: boolean }): Observable<IncidentType[]> {
    let params = new HttpParams();
    if (filters?.parentId) params = params.set('parentId', filters.parentId);
    if (filters?.rootsOnly) params = params.set('rootsOnly', 'true');

    return this.http.get<IncidentType[]>(this.apiUrl, { headers: this.getHeaders(), params })
      .pipe(
        tap(items => console.log('[IncidentTypeService] fetched', items.length, 'items')),
        catchError(this.handleError)
      );
  }

  getById(id: string): Observable<IncidentType> {
    return this.http.get<IncidentType>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  create(request: IncidentTypeRequest): Observable<IncidentType> {
    return this.http.post<IncidentType>(this.apiUrl, request, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  update(code: string, request: IncidentTypeUpdateRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/code/${code}`, request, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  delete(code: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${code}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('[IncidentTypeService] error', error);
    return throwError(() => error);
  }
}
