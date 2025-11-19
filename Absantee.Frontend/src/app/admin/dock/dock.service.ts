import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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
}

@Injectable({ providedIn: 'root' })
export class DockService {
  private base = `${environment.apiUrl}/Dock`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<DockDto[]> {
    return this.http.get<any[]>(this.base).pipe(
      map(arr => arr.map(d => ({
        id: d.id ?? d.Id,
        name: d.name ?? d.Name,
        location: d.location ?? d.Location,
        length: d.length ?? d.Length,
        depth: d.depth ?? d.Depth,
        maxDraft: d.maxDraft ?? d.MaxDraft
      })))
    );
  }

  getById(id: number): Observable<DockDto> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(
      map(d => ({
        id: d.id ?? d.Id,
        name: d.name ?? d.Name,
        location: d.location ?? d.Location,
        length: d.length ?? d.Length,
        depth: d.depth ?? d.Depth,
        maxDraft: d.maxDraft ?? d.MaxDraft
      }))
    );
  }
}
