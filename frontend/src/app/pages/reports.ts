import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { ReportOverview } from '../core/models';
import { errorText, fmtDate } from '../core/util';

@Component({
  selector: 'app-reports',
  imports: [RouterLink],
  template: `
    <h1>Reports</h1>
    <p class="muted">Every {{ o()?.blockSize ?? 30 }} sessions unlock a report. From the second one on, each report compares that block with your average across all earlier blocks.</p>
    @if (error()) { <p class="error">{{ error() }}</p> }
    @if (o(); as o) {
      @for (b of o.unlocked; track b.number) {
        <a class="card row" [routerLink]="['/reports', b.number]">
          <span>🏆 <strong>Report {{ b.number }}</strong><br /><small class="muted">Sessions {{ (b.number - 1) * o.blockSize + 1 }}–{{ b.number * o.blockSize }} · {{ fmtDate(b.from) }} – {{ fmtDate(b.to) }}</small></span><span>›</span>
        </a>
      }
      <div class="card locked">
        <div class="row"><span>🔒 Report {{ nextNumber() }}</span><span>{{ o.sessionsIntoNextBlock }} / {{ o.blockSize }}</span></div>
        <div class="bar"><i [style.width.%]="100 * o.sessionsIntoNextBlock / o.blockSize"></i></div>
        <small class="muted">{{ o.blockSize - o.sessionsIntoNextBlock }} sessions to go</small>
      </div>
    }
  `,
  styles: `.locked { opacity: .8; }`,
})
export class ReportsPage implements OnInit {
  private api = inject(Api);
  o = signal<ReportOverview | null>(null);
  error = signal('');
  fmtDate = fmtDate;
  nextNumber = computed(() => (this.o()?.unlocked.length ?? 0) + 1);

  async ngOnInit() {
    try { this.o.set(await this.api.reports()); } catch (e) { this.error.set(errorText(e)); }
  }
}
