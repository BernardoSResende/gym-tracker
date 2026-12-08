import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Session, SetEntry } from '../core/models';
import { errorText, fmtDate } from '../core/util';

@Component({
  selector: 'app-session-detail',
  imports: [RouterLink],
  template: `
    @if (error()) { <p class="error">{{ error() }}</p> }
    @if (s(); as s) {
      <h1>{{ s.templateName ?? (s.cardio.length ? 'Cardio' : 'Session') }}</h1>
      <p class="muted">{{ fmtDate(s.performedOn) }}@if (s.durationMin) { · {{ s.durationMin }} min }@if (s.bodyweightKg) { · {{ s.bodyweightKg }} kg bodyweight }</p>
      @for (g of groups(); track g.name) {
        <section class="card">
          <a [routerLink]="['/exercises', g.id]"><h3>{{ g.name }} ›</h3></a>
          @for (set of g.sets; track $index) {
            <div class="row"><span>{{ set.warmup ? 'Warm-up' : 'Set ' + set.setNumber }}</span>
              <span>{{ +set.loadKg }} kg × {{ set.reps }}@if (set.rir != null) { <small class="muted"> · RIR {{ set.rir }}</small> }</span></div>
          }
        </section>
      }
      @for (c of s.cardio; track $index) {
        <section class="card row"><span>🚴 {{ c.activity }}</span>
          <span>{{ c.durationMin }} min@if (c.distanceKm) { · {{ c.distanceKm }} km } · {{ c.intensity.toLowerCase() }}</span></section>
      }
      @if (s.notes) { <p class="card">{{ s.notes }}</p> }
      <button class="ghost danger" (click)="remove()">Delete session</button>
    }
  `,
})
export class SessionDetailPage implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  id = input.required<string>();
  s = signal<Session | null>(null);
  error = signal('');
  fmtDate = fmtDate;
  groups = computed(() => {
    const map = new Map<number, { id: number; name: string; sets: SetEntry[] }>();
    for (const set of this.s()?.sets ?? []) {
      if (!map.has(set.exerciseId)) map.set(set.exerciseId, { id: set.exerciseId, name: set.exerciseName ?? '', sets: [] });
      map.get(set.exerciseId)!.sets.push(set);
    }
    return [...map.values()];
  });

  async ngOnInit() {
    try { this.s.set(await this.api.session(+this.id())); } catch (e) { this.error.set(errorText(e)); }
  }

  async remove() {
    if (!confirm('Delete this session for good?')) return;
    try { await this.api.deleteSession(+this.id()); this.router.navigate(['/history']); } catch (e) { this.error.set(errorText(e)); }
  }
}
