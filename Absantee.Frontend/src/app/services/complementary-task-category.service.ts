import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ComplementaryTaskCategory, CreateComplementaryTaskCategory } from '../models/complementary-task-category.model';

@Injectable({
  providedIn: 'root'
})
export class ComplementaryTaskCategoryService {
  private apiUrl = `${environment.oemApiBaseUrl}/api/complementary-task-categories`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<ComplementaryTaskCategory[]> {
    return this.http.get<ComplementaryTaskCategory[]>(this.apiUrl);
  }

  getById(id: string): Observable<ComplementaryTaskCategory> {
    return this.http.get<ComplementaryTaskCategory>(`${this.apiUrl}/${id}`);
  }

  create(category: CreateComplementaryTaskCategory): Observable<ComplementaryTaskCategory> {
    return this.http.post<ComplementaryTaskCategory>(this.apiUrl, category);
  }

  update(id: string, category: CreateComplementaryTaskCategory): Observable<ComplementaryTaskCategory> {
    return this.http.put<ComplementaryTaskCategory>(`${this.apiUrl}/${id}`, category);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
