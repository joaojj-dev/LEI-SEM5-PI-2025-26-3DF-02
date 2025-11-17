import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PlanningRequest } from '../models/planning-request';
import { PlanningResponse } from '../models/planning-response';

export interface VesselDto {
  id: number;
  imoNumber: string;
  name: string;
  type: string;
  operator: string;
}

export interface DockDto {
  id: number;
  name: string;
  location: string;
  length: number;
  depth: number;
  maxDraft: number;
}

export interface StorageAreaDTO {
  id: number;
  name: string;
  type: string;
  location: string;
  maxCapacity: number;
  currentOccupancy: number;
}

export interface VesselArrivalDto {
  vesselId: number;
  arrivalTime: string;
  desiredDepartureTime: string;
  operations: CargoOperationDto[];
}

export interface CargoOperationDto {
  operationType: 'Loading' | 'Unloading';
  estimatedDuration: number;
  storageAreaId: number;
}

@Injectable({ providedIn: 'root' })
export class PlanningService {
  private readonly baseUrl = `${environment.planningApiBaseUrl}/api`;

  constructor(private http: HttpClient) {}

  computeDailySchedule(
    targetDate: Date,
    options?: { resourceIds?: string[]; staffIds?: string[]; constraints?: Record<string, any> }
  ): Observable<PlanningResponse> {
    const start = new Date(Date.UTC(
      targetDate.getUTCFullYear(),
      targetDate.getUTCMonth(),
      targetDate.getUTCDate(), 0, 0, 0, 0));
    const end = new Date(Date.UTC(
      targetDate.getUTCFullYear(),
      targetDate.getUTCMonth(),
      targetDate.getUTCDate(), 23, 59, 59, 999));

    const req: PlanningRequest = {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      vesselArrivals: [], // ← ADICIONAR
      dockIds: [],        // ← ADICIONAR
      craneIds: [],       // ← ADICIONAR
      storageAreaIds: [], // ← ADICIONAR
      staffIds: options?.staffIds ?? [],
      constraints: options?.constraints ?? {}
    };

    return this.http.post<PlanningResponse>(`${this.baseUrl}/planning/compute`, req);
  }

  computeSchedule(request: PlanningRequest): Observable<PlanningResponse> {
    return this.http.post<PlanningResponse>(`${this.baseUrl}/planning/compute`, request);
  }

  /*getVessels(): Observable<VesselDto[]> {
    return this.http.get<VesselDto[]>(`${environment.planningApiBaseUrl}/api/vessels`);
  }

  getDocks(): Observable<DockDto[]> {
    return this.http.get<DockDto[]>(`${environment.planningApiBaseUrl}/api/dock`);
  }

  getStorageAreas(): Observable<StorageAreaDTO[]> {
    return this.http.get<StorageAreaDTO[]>(`${environment.planningApiBaseUrl}/api/StorageArea`);
  }*/
  getVessels(): Observable<VesselDto[]> {
    return this.http.get<VesselDto[]>(`${this.baseUrl}/planning/vessels`);
  }

  getDocks(): Observable<DockDto[]> {
    return this.http.get<DockDto[]>(`${this.baseUrl}/planning/docks`);
  }

  getStorageAreas(): Observable<StorageAreaDTO[]> {
    return this.http.get<StorageAreaDTO[]>(`${this.baseUrl}/planning/storage-areas`);
  }
}
