import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ComplementaryTask, CreateComplementaryTask, UpdateComplementaryTask } from '../models/complementary-task.model';

@Injectable({
  providedIn: 'root'
})
export class ComplementaryTaskService {
  private apiUrl = `${environment.oemApiBaseUrl}/api/complementary-tasks`;

  constructor(private http: HttpClient) { }

  getAll(filters?: any): Observable<ComplementaryTask[]> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
          params = params.append(key, filters[key]);
        }
      });
    }
    return this.http.get<ComplementaryTask[]>(this.apiUrl, { params });
  }

  getById(id: string): Observable<ComplementaryTask> {
    return this.http.get<ComplementaryTask>(`${this.apiUrl}/${id}`);
  }

  create(task: CreateComplementaryTask): Observable<ComplementaryTask> {
    return this.http.post<ComplementaryTask>(this.apiUrl, task);
  }

  update(id: string, task: UpdateComplementaryTask): Observable<ComplementaryTask> {
    return this.http.put<ComplementaryTask>(`${this.apiUrl}/${id}`, task);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  start(id: string): Observable<ComplementaryTask> {
    return this.http.patch<ComplementaryTask>(`${this.apiUrl}/${id}/start`, {});
  }

  complete(id: string): Observable<ComplementaryTask> {
    return this.http.patch<ComplementaryTask>(`${this.apiUrl}/${id}/complete`, {});
  }

  cancel(id: string): Observable<ComplementaryTask> {
    return this.http.patch<ComplementaryTask>(`${this.apiUrl}/${id}/cancel`, {});
  }
}

