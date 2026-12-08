import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../core/api';
import { Cardio, Exercise } from '../core/models';
import { errorText, today } from '../core/util';

@Component({
  selector: 'app-cardio',
  imports: [FormsModule],
  template: `
    <h1>Log cardio</h1>
    <form class="card" (ngSubmit)="save()">
      <label>Date <input type="date" name="date" [(ngModel)]="date" /></label>
      <label>Activity
        <select name="a" [(ngModel)]="c.activity">
          @for (e of options(); track e.id) { <option [value]="e.name">{{ e.name }}</option> }
        </select>
      </label>
      <label>Duration (min) <input type="number" inputmode="numeric" name="m" [(ngModel)]="c.durationMin" required /></label>
      <label>Distance (km, optional) <input type="number" inputmode="decimal" name="k" [(ngModel)]="c.distanceKm" /></label>
      <label>Avg heart rate (optional) <input type="number" inputmode="numeric" name="hr" [(ngModel)]="c.avgHr" /></label>
      <label>Intensity
        <select name="i" [(ngModel)]="c.intensity">
          <option value="LIGHT">Light</option><option value="MODERATE">Moderate (zone 2)</option>
          <option value="VIGOROUS">Vigorous</option><option value="INTERVALS">Intervals</option>
        </select>
      </label>
      @if (error()) { <p class="error">{{ error() }}</p> }
      <button class="primary" [disabled]="busy()">Save</button>
    </form>
    <p class="muted">Cardio-only days count as sessions toward your next report.</p>
  `,
})
export class CardioPage implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  options = signal<Exercise[]>([]);
  date = today();
  c: Cardio = { activity: 'Treadmill Walk (Incline)', durationMin: 30, distanceKm: null, avgHr: null, intensity: 'MODERATE' };
  busy = signal(false);
  error = signal('');

  async ngOnInit() {
    try { this.options.set((await this.api.exercises()).filter(e => e.kind === 'CARDIO')); } catch (e) { this.error.set(errorText(e)); }
  }

  async save() {
    this.busy.set(true);
    try {
      const s = await this.api.saveSession({ performedOn: this.date, templateId: null, durationMin: this.c.durationMin, bodyweightKg: null, notes: null, sets: [], cardio: [this.c] });
      this.router.navigate(['/history', s.id]);
    } catch (e) { this.error.set(errorText(e)); } finally { this.busy.set(false); }
  }
}
