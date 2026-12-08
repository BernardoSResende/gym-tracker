import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { SessionSummary } from '../core/models';
import { errorText, fmtDate } from '../core/util';

@Component({
  selector: 'app-history',
  imports: [RouterLink, DecimalPipe],
  template: `
    <h1>History</h1>
    @if (error()) { <p class="error">{{ error() }}</p> }
    @for (s of items(); track s.id) {
      <a class="card row" [routerLink]="['/history', s.id]">
        <span><strong>{{ s.templateName }}</strong><br /><small class="muted">{{ fmtDate(s.performedOn) }}</small></span>
        <small class="right">
          @if (s.workingSets) { {{ s.workingSets }} sets · {{ s.volumeKg | number: '1.0-0' }} kg<br /> }
          @if (s.cardioMin) { {{ s.cardioMin }} min cardio }
        </small>
      </a>
    } @empty { <p class="muted">No sessions yet.</p> }
    @if (more()) { <button class="ghost" (click)="next()">Load more</button> }
  `,
})
export class HistoryPage implements OnInit {
  private api = inject(Api);
  items = signal<SessionSummary[]>([]);
  more = signal(false);
  error = signal('');
  private page = 0;
  fmtDate = fmtDate;

  ngOnInit() { this.next(); }

  async next() {
    try {
      const batch = await this.api.sessions(this.page++);
      this.items.update(v => [...v, ...batch]);
      this.more.set(batch.length === 30);
    } catch (e) { this.error.set(errorText(e)); }
  }
}
