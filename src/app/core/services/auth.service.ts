import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/user.model';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = 'http://localhost:5163/api/Auth';

  constructor(private http: HttpClient, private token: TokenService) {}

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/login`, payload).pipe(
      tap(res => {
        if (res?.accessToken) this.token.setTokens(res.accessToken, res.refreshToken);
      })
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/register`, payload).pipe(
      tap(res => {
        if (res?.accessToken) this.token.setTokens(res.accessToken, res.refreshToken);
      })
    );
  }

  refresh(refreshToken?: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/refresh`, { refreshToken: refreshToken ?? this.token.getRefreshToken() });
  }
}
