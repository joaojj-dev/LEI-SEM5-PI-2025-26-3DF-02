import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Dock, StorageArea, Vessel, Crane } from '../models/port-layout.models';

@Injectable({ providedIn: 'root' })
export class PortLayoutService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getDocks(): Observable<Dock[]> {
    console.log('[PortLayoutService] GET', `${this.apiUrl}/dock`);
    return this.http.get<Dock[]>(`${this.apiUrl}/dock`).pipe(
      tap(data => console.log('[PortLayoutService] Docks response:', data?.length || 0, 'items'))
    );
  }

  getStorageAreas(): Observable<StorageArea[]> {
    console.log('[PortLayoutService] GET', `${this.apiUrl}/StorageArea`);
    return this.http.get<StorageArea[]>(`${this.apiUrl}/StorageArea`).pipe(
      tap(data => console.log('[PortLayoutService] Storage areas response:', data?.length || 0, 'items'))
    );
  }

  getVessels(): Observable<Vessel[]> {
    console.log('[PortLayoutService] GET', `${this.apiUrl}/vessels`);
    return this.http.get<any[]>(`${this.apiUrl}/vessels`).pipe(
      tap(data => console.log('[PortLayoutService] Vessels response:', data?.length || 0, 'items')),
      map(vessels => vessels.map(v => ({
        id: v.id ?? v.Id,
        name: v.name ?? v.Name,
        imoNumber: v.imoNumber ?? v.ImoNumber,
        imo: v.imo ?? v.Imo,
        callSign: v.callSign ?? v.CallSign,
        mmsi: v.mmsi ?? v.Mmsi,
        type: v.type ?? v.Type,
        operator: v.operator ?? v.Operator,
        vesselType: v.vesselType ?? v.VesselType
      })))
    );
  }

  // Generic physical resource fetch by kind
  getPhysicalResourcesByKind(kind: string): Observable<any[]> {
    const url = `${this.apiUrl}/physicalresource/search?kind=${encodeURIComponent(kind)}`;
    console.log('[PortLayoutService] GET', url, 'params:', { kind });
    return this.http.get<any[]>(url).pipe(
      tap(data => console.log(`[PortLayoutService] PhysicalResources (kind=${kind}) response:`, data?.length || 0, 'items')),
      map(resources => resources.map(r => ({
        id: r.id ?? r.Id,
        code: r.code ?? r.Code,
        name: r.description ?? r.Description,
        kind: r.kind ?? r.Kind,
        capacity: r.operationalCapacityValue ?? r.OperationalCapacityValue,
        capacityUnit: r.operationalCapacityUnit ?? r.OperationalCapacityUnit,
        status: r.status ?? r.Status
      })))
    );
  }

  getCranes(): Observable<Crane[]> {
    // Fetch both FixedCrane and MobileCrane resources
    return forkJoin({
      fixed: this.getPhysicalResourcesByKind('FixedCrane').pipe(
        catchError(() => of([]))
      ),
      mobile: this.getPhysicalResourcesByKind('MobileCrane').pipe(
        catchError(() => of([]))
      )
    }).pipe(
      map(results => [...results.fixed, ...results.mobile]),
      tap(cranes => console.log('[PortLayoutService] Total cranes (FixedCrane + MobileCrane):', cranes.length, 'items'))
    );
  }
}
