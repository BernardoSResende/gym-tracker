import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Exercise, HistoryPoint } from '../core/models';
import { errorText, fmtDate, pct } from '../core/util';
import { LineChart, Point } from './line-chart';
import { ExerciseGuide } from './exercise-guide';

@Component({
  selector: 'app-exercise-detail',
  imports: [LineChart, DecimalPipe, RouterLink, ExerciseGuide],
  template: `
    @if (error()) { <p class="error">{{ error() }}</p> }
    @if (ex(); as e) {
      <h1>{{ e.name }}</h1>
      <section class="card"><h3>How to do it</h3><app-exercise-guide [name]="e.name" />
        @if (e.notes) { <p class="muted">Your note: {{ e.notes }}</p> }</section>
      @if (hist().length) {
        <div class="grid2">
          <div class="card stat"><b>{{ best() | number: '1.0-1' }}</b><small>best est. 1RM (kg)</small></div>
          <div class="card stat"><b>{{ change() }}</b><small>since first session</small></div>
        </div>
        <section class="card">
          <h3>Estimated 1RM over time</h3>
          <app-line-chart [points]="points()" [ariaLabel]="'Estimated one rep max for ' + e.name" />
        </section>
        <table class="card table">
          <thead><tr><th>Date</th><th>Top set</th><th>e1RM</th><th>Sets</th></tr></thead>
          <tbody>
            @for (h of reversed(); track h.sessionId) {
              <tr><td><a [routerLink]="['/history', h.sessionId]">{{ fmtDate(h.date) }}</a></td><td>{{ +h.topLoadKg }}×{{ h.topReps }}</td><td>{{ h.bestE1rm }}</td><td>{{ h.sets }}</td></tr>
            }
          </tbody>
        </table>
      } @else { <p class="muted">No sets logged yet.</p> }
    }
  `,
})
export class ExerciseDetailPage implements OnInit {
  private api = inject(Api);
  id = input.required<string>();
  ex = signal<Exercise | null>(null);
  hist = signal<HistoryPoint[]>([]);
  error = signal('');
  fmtDate = fmtDate;
  points = computed<Point[]>(() => this.hist().map(h => ({ label: fmtDate(h.date), value: h.bestE1rm, detail: `${+h.topLoadKg} kg × ${h.topReps} (e1RM ${h.bestE1rm} kg)` })));
  best = computed(() => Math.max(0, ...this.hist().map(h => h.bestE1rm)));
  change = computed(() => {
    const h = this.hist();
    return h.length > 1 ? pct(100 * (h[h.length - 1].bestE1rm - h[0].bestE1rm) / h[0].bestE1rm) : '-';
  });
  reversed = computed(() => [...this.hist()].reverse());

  async ngOnInit() {
    try {
      const [all, hist] = await Promise.all([this.api.exercises(), this.api.history(+this.id())]);
      this.ex.set(all.find(e => e.id === +this.id()) ?? null);
      this.hist.set(hist);
    } catch (e) { this.error.set(errorText(e)); }
  }
}
