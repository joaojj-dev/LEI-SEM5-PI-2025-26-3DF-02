import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface ContainerDto {
  containerId: string;
  type: string;
  weightKg: number;
  bay: number;
  row: number;
  tier: number;
}

export interface CrewMemberDto {
  name: string;
  citizenId: string;
  nationality: string;
}

export interface VesselVisitNotification {
  id: number;
  vesselId: number;
  vesselName?: string;
  representativeId: number;
  preferredDockId: number;
  estimatedArrival: string;
  estimatedDeparture: string;
  status: string;
  cargoManifest?: { containersToUnload: ContainerDto[]; containersToLoad: ContainerDto[] };
  crewList?: CrewMemberDto[];
  decisionLogs?: any[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DeleteVvnResponse {
  message?: string;
  deletedOperationPlans?: number;
  deletedPlanIds?: string[];
}

@Injectable({ providedIn: 'root' })
export class VesselVisitNotificationService {
  private base = `${environment.apiUrl}/VesselVisitNotification`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<VesselVisitNotification[]> {
    return this.http.get<any[]>(this.base).pipe(map(arr => arr.map(d => this.map(d))));
  }

  getByStatus(status: string): Observable<VesselVisitNotification[]> {
    return this.http.get<any[]>(`${this.base}/status/${status}`).pipe(map(arr => arr.map(d => this.map(d))));
  }

  getByVesselId(id: number): Observable<VesselVisitNotification[]> {
    return this.http.get<any[]>(`${this.base}/vessel/${id}`).pipe(map(arr => arr.map(d => this.map(d))));
  }

  getByRepresentativeId(id: number): Observable<VesselVisitNotification[]> {
    return this.http.get<any[]>(`${this.base}/representative/${id}`).pipe(map(arr => arr.map(d => this.map(d))));
  }

  getByOrganizationId(id: number, sorted?: string): Observable<VesselVisitNotification[]> {
    const suffix = sorted ? `/Organization/Sorted/${id}?sort=${sorted}` : `/Organization/${id}`;
    return this.http.get<any[]>(`${this.base}${suffix}`).pipe(map(arr => arr.map(d => this.map(d))));
  }

  getById(id: number): Observable<VesselVisitNotification> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(d => this.map(d)));
  }

  create(payload: any): Observable<VesselVisitNotification> {
    return this.http.post<any>(this.base, payload).pipe(map(d => this.map(d)));
  }

  update(id: number, payload: any): Observable<VesselVisitNotification> {
    return this.http.put<any>(`${this.base}/${id}`, payload).pipe(map(d => this.map(d)));
  }

  delete(id: number): Observable<DeleteVvnResponse> {
    return this.http.delete<DeleteVvnResponse>(`${this.base}/${id}`);
  }

  submit(id: number): Observable<VesselVisitNotification> {
    return this.http.patch<any>(`${this.base}/${id}/submit`, {}).pipe(map(d => this.map(d)));
  }

  withdraw(id: number): Observable<VesselVisitNotification> {
    return this.http.patch<any>(`${this.base}/${id}/withdraw`, {}).pipe(map(d => this.map(d)));
  }

  resume(id: number): Observable<VesselVisitNotification> {
    return this.http.patch<any>(`${this.base}/${id}/resume`, {}).pipe(map(d => this.map(d)));
  }

  approve(id: number, officerId: number): Observable<VesselVisitNotification> {
    return this.http.patch<any>(`${this.base}/${id}/approve`, { officerId }).pipe(map(d => this.map(d)));
  }

  reject(id: number, officerId: number, reason: string): Observable<VesselVisitNotification> {
    return this.http.patch<any>(`${this.base}/${id}/reject`, { officerId, reason }).pipe(map(d => this.map(d)));
  }

  private map(d: any): VesselVisitNotification {
    if (!d) return {} as VesselVisitNotification;
    return {
      id: d.id ?? d.Id,
      vesselId: d.vesselId ?? d.VesselId,
      vesselName: d.vesselName ?? d.VesselName,
      representativeId: d.representativeId ?? d.RepresentativeId,
      preferredDockId: d.preferredDockId ?? d.PreferredDockId,
      estimatedArrival: d.estimatedArrival ?? d.EstimatedArrival,
      estimatedDeparture: d.estimatedDeparture ?? d.EstimatedDeparture,
      status: d.status ?? d.Status,
      cargoManifest: d.cargoManifest ?? d.CargoManifest,
      crewList: d.crewList ?? d.CrewList,
      decisionLogs: d.decisionLogs ?? d.DecisionLogs,
      createdAt: d.createdAt ?? d.CreatedAt,
      updatedAt: d.updatedAt ?? d.UpdatedAt
    };
  }
}
