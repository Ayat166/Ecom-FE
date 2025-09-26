import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private accessTokenKey = 'access_token';
  private refreshTokenKey = 'refresh_token';
  private _accessToken$ = new BehaviorSubject<string | null>(this.getAccessToken());

  accessToken$ = this._accessToken$.asObservable();

  constructor() {}

  private getAccessToken(): string | null {
    return localStorage.getItem(this.accessTokenKey);
  }

  setTokens(accessToken: string, refreshToken?: string) {
    localStorage.setItem(this.accessTokenKey, accessToken);
    if (refreshToken) localStorage.setItem(this.refreshTokenKey, refreshToken);
    this._accessToken$.next(accessToken);
  }

  clear() {
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    this._accessToken$.next(null);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }
}
