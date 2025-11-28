import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Staff } from './staff.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StaffService {
  private base = `${environment.apiUrl}/staff`;
  private qualBase = `${environment.apiUrl}/qualifications`;
  constructor(private http: HttpClient) {}

  list(filters?: { id?: string; name?: string; status?: string; qualification?: string }): Observable<Staff[]> {
    console.log('[StaffService] GET', `${this.base}/search`, 'filters=', filters);
    const params: any = {};
    if (filters) {
      if (filters.id) params.id = String(filters.id);
      if (filters.name) params.name = String(filters.name);
      if (filters.status) params.status = String(filters.status);
      if (filters.qualification) params.qualification = String(filters.qualification);
    }
    const options = Object.keys(params).length ? { params } : {};
    return this.http.get<any[]>(`${this.base}/search`, options).pipe(map(arr => arr.map(d => this.mapDto(d))));
  }

  get(id: number): Observable<Staff> {
    return this.http.get<any>(`${this.base}/${encodeURIComponent(String(id))}`).pipe(map(d => this.mapDto(d)));
  }

  create(s: any) {
    const dto = {
      MecanographicNumber: s.mecanographicNumber,
      ShortName: s.shortName,
      Email: s.email,
      Phone: s.phone,
      QualificationIds: (s.qualificationIds !== undefined && s.qualificationIds !== null) ? s.qualificationIds : ((s.qualificationNames || []).map((_: any) => Number(_))),
      OperationalWindow: s.operationalWindow || null,
      Status: s.status || null,
      OrganizationId: s.organizationId
    };
    return this.http.post(this.base, dto);
  }

  update(mecanographicNumber: string | number, s: any) {
    const dto = {
      MecanographicNumber: s.mecanographicNumber,
      ShortName: s.shortName,
      Email: s.email,
      Phone: s.phone,
      QualificationIds: s.qualificationIds ?? ((s.qualificationNames || []).map((_: any) => Number(_))),
      OperationalWindow: s.operationalWindow || null,
      Status: s.status || null,
      OrganizationId: s.organizationId
    };
    return this.http.put(`${this.base}/${encodeURIComponent(String(mecanographicNumber))}/update`, dto);
  }

  delete(id: number) {
    return this.http.delete(`${this.base}/${encodeURIComponent(String(id))}`);
  }

  // deactivate by mecanographicNumber
  deactivate(mecanographicNumber: string | number) {
    return this.http.patch(`${this.base}/${encodeURIComponent(String(mecanographicNumber))}/deactivate`, {});
  }

  getQualifications(): Observable<Array<{ id: number; code: string; name: string }>> {
    return this.http.get<any[]>(this.qualBase).pipe(map((data: any[]) => (data || []).map(d => ({ id: Number(d.id ?? d.Id), code: ((d.code ?? d.Code) || '').toString(), name: ((d.name ?? d.Name) || '').toString() }))));
  }

  private mapDto(d: any): Staff {
    if (!d) return {} as Staff;
    return {
      id: d.id ?? d.Id,
      mecanographicNumber: d.mecanographicNumber ?? d.MecanographicNumber,
      shortName: d.shortName ?? d.ShortName ?? d.Name ?? d.Name,
      email: d.email ?? d.Email,
      phone: d.phone ?? d.Phone,
      qualificationIds: d.qualificationIds ?? d.QualificationIds ?? null,
      qualificationNames: d.qualificationNames ?? d.QualificationNames ?? [],
      operationalWindow: d.operationalWindow ?? d.OperationalWindow ?? d.schedule ?? d.Schedule ?? null,
      status: d.status ?? d.Status,
      organizationId: d.organizationId ?? d.OrganizationId
    } as Staff;
  }
}
