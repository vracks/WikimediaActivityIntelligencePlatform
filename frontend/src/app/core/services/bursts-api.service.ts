import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BurstsApiService {
  private baseUrl = `${environment.backendUrl}/api/bursts`;

  constructor(private http: HttpClient) {}

  getActiveBursts(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }
}
