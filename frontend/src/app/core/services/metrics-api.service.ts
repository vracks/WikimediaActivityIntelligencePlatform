import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MetricsApiService {
  private baseUrl = `${environment.backendUrl}/api/metrics`;

  constructor(private http: HttpClient) {}

  getEditRate(window = '1m'): Observable<any> {
    return this.http.get(`${this.baseUrl}/edit-rate`, { params: { window } });
  }

  getEditorTypes(window = '1m'): Observable<any> {
    return this.http.get(`${this.baseUrl}/editor-types`, { params: { window } });
  }

  getHistory(from?: string, to?: string): Observable<any> {
    const params: any = {};
    if (from) params.from = from;
    if (to) params.to = to;
    return this.http.get(`${this.baseUrl}/history`, { params });
  }
}
