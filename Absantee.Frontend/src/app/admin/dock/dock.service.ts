import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface DockDto {
  id: number;
  name: string;
  location: string;
  length: number;
  depth: number;
  maxDraft: number;
  allowedVesselTypeNames?: string[];
  createdTime?: string;
  updatedTime?: string;
}

@Injectable({ providedIn: 'root' })
export class DockService {
  private base = `${environment.apiUrl}/dock`;

  constructor(private http: HttpClient) {}

  /**
   * List docks with optional server-side filters (name, location, vessel type)
   */
  list(filters?: { name?: string; location?: string; vesselTypeName?: string }): Observable<DockDto[]> {
    const hasFilters = !!(filters?.name || filters?.location || filters?.vesselTypeName);
    if (hasFilters) {
      let params = new HttpParams();
      if (filters?.name) params = params.set('name', filters.name);
      if (filters?.location) params = params.set('location', filters.location);
      if (filters?.vesselTypeName) params = params.set('vesselTypeName', filters.vesselTypeName);

      return this.http.get<any[]>(`${this.base}/search`, { params }).pipe(
        map(arr => arr.map(d => this.mapDock(d)))
      );
    }

    return this.http.get<any[]>(this.base).pipe(
      map(arr => arr.map(d => this.mapDock(d)))
    );
  }

  /** Legacy helper kept for existing callers */
  getAll(): Observable<DockDto[]> {
    return this.list();
  }

  getById(id: number): Observable<DockDto> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(d => this.mapDock(d)));
  }

  create(payload: any): Observable<DockDto> {
    return this.http.post<any>(this.base, payload).pipe(map(d => this.mapDock(d)));
  }

  update(id: number, payload: any): Observable<DockDto> {
    return this.http.put<any>(`${this.base}/${id}`, payload).pipe(map(d => this.mapDock(d)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  private mapDock(d: any): DockDto {
    if (!d) return {} as DockDto;
    return {
      id: d.id ?? d.Id,
      name: d.name ?? d.Name,
      location: d.location ?? d.Location,
      length: d.length ?? d.Length,
      depth: d.depth ?? d.Depth,
      maxDraft: d.maxDraft ?? d.MaxDraft,
      allowedVesselTypeNames: d.allowedVesselTypeNames ?? d.AllowedVesselTypeNames ?? [],
      createdTime: d.createdTime ?? d.CreatedTime,
      updatedTime: d.updatedTime ?? d.UpdatedTime
    };
  }
}
