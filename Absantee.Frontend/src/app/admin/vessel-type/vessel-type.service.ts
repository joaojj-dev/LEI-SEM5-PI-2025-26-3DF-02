import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { VesselType } from './vessel-type.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class VesselTypeService {
  private base = `${environment.apiUrl}/vessel-type`;

  constructor(private http: HttpClient) {}

  // List: backend returns array; supports optional search via /search endpoint
  list(skip = 0, take = 50, search?: string): Observable<VesselType[]> {
    if (search && search.trim().length > 0) {
      const params = new HttpParams().set('nameOrDescription', search);
      console.log('[VesselTypeService] GET', `${this.base}/search`, params.toString());
      return this.http.get<any[]>(`${this.base}/search`, { params }).pipe(
        map(arr => arr.map(d => this.mapDtoToModel(d)))
      );
    }
    console.log('[VesselTypeService] GET', this.base);
    return this.http.get<any[]>(this.base).pipe(
      map(arr => arr.map(d => this.mapDtoToModel(d)))
    );
  }

  get(id: string): Observable<VesselType> {
    return this.http.get<any>(`${this.base}/${encodeURIComponent(id)}`).pipe(
      map(d => this.mapDtoToModel(d))
    );
  }

  create(v: VesselType): Observable<VesselType> {
    return this.http.post<VesselType>(this.base, v);
  }

  // Backend exposes PUT /api/vessel-type/update?id={id}
  update(id: number, v: VesselType): Observable<void> {
    const params = new HttpParams().set('id', String(id));
    // Controller returns NoContent on success
    return this.http.put<void>(`${this.base}/update`, v, { params });
  }

  // Delete not implemented in controller; keep method placeholder if backend is extended later
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${encodeURIComponent(String(id))}`);
  }

  private mapDtoToModel(d: any): VesselType {
    if (!d) return {} as VesselType;
    return {
      id: d.id ?? d.Id,
      name: d.name ?? d.Name,
      description: d.description ?? d.Description,
      capacity: d.capacity ?? d.Capacity,
      maxNumberOfRows: d.maxNumberOfRows ?? d.MaxNumberOfRows,
      maxNumberOfBays: d.maxNumberOfBays ?? d.MaxNumberOfBays,
      maxNumberOfTiers: d.maxNumberOfTiers ?? d.MaxNumberOfTiers,
      size: d.size ?? d.Size,
      minDockLength: d.minDockLength ?? d.MinDockLength,
      maxSTSNumber: d.maxSTSNumber ?? d.MaxSTSNumber,
      volumeOfContainers: d.volumeOfContainers ?? d.VolumeOfContainers,
      maxTEUCapacity: d.maxTEUCapacity ?? d.MaxTEUCapacity
    } as VesselType;
  }
}
