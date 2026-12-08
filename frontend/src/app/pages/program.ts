import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Auth } from '../core/auth';
import { Program } from '../core/models';
import { errorText } from '../core/util';

@Component({
  selector: 'app-program',
  imports: [RouterLink],
  template: `
    <h1>Program</h1>
    @if (error()) { <p class="error">{{ error() }}</p> }
    @for (p of programs(); track p.id) {
      @if (p.active) {
        <section class="card"><h3>{{ p.name }}</h3><p>{{ p.description }}</p></section>
        @for (t of p.templates; track t.id) {
          <section class="card">
            <div class="row"><h3>{{ t.code }} · {{ t.name }}</h3><button class="ghost" (click)="start(t.id)">Start</button></div>
            <table class="table">
              <thead><tr><th>Exercise</th><th>Sets × reps</th><th>RIR</th><th>Rest</th></tr></thead>
              <tbody>
                @for (e of t.exercises; track e.id) {
                  <tr><td><a class="link" [routerLink]="['/exercises', e.exercise.id]">{{ e.exercise.name }} ›</a></td><td>{{ e.sets }} × {{ e.repMin }}–{{ e.repMax }}</td><td>{{ e.targetRir }}</td><td>{{ e.restSeconds / 60 }}′</td></tr>
                }
              </tbody>
            </table>
          </section>
        }
      }
    }
    <section class="card rules">
      <h3>How to progress</h3>
      <ol>
        <li><b>Double progression.</b> Each exercise has a rep range. Keep the load until every working set hits the top of the range, then add the smallest increment and start again near the bottom. The workout screen tells you which one to do.</li>
        <li><b>Effort: 1–3 reps in reserve (RIR).</b> End each working set when you could still do 1–3 more clean reps. Isolation exercises can go to 0–1 RIR; big machine presses and squats stay at 2.</li>
        <li><b>Warm up</b> with 1–2 lighter sets on the first exercise for each muscle. Warm-ups don't count.</li>
        <li><b>Missed the bottom of the range twice in a row?</b> Drop ~10% and build back up.</li>
        <li><b>A lift stalls for 3+ weeks?</b> First add one set to it. If it still stalls, take a lighter week (half the sets). Only then swap it for a similar machine.</li>
        <li><b>Lighter week</b> every 8–12 weeks or when you feel beat up: same loads, half the sets.</li>
        <li><b>Cardio:</b> 15–25 min after lifting (zone 2 incline walk or bike), aiming for 150+ min per week in total. Cardio after weights, not before.</li>
        <li><b>Fat loss</b> comes mostly from food: a small deficit (~300–500 kcal/day) and ~1.6–2.2 g protein per kg of bodyweight. Aim to lose ≤0.5–1% of bodyweight per week so strength keeps going up.</li>
      </ol>
    </section>
    <button class="ghost danger" (click)="logout()">Sign out</button>
  `,
  styles: `.link { color: var(--accent); } .rules li { margin: .5rem 0; } .rules ol { padding-left: 1.1rem; }`,
})
export class ProgramPage implements OnInit {
  private api = inject(Api);
  private auth = inject(Auth);
  private router = inject(Router);
  programs = signal<Program[]>([]);
  error = signal('');

  async ngOnInit() {
    try { this.programs.set(await this.api.programs()); } catch (e) { this.error.set(errorText(e)); }
  }

  start(templateId: number) {
    if (localStorage.getItem('gym.workoutDraft') && !confirm('You have a workout in progress. Replace it?')) return;
    localStorage.removeItem('gym.workoutDraft');
    this.router.navigate(['/workout'], { queryParams: { templateId } });
  }

  logout() { this.auth.clear(); this.router.navigate(['/login']); }
}
