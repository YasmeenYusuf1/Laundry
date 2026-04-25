import { HttpClient } from '@angular/common/http';
import { Injectable, WritableSignal, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  routerService = inject(Router);
  isLogged = signal(false);

  token: WritableSignal<string | null> = signal(
    isPlatformBrowser(this.platformId) ? localStorage.getItem('token') : null
  );

  get tokenValue(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return this.token();
  }

  login(data: any): Observable<any> {
    return this.http.post(`http://92.205.130.158:5051/api/account/login`, data);
  }

  handleSuccessLogin(token: string) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
    }
    this.token.set(token);
    this.routerService.navigate(['/dashboard']);
    this.isLogged.set(true);
  }
}