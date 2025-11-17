import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PortLayoutService {
  private apiUrl = 'http://localhost:5005/api';

  constructor(private http: HttpClient) {}

  getDocks(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/dock`);
  }

  getStorageAreas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/StorageArea`);
  }
}
