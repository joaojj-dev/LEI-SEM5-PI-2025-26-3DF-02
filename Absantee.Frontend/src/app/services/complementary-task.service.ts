import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ComplementaryTask, CreateComplementaryTask, UpdateComplementaryTask } from '../models/complementary-task.model';

@Injectable({
  providedIn: 'root'
})
export class ComplementaryTaskService {
  private apiUrl = `${environment.apiUrl}/ComplementaryTask`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<ComplementaryTask[]> {
    return this.http.get<ComplementaryTask[]>(this.apiUrl);
  }

  getById(id: string): Observable<ComplementaryTask> {
    return this.http.get<ComplementaryTask>(`${this.apiUrl}/${id}`);
  }

  getByVesselVisitId(vesselVisitId: number): Observable<ComplementaryTask[]> {
    return this.http.get<ComplementaryTask[]>(`${this.apiUrl}/vessel-visit/${vesselVisitId}`);
  }

  create(task: CreateComplementaryTask): Observable<ComplementaryTask> {
    return this.http.post<ComplementaryTask>(this.apiUrl, task);
  }

  update(id: string, task: UpdateComplementaryTask): Observable<ComplementaryTask> {
    return this.http.put<ComplementaryTask>(`${this.apiUrl}/${id}`, task);
  }

  start(id: string): Observable<ComplementaryTask> {
    return this.http.patch<ComplementaryTask>(`${this.apiUrl}/${id}/start`, {});
  }

  complete(id: string, endTime: string): Observable<ComplementaryTask> {
    return this.http.patch<ComplementaryTask>(`${this.apiUrl}/${id}/complete`, JSON.stringify(endTime), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  cancel(id: string): Observable<ComplementaryTask> {
    return this.http.patch<ComplementaryTask>(`${this.apiUrl}/${id}/cancel`, {});
  }
}

