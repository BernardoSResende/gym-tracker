import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Dashboard } from '../core/models';
import { DRAFT_KEY, errorText } from '../core/util';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <h1>Today</h1>
    @if (error()) { <p class="error">{{ error() }} <button (click)="load()">Retry</button></p> }
    @if (d(); as d) {
      <a class="card hero" routerLink="/workout">
        <small>{{ hasDraft ? 'Workout in progress' : 'Next workout' }}</small>
        <strong>{{ d.nextTemplate ?? 'Free session' }}</strong>
        <span>{{ hasDraft ? 'Continue ›' : 'Start ›' }}</span>
      </a>
      <a class="card row" routerLink="/cardio"><span>🚴 Log cardio only</span><span>›</span></a>
      <div class="grid2">
        <div class="card stat"><b>{{ d.sessionsThisWeek }}</b><small>sessions this week</small></div>
        <div class="card stat"><b>{{ d.cardioMinThisWeek }}</b><small>cardio min this week</small></div>
      </div>
      <a class="card" routerLink="/reports">
        <div class="row"><span>Next report</span><span>{{ d.sessionsIntoBlock }} / {{ d.blockSize }}</span></div>
        <div class="bar"><i [style.width.%]="100 * d.sessionsIntoBlock / d.blockSize"></i></div>
        <small>{{ d.totalSessions }} sessions logged · {{ d.unlockedReports }} report(s) unlocked</small>
      </a>
    } @else if (!error()) { <p class="muted">Loading… (the free server can take up to a minute to wake up)</p> }
  `,
})
export class HomePage implements OnInit {
  private api = inject(Api);
  d = signal<Dashboard | null>(null);
  error = signal('');
  hasDraft = !!localStorage.getItem(DRAFT_KEY);

  ngOnInit() { this.load(); }

  async load() {
    this.error.set('');
    try { this.d.set(await this.api.dashboard()); } catch (e) { this.error.set(errorText(e)); }
  }
}
