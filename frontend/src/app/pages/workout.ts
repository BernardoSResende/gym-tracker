import { Component, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../core/api';
import { Cardio, Exercise, Suggestion, Template } from '../core/models';
import { DRAFT_KEY, errorText, kg, today } from '../core/util';
import { ExerciseGuide } from './exercise-guide';



interface DraftSet { reps: number; loadKg: number | null; rir: number | null; done: boolean; warmup: boolean; }
interface DraftExercise {
  exerciseId: number; name: string; repMin: number; repMax: number; targetRir: number; restSeconds: number;
  notes: string | null; suggestion: Suggestion | null; last: string; sets: DraftSet[];
}
interface Draft {
  templateId: number | null; templateName: string; performedOn: string; startedAt: number;
  bodyweightKg: number | null; notes: string; exercises: DraftExercise[]; cardio: Cardio[];
}

@Component({
  selector: 'app-workout',
  imports: [FormsModule, DecimalPipe, ExerciseGuide],
  template: `
    @if (error()) { <p class="error">{{ error() }}</p> }
    @if (draft(); as d) {
      <header class="row">
        <h1>{{ d.templateName }}</h1>
        <select [ngModel]="d.templateId" (ngModelChange)="switchTemplate($event)" aria-label="Switch workout">
          @for (t of templates(); track t.id) { <option [ngValue]="t.id">{{ t.code }} · {{ t.name }}</option> }
        </select>
      </header>
      <label class="inline">Date <input type="date" [(ngModel)]="d.performedOn" (ngModelChange)="persist()" /></label>

      @for (ex of d.exercises; track $index; let ei = $index) {
        <section class="card">
          <div class="row">
            <h3>{{ ex.name }}</h3>
            <small class="muted">{{ ex.repMin }}–{{ ex.repMax }} reps · {{ ex.targetRir }} RIR · rest {{ ex.restSeconds / 60 | number: '1.0-1' }}′</small>
          </div>
          <button class="ghost howto" (click)="toggleGuide(ex.exerciseId)">{{ openGuides().has(ex.exerciseId) ? 'Hide how-to ▲' : 'How to do it ▼' }}</button>
          @if (openGuides().has(ex.exerciseId)) { <div class="guide"><app-exercise-guide [name]="ex.name" /></div> }
          @if (ex.suggestion) {
            <p class="hint" [class]="ex.suggestion.action.toLowerCase()">{{ ex.suggestion.reason }}</p>
          }
          @if (ex.last) { <small class="muted">Last: {{ ex.last }}</small> }
          <table class="sets">
            <thead><tr><th>#</th><th>kg</th><th>reps</th><th>RIR</th><th></th></tr></thead>
            <tbody>
              @for (s of ex.sets; track $index; let si = $index) {
                <tr [class.done]="s.done">
                  <td>{{ s.warmup ? 'W' : si + 1 }}</td>
                  <td><input type="number" inputmode="decimal" step="0.25" [(ngModel)]="s.loadKg" (ngModelChange)="persist()" /></td>
                  <td><input type="number" inputmode="numeric" [(ngModel)]="s.reps" (ngModelChange)="persist()" /></td>
                  <td>
                    <select [(ngModel)]="s.rir" (ngModelChange)="persist()">
                      <option [ngValue]="null">-</option>
                      @for (r of [0, 1, 2, 3, 4, 5]; track r) { <option [ngValue]="r">{{ r }}</option> }
                    </select>
                  </td>
                  <td><button class="check" (click)="toggle(ex, s)">{{ s.done ? '✓' : '○' }}</button></td>
                </tr>
              }
            </tbody>
          </table>
          <div class="row">
            <button class="ghost" (click)="addSet(ex)">+ Set</button>
            <button class="ghost" (click)="addSet(ex, true)">+ Warm-up</button>
            <button class="ghost danger" (click)="removeSet(ex)">− Set</button>
            <button class="ghost danger" (click)="removeExercise(ei)">Remove</button>
          </div>
        </section>
      }

      <section class="card">
        <div class="row">
          <select [(ngModel)]="extraId" aria-label="Add exercise">
            <option [ngValue]="null">Add another exercise…</option>
            @for (e of strengthExercises(); track e.id) { <option [ngValue]="e.id">{{ e.name }}</option> }
          </select>
          <button (click)="addExercise()" [disabled]="!extraId">Add</button>
        </div>
      </section>

      <section class="card">
        <h3>Cardio</h3>
        @for (c of d.cardio; track $index; let ci = $index) {
          <div class="cardio-row">
            <select [(ngModel)]="c.activity" (ngModelChange)="persist()">
              @for (e of cardioExercises(); track e.id) { <option [value]="e.name">{{ e.name }}</option> }
            </select>
            <label>min <input type="number" inputmode="numeric" [(ngModel)]="c.durationMin" (ngModelChange)="persist()" /></label>
            <label>km <input type="number" inputmode="decimal" [(ngModel)]="c.distanceKm" (ngModelChange)="persist()" /></label>
            <select [(ngModel)]="c.intensity" (ngModelChange)="persist()">
              <option value="LIGHT">Light</option><option value="MODERATE">Moderate (zone 2)</option>
              <option value="VIGOROUS">Vigorous</option><option value="INTERVALS">Intervals</option>
            </select>
            <button class="ghost danger" (click)="d.cardio.splice(ci, 1); persist()">✕</button>
          </div>
        }
        <button class="ghost" (click)="addCardio()">+ Cardio</button>
      </section>

      <section class="card">
        <label>Bodyweight (kg, optional) <input type="number" inputmode="decimal" [(ngModel)]="d.bodyweightKg" (ngModelChange)="persist()" /></label>
        <label>Notes <textarea rows="2" [(ngModel)]="d.notes" (ngModelChange)="persist()"></textarea></label>
      </section>

      <div class="row actions">
        <button class="ghost danger" (click)="discard()">Discard</button>
        <button class="primary" (click)="finish()" [disabled]="saving()">{{ saving() ? 'Saving…' : 'Finish workout (' + doneCount() + ' sets)' }}</button>
      </div>

      @if (rest() > 0) {
        <div class="timer" (click)="rest.set(0)">Rest {{ restLabel() }} <small>tap to skip</small></div>
      }
    } @else if (!error()) { <p class="muted">Loading workout…</p> }
  `,
  styles: `
    .hint { margin: .25rem 0; font-size: .85rem; }
    .howto { font-size: .8rem; padding: .3rem .6rem; margin: .25rem 0; }
    .guide { border-left: 2px solid var(--line); padding-left: .6rem; margin: .4rem 0; }
    .hint.increase { color: var(--good); } .hint.deload { color: var(--warn); }
    .sets { width: 100%; border-collapse: collapse; margin: .5rem 0; }
    .sets th { font-size: .75rem; color: var(--muted); font-weight: 500; }
    .sets td { padding: 2px; text-align: center; }
    .sets input, .sets select { width: 100%; text-align: center; }
    .sets tr.done input, .sets tr.done select { background: var(--done); }
    .check { width: 2.5rem; font-size: 1.1rem; }
    .cardio-row { display: grid; grid-template-columns: 1fr 1fr; gap: .4rem; margin-bottom: .6rem; }
    .actions { position: sticky; bottom: 4.5rem; background: var(--bg); padding: .5rem 0; }
    .timer { position: fixed; top: .5rem; left: 50%; transform: translateX(-50%); background: var(--accent); color: #000;
             padding: .5rem 1rem; border-radius: 2rem; font-weight: 700; z-index: 10; }
  `,
})
export class WorkoutPage implements OnInit, OnDestroy {
  private api = inject(Api);
  private router = inject(Router);
  templateId = input<string>();
  draft = signal<Draft | null>(null);
  templates = signal<Template[]>([]);
  exercises = signal<Exercise[]>([]);
  strengthExercises = computed(() => this.exercises().filter(e => e.kind === 'STRENGTH'));
  cardioExercises = computed(() => this.exercises().filter(e => e.kind === 'CARDIO'));
  error = signal('');
  saving = signal(false);
  rest = signal(0);
  restLabel = computed(() => `${Math.floor(this.rest() / 60)}:${String(this.rest() % 60).padStart(2, '0')}`);
  doneCount = signal(0);
  extraId: number | null = null;
  openGuides = signal(new Set<number>());

  toggleGuide(id: number) {
    this.openGuides.update(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  }
  private timer?: ReturnType<typeof setInterval>;

  async ngOnInit() {
    try {
      const [programs, exercises] = await Promise.all([this.api.programs(), this.api.exercises()]);
      this.templates.set(programs.find(p => p.active)?.templates ?? []);
      this.exercises.set(exercises);
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) { this.draft.set(JSON.parse(saved)); this.count(); } else { await this.startFrom(this.templateId() ? +this.templateId()! : undefined); }
    } catch (e) { this.error.set(errorText(e)); }
  }

  ngOnDestroy() { clearInterval(this.timer); }

  private async startFrom(templateId: number | undefined) {
    const plan = await this.api.plan(templateId);
    const d: Draft = {
      templateId: plan.template.id, templateName: plan.template.name, performedOn: today(), startedAt: Date.now(),
      bodyweightKg: null, notes: '', cardio: [],
      exercises: plan.exercises.map(p => {
        const lastTop = p.lastSets.length ? Math.max(...p.lastSets.map(s => s.loadKg)) : null;
        const load = p.suggestion.loadKg ?? lastTop;
        return {
          exerciseId: p.item.exercise.id!, name: p.item.exercise.name, repMin: p.item.repMin, repMax: p.item.repMax,
          targetRir: p.item.targetRir, restSeconds: p.item.restSeconds, notes: p.item.exercise.notes, suggestion: p.suggestion,
          last: p.lastSets.map(s => `${+s.loadKg}×${s.reps}`).join(', '),
          sets: Array.from({ length: p.item.sets }, () => ({ reps: p.suggestion.targetReps, loadKg: load, rir: p.item.targetRir, done: false, warmup: false })),
        };
      }),
    };
    this.draft.set(d);
    this.persist();
  }

  async switchTemplate(id: number) {
    if (this.doneCount() > 0 && !confirm('Switch workout? Sets you logged here will be lost.')) return;
    localStorage.removeItem(DRAFT_KEY);
    this.draft.set(null);
    try { await this.startFrom(id); } catch (e) { this.error.set(errorText(e)); }
  }

  persist() {
    const d = this.draft();
    if (!d) return;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    this.count();
  }

  private count() {
    this.doneCount.set(this.draft()?.exercises.reduce((n, e) => n + e.sets.filter(s => s.done).length, 0) ?? 0);
  }

  toggle(ex: DraftExercise, s: DraftSet) {
    s.done = !s.done;
    this.persist();
    if (s.done && !s.warmup) this.startRest(ex.restSeconds);
  }

  private startRest(seconds: number) {
    clearInterval(this.timer);
    this.rest.set(seconds);
    this.timer = setInterval(() => {
      this.rest.update(v => Math.max(0, v - 1));
      if (this.rest() === 0) { clearInterval(this.timer); navigator.vibrate?.([200, 100, 200]); }
    }, 1000);
  }

  addSet(ex: DraftExercise, warmup = false) {
    const last = ex.sets.at(-1);
    const set: DraftSet = { reps: last?.reps ?? ex.repMin, loadKg: warmup && last?.loadKg ? Math.round(last.loadKg * 0.5) : last?.loadKg ?? null, rir: warmup ? null : ex.targetRir, done: false, warmup };
    if (warmup) ex.sets.unshift(set); else ex.sets.push(set);
    this.persist();
  }

  removeSet(ex: DraftExercise) { ex.sets.pop(); this.persist(); }

  removeExercise(i: number) { this.draft()!.exercises.splice(i, 1); this.persist(); }

  addExercise() {
    const e = this.exercises().find(x => x.id === this.extraId);
    if (!e) return;
    this.draft()!.exercises.push({
      exerciseId: e.id!, name: e.name, repMin: e.repMin, repMax: e.repMax, targetRir: 2, restSeconds: 90, notes: e.notes,
      suggestion: null, last: '', sets: [0, 1, 2].map(() => ({ reps: e.repMin, loadKg: null, rir: 2, done: false, warmup: false })),
    });
    this.extraId = null;
    this.persist();
  }

  addCardio() {
    this.draft()!.cardio.push({ activity: this.cardioExercises()[0]?.name ?? 'Stationary Bike', durationMin: 20, distanceKm: null, avgHr: null, intensity: 'MODERATE' });
    this.persist();
  }

  discard() {
    if (!confirm('Discard this workout?')) return;
    localStorage.removeItem(DRAFT_KEY);
    this.router.navigate(['/']);
  }

  async finish() {
    const d = this.draft()!;
    const sets = d.exercises.flatMap(e => e.sets.filter(s => s.done && s.loadKg != null && s.reps > 0)
      .map(s => ({ exerciseId: e.exerciseId, reps: s.reps, loadKg: s.loadKg!, rir: s.rir, warmup: s.warmup })));
    const cardio = d.cardio.filter(c => c.durationMin > 0);
    if (!sets.length && !cardio.length) { this.error.set('Tick at least one set (✓) or add cardio before finishing.'); return; }
    this.saving.set(true);
    this.error.set('');
    try {
      const saved = await this.api.saveSession({
        performedOn: d.performedOn, templateId: d.templateId, durationMin: this.duration(d.startedAt),
        bodyweightKg: d.bodyweightKg, notes: d.notes || null, sets, cardio,
      });
      localStorage.removeItem(DRAFT_KEY);
      this.router.navigate(['/history', saved.id]);
    } catch (e) {
      this.error.set(errorText(e) + ' Your workout is still saved on this phone.');
    } finally { this.saving.set(false); }
  }

  private duration(startedAt: number) {
    const min = Math.round((Date.now() - startedAt) / 60000);
    return min > 0 && min <= 240 ? min : null;
  }

  protected readonly kg = kg;
}
