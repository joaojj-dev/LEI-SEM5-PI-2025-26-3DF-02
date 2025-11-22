import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PortLayoutService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getDocks(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/dock`);
  }

  getStorageAreas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/StorageArea`);
  }

  getVessels(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/vessels`).pipe(
      map(vessels => vessels.map(v => ({
        id: v.id ?? v.Id,
        name: v.name ?? v.Name,
        imoNumber: v.imoNumber ?? v.ImoNumber,
        type: v.type ?? v.Type,
        operator: v.operator ?? v.Operator
      })))
    );
  }

  getCranes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/physicalresource/search?kind=Crane`).pipe(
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
}
