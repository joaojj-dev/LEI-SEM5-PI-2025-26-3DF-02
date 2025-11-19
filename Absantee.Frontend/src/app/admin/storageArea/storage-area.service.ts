import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StorageArea } from './storage-area.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StorageAreaService {
  private base = `${environment.apiUrl}/StorageArea`;

  constructor(private http: HttpClient) {}

  list(search?: string): Observable<StorageArea[]> {
    console.log('[StorageAreaService] GET', this.base, 'search=', search);
    return this.http.get<any[]>(this.base).pipe(
      map(arr => arr.map(d => this.mapDto(d))),
      map(list => {
        if (!search || !search.trim()) return list;
        const q = search.trim().toLowerCase();
        return list.filter(s => (
          String(s.name || '').toLowerCase().includes(q) ||
          String(s.type || '').toLowerCase().includes(q) ||
          String(s.location || '').toLowerCase().includes(q)
        ));
      })
    );
  }

  get(id: number): Observable<StorageArea> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(d => this.mapDto(d)));
  }

  create(s: any) {
    return this.http.post(this.base, s);
  }

  update(id: number, s: any) {
    return this.http.put(`${this.base}/${encodeURIComponent(String(id))}`, s);
  }

  delete(id: number) {
    return this.http.delete(`${this.base}/${id}`);
  }

  private mapDto(d: any): StorageArea {
    if (!d) return {} as StorageArea;
    return {
      id: d.id ?? d.Id,
      name: d.name ?? d.Name,
      type: d.type ?? d.Type,
      location: d.location ?? d.Location,
      maxCapacity: d.maxCapacity ?? d.MaxCapacity,
      currentOccupancy: d.currentOccupancy ?? d.CurrentOccupancy,
      servedDocks: d.servedDocks ?? d.ServedDocks,
      distancesToDocks: d.distancesToDocks ?? d.DistancesToDocks,
      complementaryInfo: d.complementaryInfo ?? d.ComplementaryInfo
    } as StorageArea;
  }
}
