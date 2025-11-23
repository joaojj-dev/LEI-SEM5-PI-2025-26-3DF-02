import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Organization } from './organization.model';

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private base = `${environment.apiUrl}/organization`;
  constructor(private http: HttpClient) {}

  list(): Observable<Organization[]> {
    return this.http.get<any[]>(this.base).pipe(map(arr => arr.map(d => this.map(d))));
  }
  getById(id: number): Observable<Organization> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(d => this.map(d)));
  }
  create(payload: Partial<Organization>): Observable<Organization> {
    const body = {
      legalName: payload.legalName,
      alternateName: payload.alternateName,
      taxNumber: payload.taxNumber,
      idSao: payload.idSao,
      representatives: (payload.representatives || []).map(r => ({
        name: r.name,
        citizenId: r.citizenId,
        nationality: r.nationality,
        email: r.email,
        phone: r.phone,
        organizationId: r.organizationId ?? 0,
        isActive: r.isActive ?? true
      }))
    };
    return this.http.post<any>(this.base, body).pipe(map(d => this.map(d)));
  }
  update(id: number, payload: Partial<Organization>): Observable<void> {
    const body = {
      legalName: payload.legalName,
      alternateName: payload.alternateName,
      taxNumber: payload.taxNumber,
      idSao: payload.idSao
    };
    return this.http.put<void>(`${this.base}/${id}/update`, body);
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
  private map(d: any): Organization {
    return {
      id: d.id ?? d.Id,
      legalName: d.legalName ?? d.LegalName,
      alternateName: d.alternateName ?? d.AlternateName,
      taxNumber: d.taxNumber ?? d.TaxNumber,
      idSao: d.idSao ?? d.IdSao,
      representatives: (d.representatives ?? d.Representatives ?? []).map((r: any) => ({
        id: r.id ?? r.Id,
        name: r.name ?? r.Name,
        citizenId: r.citizenId ?? r.CitizenId,
        nationality: r.nationality ?? r.Nationality,
        email: r.email ?? r.Email,
        phone: r.phone ?? r.Phone,
        organizationId: r.organizationId ?? r.OrganizationId,
        isActive: r.isActive ?? r.IsActive
      })),
      staff: (d.staff ?? d.Staff ?? []).map((s: any) => ({
        id: s.id ?? s.Id,
        name: s.name ?? s.Name,
        email: s.email ?? s.Email,
        role: s.role ?? s.Role
      })),
      createdTime: d.createdTime ?? d.CreatedTime,
      updatedTime: d.updatedTime ?? d.UpdatedTime
    };
  }
}
