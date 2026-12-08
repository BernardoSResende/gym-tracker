import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Exercise } from '../core/models';
import { errorText } from '../core/util';

const blank = (): Exercise => ({ id: null, name: '', muscleGroup: '', equipment: 'Machine', kind: 'STRENGTH', repMin: 8, repMax: 12, loadIncrementKg: 2.5, notes: '', active: true });

@Component({
  selector: 'app-exercises',
  imports: [FormsModule, RouterLink],
  template: `
    <header class="row"><h1>Exercises</h1><button (click)="form.set(blank())">+ New</button></header>
    @if (error()) { <p class="error">{{ error() }}</p> }
    @if (form(); as f) {
      <form class="card" (ngSubmit)="save(f)">
        <label>Name <input name="n" [(ngModel)]="f.name" required /></label>
        <label>Muscle group <input name="m" [(ngModel)]="f.muscleGroup" required /></label>
        <label>Equipment <input name="e" [(ngModel)]="f.equipment" required /></label>
        <label>Type <select name="k" [(ngModel)]="f.kind"><option value="STRENGTH">Strength</option><option value="CARDIO">Cardio</option></select></label>
        @if (f.kind === 'STRENGTH') {
          <div class="grid2">
            <label>Min reps <input type="number" name="r1" [(ngModel)]="f.repMin" /></label>
            <label>Max reps <input type="number" name="r2" [(ngModel)]="f.repMax" /></label>
          </div>
          <label>Load increment (kg) <input type="number" step="0.25" name="inc" [(ngModel)]="f.loadIncrementKg" /></label>
        }
        <label>Notes <textarea name="no" rows="2" [(ngModel)]="f.notes"></textarea></label>
        <div class="row"><button type="button" class="ghost" (click)="form.set(null)">Cancel</button><button class="primary">Save</button></div>
      </form>
    }
    @for (g of groups(); track g[0]) {
      <h3 class="group">{{ g[0] }}</h3>
      @for (e of g[1]; track e.id) {
        <div class="card row">
          <a [routerLink]="['/exercises', e.id]"><strong>{{ e.name }}</strong><br /><small class="muted">{{ e.equipment }}@if (e.kind === 'STRENGTH') { · {{ e.repMin }}–{{ e.repMax }} reps · +{{ e.loadIncrementKg }} kg }</small></a>
          <button class="ghost" (click)="form.set({ ...e })">Edit</button>
        </div>
      }
    }
  `,
})
export class ExercisesPage implements OnInit {
  private api = inject(Api);
  list = signal<Exercise[]>([]);
  form = signal<Exercise | null>(null);
  error = signal('');
  blank = blank;
  groups = computed(() => {
    const m = new Map<string, Exercise[]>();
    for (const e of this.list()) m.set(e.muscleGroup, [...(m.get(e.muscleGroup) ?? []), e]);
    return [...m.entries()];
  });

  async ngOnInit() { await this.load(); }

  async load() {
    try { this.list.set(await this.api.exercises()); } catch (e) { this.error.set(errorText(e)); }
  }

  async save(f: Exercise) {
    try { await this.api.saveExercise(f); this.form.set(null); await this.load(); } catch (e) { this.error.set(errorText(e)); }
  }
}
