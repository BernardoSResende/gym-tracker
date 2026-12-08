import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from './core/auth';
import { API_BASE } from './core/config';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <main><router-outlet /></main>
    @if (auth.token()) {
      <nav class="tabs">
        <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }"><span>🏠</span>Home</a>
        <a routerLink="/history" routerLinkActive="on"><span>📅</span>History</a>
        <a routerLink="/exercises" routerLinkActive="on"><span>📈</span>Lifts</a>
        <a routerLink="/reports" routerLinkActive="on"><span>🏆</span>Reports</a>
        <a routerLink="/program" routerLinkActive="on"><span>📋</span>Program</a>
      </nav>
    }
  `,
})
export class App {
  protected auth = inject(Auth);

  constructor() {
    // The free backend sleeps after 15 idle minutes; start waking it as soon as the app opens.
    fetch(API_BASE + '/api/health').catch(() => undefined);
  }
}
