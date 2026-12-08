import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE } from './config';
import {
  Dashboard, Exercise, HistoryPoint, NextWorkout, Program, Report, ReportOverview, Session, SessionSummary,
} from './models';

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  private get<T>(path: string) { return firstValueFrom(this.http.get<T>(API_BASE + path)); }
  private post<T>(path: string, body: unknown) { return firstValueFrom(this.http.post<T>(API_BASE + path, body)); }
  private put<T>(path: string, body: unknown) { return firstValueFrom(this.http.put<T>(API_BASE + path, body)); }

  me() { return this.get<{ username: string }>('/api/me'); }
  dashboard() { return this.get<Dashboard>('/api/dashboard'); }
  exercises() { return this.get<Exercise[]>('/api/exercises'); }
  saveExercise(e: Exercise) { return e.id ? this.put<Exercise>(`/api/exercises/${e.id}`, e) : this.post<Exercise>('/api/exercises', e); }
  history(id: number) { return this.get<HistoryPoint[]>(`/api/exercises/${id}/history`); }
  programs() { return this.get<Program[]>('/api/programs'); }
  activate(id: number) { return this.post<Program>(`/api/programs/${id}/activate`, {}); }
  plan(templateId?: number) { return this.get<NextWorkout>('/api/workouts/plan' + (templateId ? `?templateId=${templateId}` : '')); }
  sessions(page = 0) { return this.get<SessionSummary[]>(`/api/sessions?page=${page}&size=30`); }
  session(id: number) { return this.get<Session>(`/api/sessions/${id}`); }
  saveSession(s: Session) { return s.id ? this.put<Session>(`/api/sessions/${s.id}`, s) : this.post<Session>('/api/sessions', s); }
  deleteSession(id: number) { return firstValueFrom(this.http.delete(`${API_BASE}/api/sessions/${id}`)); }
  reports() { return this.get<ReportOverview>('/api/reports'); }
  report(n: number) { return this.get<Report>(`/api/reports/${n}`); }
}
