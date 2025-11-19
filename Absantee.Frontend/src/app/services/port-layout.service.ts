import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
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
}
