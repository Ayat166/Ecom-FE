import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { AppStateService } from './core/services/app-state.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  isAuthenticated$: Observable<boolean>;

  constructor(private state: AppStateService) {
    this.isAuthenticated$ = this.state.isAuthenticated$;
  }

  logout() {
    this.state.logout();
  }
}
