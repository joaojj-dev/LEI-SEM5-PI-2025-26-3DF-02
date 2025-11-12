import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Representative } from './representative.model';

@Injectable({ providedIn: 'root' })
export class RepresentativeService {
  private base = 'http://localhost:5005/api/representative';
  constructor(private http: HttpClient) {}

  list(search?: string): Observable<Representative[]> {
    // Backend does not expose a /search endpoint for representatives.
    // Retrieve all and apply client-side filtering if search parameter provided.
    console.log('[RepresentativeService] GET', this.base, 'search=', search);
    return this.http.get<any[]>(this.base).pipe(
      map(arr => arr.map(d => this.mapDto(d))),
      map(list => {
        if (!search || !search.trim()) return list;
        const q = search.trim().toLowerCase();
        return list.filter(r => (
          String(r.name || '').toLowerCase().includes(q) ||
          String(r.email || '').toLowerCase().includes(q) ||
          String(r.citizenId || '').toLowerCase().includes(q) ||
          String(r.nationality || '').toLowerCase().includes(q)
        ));
      })
    );
  }

  get(id: number): Observable<Representative> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(d => this.mapDto(d)));
  }

  create(r: any) {
    return this.http.post(this.base, r);
  }

  update(id: number, r: any) {
    // Controller expects PUT api/representative/{id}
    return this.http.put(`${this.base}/${encodeURIComponent(String(id))}`, r);
  }

  deactivate(id: number) {
    return this.http.post(`${this.base}/${encodeURIComponent(String(id))}/deactivate`, {});
  }

  private mapDto(d: any): Representative {
    if (!d) return {} as Representative;
    return {
      id: d.id ?? d.Id,
      name: d.name ?? d.Name,
      citizenId: d.citizenId ?? d.CitizenId,
      nationality: d.nationality ?? d.Nationality,
      email: d.email ?? d.Email,
      phone: d.phone ?? d.Phone,
      organizationId: d.organizationId ?? d.OrganizationId,
      isActive: d.isActive ?? d.IsActive
    } as Representative;
  }
}
