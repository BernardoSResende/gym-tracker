import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

const KEY = 'gym.auth';

@Injectable({ providedIn: 'root' })
export class Auth {
  readonly token = signal<string | null>(localStorage.getItem(KEY));
  set(username: string, password: string) {
    const t = btoa(`${username}:${password}`);
    localStorage.setItem(KEY, t);
    this.token.set(t);
  }
  clear() {
    localStorage.removeItem(KEY);
    this.token.set(null);
  }
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const t = auth.token();
  const r = t ? req.clone({ setHeaders: { Authorization: `Basic ${t}` } }) : req;
  return next(r).pipe(catchError((e: HttpErrorResponse) => {
    if (e.status === 401) { auth.clear(); router.navigate(['/login']); }
    return throwError(() => e);
  }));
};

export const authGuard = () => (inject(Auth).token() ? true : inject(Router).parseUrl('/login'));
