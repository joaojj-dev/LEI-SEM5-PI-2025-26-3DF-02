import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Qualification {
  id: number;
  code: string;
  name: string;
  description?: string;
  createdTime?: string;
  updatedTime?: string;
}

@Injectable({ providedIn: 'root' })
export class QualificationService {
  private base = `${environment.apiUrl}/qualifications`;

  constructor(private http: HttpClient) {}

  list(search?: string): Observable<Qualification[]> {
    if (search && search.trim()) {
      const params = new HttpParams().set('q', search);
      return this.http.get<any[]>(`${this.base}/search`, { params }).pipe(map(arr => arr.map(d => this.map(d))));
    }
    return this.http.get<any[]>(this.base).pipe(map(arr => arr.map(d => this.map(d))));
  }

  create(payload: any): Observable<Qualification> {
    return this.http.post<any>(this.base, payload).pipe(map(d => this.map(d)));
  }

  update(code: string, payload: any): Observable<void> {
    return this.http.put<void>(`${this.base}/${encodeURIComponent(code)}`, payload);
  }

  delete(code: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${encodeURIComponent(code)}`);
  }

  private map(d: any): Qualification {
    if (!d) return {} as Qualification;
    return {
      id: d.id ?? d.Id,
      code: d.code ?? d.Code,
      name: d.name ?? d.Name,
      description: d.description ?? d.Description,
      createdTime: d.createdTime ?? d.CreatedTime,
      updatedTime: d.updatedTime ?? d.UpdatedTime
    };
  }
}
