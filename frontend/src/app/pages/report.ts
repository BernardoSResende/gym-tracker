import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Api } from '../core/api';
import { Report } from '../core/models';
import { errorText, fmtDate, pct } from '../core/util';

@Component({
  selector: 'app-report',
  imports: [DecimalPipe],
  template: `
    @if (error()) { <p class="error">{{ error() }}</p> }
    @if (r(); as r) {
      <h1>Report {{ r.number }}</h1>
      <p class="muted">{{ fmtDate(r.from) }} – {{ fmtDate(r.to) }} · {{ r.sessions }} sessions</p>
      <section class="card"><h3>Highlights</h3><ul>@for (h of r.highlights; track $index) { <li>{{ h }}</li> }</ul></section>

      <div class="grid2">
        <div class="card stat"><b>{{ r.metrics.sessionsPerWeek }}</b><small>sessions / week ({{ r.metrics.adherencePct }}% of plan)</small></div>
        <div class="card stat"><b>{{ r.metrics.personalRecords }}</b><small>personal records</small></div>
        <div class="card stat"><b>{{ r.metrics.avgVolumePerSession | number: '1.0-0' }}</b><small>kg volume / session</small></div>
        <div class="card stat"><b>{{ r.metrics.avgSetsPerSession }}</b><small>working sets / session</small></div>
        <div class="card stat"><b>{{ r.metrics.cardioMinPerWeek | number: '1.0-0' }}</b><small>cardio min / week</small></div>
        <div class="card stat"><b>{{ pct(r.metrics.avgE1rmChangePct) }}</b><small>avg strength change in block</small></div>
      </div>

      @if (r.comparison; as c) {
        <section class="card">
          <h3>vs your previous average <small class="muted">({{ c.previousBlocks }} block{{ c.previousBlocks > 1 ? 's' : '' }})</small></h3>
          <table class="table">
            <thead><tr><th></th><th>Now</th><th>Before</th><th>Change</th></tr></thead>
            <tbody>
              @for (d of c.metrics; track d.metric) {
                <tr><td>{{ d.metric }}</td><td>{{ d.current | number: '1.0-1' }}</td><td>{{ d.previousAvg | number: '1.0-1' }}</td>
                  <td [class.up]="d.changePct > 0" [class.down]="d.changePct < 0">{{ d.changePct > 0 ? '▲' : d.changePct < 0 ? '▼' : '' }} {{ pct(d.changePct) }}</td></tr>
              }
            </tbody>
          </table>
          @if (c.exercises.length) {
            <h3>Strength (avg est. 1RM, kg)</h3>
            <table class="table">
              <thead><tr><th>Lift</th><th>Now</th><th>Before</th><th>Change</th></tr></thead>
              <tbody>
                @for (e of c.exercises; track e.name) {
                  <tr><td>{{ e.name }}</td><td>{{ e.currentAvgE1rm }}</td><td>{{ e.previousAvgE1rm }}</td>
                    <td [class.up]="e.changePct > 0" [class.down]="e.changePct < 0">{{ e.changePct > 0 ? '▲' : e.changePct < 0 ? '▼' : '' }} {{ pct(e.changePct) }}</td></tr>
                }
              </tbody>
            </table>
          }
        </section>
      }

      <section class="card">
        <h3>Lifts in this block</h3>
        <table class="table">
          <thead><tr><th>Lift</th><th>Best set</th><th>e1RM start → end</th><th>Change</th></tr></thead>
          <tbody>
            @for (e of r.exercises; track e.exerciseId) {
              <tr><td>{{ e.name }}</td><td>{{ e.bestSet }}</td><td>{{ e.firstE1rm }} → {{ e.lastE1rm }}</td>
                <td [class.up]="e.changePct > 0" [class.down]="e.changePct < 0">{{ pct(e.changePct) }}</td></tr>
            }
          </tbody>
        </table>
      </section>
      <section class="card">
        <h3>Cardio</h3>
        <p>{{ r.metrics.cardioSessions }} sessions with cardio · {{ r.metrics.cardioMinutes }} min total@if (r.metrics.cardioKm) { · {{ r.metrics.cardioKm }} km }</p>
      </section>
    }
  `,
  styles: `.up { color: var(--good); } .down { color: var(--warn); } ul { padding-left: 1.1rem; margin: .25rem 0; } li { margin: .3rem 0; }`,
})
export class ReportPage implements OnInit {
  private api = inject(Api);
  n = input.required<string>();
  r = signal<Report | null>(null);
  error = signal('');
  fmtDate = fmtDate;
  pct = pct;

  async ngOnInit() {
    try { this.r.set(await this.api.report(+this.n())); } catch (e) {
      this.error.set((e as { status?: number }).status === 404 ? 'This report is still locked.' : errorText(e));
    }
  }
}
