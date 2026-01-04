import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Incident, IncidentType, CreateIncidentDto, UpdateIncidentDto, CreateIncidentTypeDto } from '../models/incident.model';

@Injectable({
  providedIn: 'root'
})
export class IncidentService {
  private apiUrl = `${environment.oemApiBaseUrl}/api/incidents`;
  private incidentTypesUrl = `${environment.oemApiBaseUrl}/api/incident-types`;

  constructor(private http: HttpClient) { }

  getIncidents(vesselId?: string, start?: string, end?: string, active?: boolean, severity?: string): Observable<Incident[]> {
    let params = new HttpParams();
    if (vesselId) params = params.set('vesselId', vesselId);
    if (start) params = params.set('start', start);
    if (end) params = params.set('end', end);
    if (active !== undefined) params = params.set('active', active.toString());
    if (severity) params = params.set('severity', severity);

    return this.http.get<Incident[]>(this.apiUrl, { params });
  }

  getIncident(id: string): Observable<Incident> {
    return this.http.get<Incident>(`${this.apiUrl}/${id}`);
  }

  createIncident(dto: CreateIncidentDto): Observable<Incident> {
    return this.http.post<Incident>(this.apiUrl, dto);
  }

  updateIncident(id: string, dto: UpdateIncidentDto): Observable<Incident> {
    return this.http.put<Incident>(`${this.apiUrl}/${id}`, dto);
  }

  deleteIncident(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getIncidentTypes(): Observable<IncidentType[]> {
    return this.http.get<IncidentType[]>(this.incidentTypesUrl);
  }

  createIncidentType(dto: CreateIncidentTypeDto): Observable<IncidentType> {
    return this.http.post<IncidentType>(this.incidentTypesUrl, dto);
  }

  getIncidentType(id: string): Observable<IncidentType> {
    return this.http.get<IncidentType>(`${this.incidentTypesUrl}/${id}`);
  }

  updateIncidentType(id: string, dto: CreateIncidentTypeDto): Observable<IncidentType> {
    return this.http.put<IncidentType>(`${this.incidentTypesUrl}/${id}`, dto);
  }
}
