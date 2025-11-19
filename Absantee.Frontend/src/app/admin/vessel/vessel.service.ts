import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Vessel } from './vessel.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class VesselService {
  private base = `${environment.apiUrl}/vessels`;

  constructor(private http: HttpClient) {}

  // List: backend returns array; supports client-side search
  list(skip = 0, take = 50, search?: string): Observable<Vessel[]> {
    console.log('[VesselService] GET', this.base);
    return this.http.get<any[]>(this.base).pipe(
      map(arr => {
        console.log('[VesselService] Received', arr.length, 'vessels from backend');
        return arr.map(d => this.mapDtoToModel(d)).filter(v => {
          if (!search || search.trim().length === 0) return true;
          const s = search.toLowerCase();
          return v.name?.toLowerCase().includes(s) ||
                 v.imoNumber?.toLowerCase().includes(s) ||
                 v.type?.toLowerCase().includes(s) ||
                 v.operator?.toLowerCase().includes(s);
        });
      })
    );
  }

  get(id: string): Observable<Vessel> {
    console.log('[VesselService] GET', `${this.base}/${id}`);
    return this.http.get<any>(`${this.base}/${encodeURIComponent(id)}`).pipe(
      map(d => this.mapDtoToModel(d))
    );
  }

  create(v: any): Observable<Vessel> {
    console.log('[VesselService] POST', this.base, v);
    return this.http.post<any>(this.base, v).pipe(
      map(d => this.mapDtoToModel(d))
    );
  }

  // Backend exposes PUT /api/vessels/{id}
  update(id: number, v: any): Observable<void> {
    console.log('[VesselService] PUT', `${this.base}/${id}`, v);
    return this.http.put<void>(`${this.base}/${id}`, v);
  }

  delete(id: number): Observable<void> {
    console.log('[VesselService] DELETE', `${this.base}/${id}`);
    return this.http.delete<void>(`${this.base}/${encodeURIComponent(String(id))}`);
  }

  private mapDtoToModel(d: any): Vessel {
    if (!d) return {} as Vessel;
    return {
      id: d.id ?? d.Id,
      imoNumber: d.imoNumber ?? d.ImoNumber,
      name: d.name ?? d.Name,
      type: d.type ?? d.Type,
      operator: d.operator ?? d.Operator
    } as Vessel;
  }
}

