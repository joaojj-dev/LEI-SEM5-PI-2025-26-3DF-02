import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PrivacyPolicy {
  id: number;
  version: string;
  content: string;
  summary?: string;
  createdBy?: string;
  createdAt: string;
  publishedAt: string;
  isCurrent: boolean;
   isArchived?: boolean;
  hasPdf?: boolean;
  pdfFileName?: string;
}

export interface PrivacyPolicyStatus {
  currentVersion: string;
  publishedAt: string;
  requiresAcknowledgement: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PrivacyPolicyService {
  private base = `${environment.apiUrl}/privacy-policy`;

  constructor(private http: HttpClient) {}

  getCurrent(): Observable<PrivacyPolicy> {
    return this.http.get<PrivacyPolicy>(`${this.base}/current`);
  }

  getHistory(includeArchived = false): Observable<PrivacyPolicy[]> {
    const url = includeArchived ? `${this.base}/history/admin` : `${this.base}/history`;
    return this.http.get<PrivacyPolicy[]>(url);
  }

  getStatus(): Observable<PrivacyPolicyStatus> {
    return this.http.get<PrivacyPolicyStatus>(`${this.base}/status`);
  }

  acknowledge(policyId: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${policyId}/acknowledge`, {});
  }

  downloadPdf(id?: number): Observable<Blob> {
    const url = id ? `${this.base}/${id}/pdf` : `${this.base}/current/pdf`;
    return this.http.get(url, { responseType: 'blob' });
  }

  publishPdf(version: string, summary: string | undefined, file: File): Observable<PrivacyPolicy> {
    const formData = new FormData();
    formData.append('version', version);
    if (summary) {
      formData.append('summary', summary);
    }
    formData.append('file', file);
    return this.http.post<PrivacyPolicy>(`${this.base}/pdf`, formData);
  }

  archive(id: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/archive`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
