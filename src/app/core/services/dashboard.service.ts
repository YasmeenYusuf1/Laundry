import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  http = inject(HttpClient);
  private authService = inject(AuthService);
  private base = 'http://92.205.130.158:5051/api';
  static cachedLaundries: any[] | null = null; 

  private getHeaders(): HttpHeaders {
    const token = this.authService.tokenValue;
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getAllLaundries(): Observable<any> {
    return this.http.get(`${this.base}/Laundry/GetAll`, { headers: this.getHeaders() }).pipe(
      tap(res => console.log('GetAll response:', res)),
      catchError(err => { console.error('GetAll error:', err); return throwError(() => err); })
    );
  }

  getLaundryById(id: number): Observable<any> {
    
    return this.http.get(`${this.base}/Laundry/GetById/${id}`, { headers: this.getHeaders() }).pipe(
      tap(res => console.log('GetById response:', res)), 
      catchError(err => { console.error('GetById error:', err); return throwError(() => err); })
    );
  }

  insertLaundry(data: any): Observable<any> {
    return this.http.post(`${this.base}/Laundry/Insert`, data, { headers: this.getHeaders() });
  }

  updateLaundry(data: any): Observable<any> {
    return this.http.put(`${this.base}/Laundry/Update`, data, { headers: this.getHeaders() });
  }

  deleteLaundry(id: number): Observable<any> {
    return this.http.put(`${this.base}/Laundry/Delete/${id}`, {}, { headers: this.getHeaders() });
  }
}