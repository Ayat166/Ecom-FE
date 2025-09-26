import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  // true when an access token exists
  isAuthenticated$: Observable<boolean> = this.token.accessToken$.pipe(map(t => !!t));

  constructor(private token: TokenService, private router: Router) {}

  logout() {
    this.token.clear();
    this.router.navigate(['/login']);
  }
}
