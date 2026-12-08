import { Routes } from '@angular/router';
import { authGuard } from './core/auth';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login').then(m => m.LoginPage) },
  {
    path: '', canActivate: [authGuard], children: [
      { path: '', loadComponent: () => import('./pages/home').then(m => m.HomePage) },
      { path: 'workout', loadComponent: () => import('./pages/workout').then(m => m.WorkoutPage) },
      { path: 'cardio', loadComponent: () => import('./pages/cardio').then(m => m.CardioPage) },
      { path: 'history', loadComponent: () => import('./pages/history').then(m => m.HistoryPage) },
      { path: 'history/:id', loadComponent: () => import('./pages/session-detail').then(m => m.SessionDetailPage) },
      { path: 'exercises', loadComponent: () => import('./pages/exercises').then(m => m.ExercisesPage) },
      { path: 'exercises/:id', loadComponent: () => import('./pages/exercise-detail').then(m => m.ExerciseDetailPage) },
      { path: 'reports', loadComponent: () => import('./pages/reports').then(m => m.ReportsPage) },
      { path: 'reports/:n', loadComponent: () => import('./pages/report').then(m => m.ReportPage) },
      { path: 'program', loadComponent: () => import('./pages/program').then(m => m.ProgramPage) },
    ],
  },
  { path: '**', redirectTo: '' },
];
