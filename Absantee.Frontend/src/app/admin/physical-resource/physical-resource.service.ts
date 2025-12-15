import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { PhysicalResource } from './physical-resource.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PhysicalResourceService {
  private base = `${environment.apiUrl}/physicalresource`;

  constructor(private http: HttpClient) {}

  list(filters?: { code?: string; description?: string; kind?: string; status?: string }): Observable<PhysicalResource[]> {
    console.log('[PhysicalResourceService] list called, filters=', filters);
    const params: any = {};
    if (filters) {
      if (filters.code) params.code = String(filters.code);
      if (filters.description) params.description = String(filters.description);
      if (filters.kind) params.kind = String(filters.kind);
      if (filters.status) params.status = String(filters.status);
    }
    const hasFilters = Object.keys(params).length > 0;
    const endpoint = hasFilters ? `${this.base}/search` : this.base;
    const options = hasFilters ? { params } : {};
    console.log('[PhysicalResourceService] GET', endpoint, options);
    return this.http.get<any[]>(endpoint, options).pipe(
      map(arr => {
        console.log('[PhysicalResourceService] response:', arr);
        return arr.map(d => this.mapDto(d));
      })
    );
  }

  get(id: number): Observable<PhysicalResource> {
    console.log('[PhysicalResourceService] get by id=', id);
    return this.http.get<any>(`${this.base}/${encodeURIComponent(String(id))}`).pipe(map(d => this.mapDto(d)));
  }

  create(dto: any) {
    console.log('[PhysicalResourceService] create', dto);
    return this.http.post(this.base, dto);
  }

  update(code: string, dto: any) {
    console.log('[PhysicalResourceService] update code=', code, dto);
    return this.http.put(`${this.base}/${encodeURIComponent(code)}`, dto);
  }

  delete(id: number) {
    console.log('[PhysicalResourceService] delete id=', id);
    return this.http.delete(`${this.base}/${encodeURIComponent(String(id))}`);
  }

  deactivate(code: string) {
    console.log('[PhysicalResourceService] deactivate code=', code);
    return this.http.patch(`${this.base}/${encodeURIComponent(code)}/deactivate`, {});
  }

  reactivate(code: string) {
    console.log('[PhysicalResourceService] reactivate code=', code);
    return this.http.patch(`${this.base}/${encodeURIComponent(code)}/reactivate`, {});
  }

  setMaintenance(code: string) {
    console.log('[PhysicalResourceService] setMaintenance code=', code);
    return this.http.patch(`${this.base}/${encodeURIComponent(code)}/maintenance`, {});
  }

  getKinds(): Observable<string[]> {
    const url = `${this.base}/kinds`;
    return this.http.get<any[]>(url).pipe(
      map((data: any[]) => (data || []).map((k) => String(k))),
      catchError((err) => {
        console.error('[PhysicalResourceService] failed to load kinds', err);
        return of([]);
      })
    );
  }

  getQualifications() {
    const qualBase = `${environment.apiUrl}/qualifications`;
    return this.http.get<any[]>(qualBase).pipe(map((data: any[]) => (data || []).map(d => ({ id: Number(d.id ?? d.Id), code: ((d.code ?? d.Code) || '').toString(), name: ((d.name ?? d.Name) || '').toString() }))));
  }

  // check if resource code exists — returns Observable<boolean>
  checkCodeExists(code: string) {
    if (!code) return of(false);
    const url = `${environment.apiUrl}/physicalresource/code/${encodeURIComponent(String(code))}`;
    return this.http.get(url, { observe: 'response' as const }).pipe(
      map(resp => resp.status === 200),
      catchError(err => {
        if (err && err.status === 404) return of(false);
        // propagate other errors
        return throwError(err);
      })
    );
  }

  private mapDto(d: any): PhysicalResource {
    if (!d) return {} as PhysicalResource;
    return {
      id: d.id ?? d.Id,
      code: d.code ?? d.Code,
      description: d.description ?? d.Description,
      kind: d.kind ?? d.Kind,
      operationalCapacityValue: d.operationalCapacityValue ?? d.OperationalCapacityValue,
      operationalCapacityUnit: d.operationalCapacityUnit ?? d.OperationalCapacityUnit,
      assignedArea: d.assignedArea ?? d.AssignedArea ?? null,
      status: d.status ?? d.Status,
      setupTimeMinutes: d.setupTimeMinutes ?? d.SetupTimeMinutes ?? null,
      qualificationRequirements: d.qualificationRequirements ?? d.QualificationRequirements ?? []
    } as PhysicalResource;
  }
}
